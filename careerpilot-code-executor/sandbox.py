"""Execution runners for CareerPilot Code Executor.

- run_in_dev_sandbox: Windows/local development runner.
  WARNING: Does NOT provide Linux kernel namespaces or seccomp isolation.
  Runs in a separate subprocess inside a temporary per-submission directory
  with stripped secrets, strict wall-clock timeout, process-tree termination,
  and output byte caps. Never expose dev mode to untrusted public users.

- run_in_linux_sandbox: Production Linux runner.
  Uses Linux namespaces (via `unshare` when available), `resource.setrlimit`
  (CPU time, virtual memory, file size, open files, process count),
  `PR_SET_NO_NEW_PRIVS`, empty environment, non-root UID/GID when launched
  with privilege drop, and full process-group SIGKILL on timeout.
  Must be verified on a real Linux host before claiming production readiness.
"""

from dataclasses import dataclass
import os
import shutil
import signal
import subprocess
import sys
import tempfile
import time
from typing import Dict, List, Optional, Tuple

from config import ExecutorConfig
from languages import LanguageSpec


@dataclass(frozen=True)
class ExecutionResult:
    status: str  # ACCEPTED (caller compares output), OK, COMPILATION_ERROR, RUNTIME_ERROR, TIME_LIMIT_EXCEEDED, MEMORY_LIMIT_EXCEEDED, SYSTEM_ERROR
    stdout: str
    stderr: str
    exit_code: Optional[int]
    execution_time_ms: int
    memory_kb: Optional[int]
    isolation_mode: str


def _safe_dev_env() -> Dict[str, str]:
    """Allowlist only minimal OS variables; NEVER leak DB/JWT/SMTP/API secrets."""
    allowed_keys = ("SYSTEMROOT", "WINDIR", "PATH", "PATHEXT", "LANG", "LC_ALL")
    env: Dict[str, str] = {}
    for key in allowed_keys:
        if key in os.environ:
            env[key] = os.environ[key]
    env["PYTHONDONTWRITEBYTECODE"] = "1"
    env["PYTHONNOUSERSITE"] = "1"
    return env


def _safe_linux_env() -> Dict[str, str]:
    return {
        "PATH": "/usr/local/bin:/usr/bin:/bin",
        "LANG": "C.UTF-8",
        "PYTHONDONTWRITEBYTECODE": "1",
        "PYTHONNOUSERSITE": "1",
        "HOME": "/tmp",
    }


def _kill_process_tree(proc: subprocess.Popen) -> None:
    try:
        if sys.platform.startswith("win"):
            subprocess.run(
                ["taskkill", "/T", "/F", "/PID", str(proc.pid)],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                timeout=5,
                check=False,
            )
        else:
            os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
    except Exception:
        try:
            proc.kill()
        except Exception:
            pass


def _truncate_bytes(data: bytes, max_bytes: int) -> Tuple[str, bool]:
    if len(data) <= max_bytes:
        return data.decode("utf-8", errors="replace"), False
    return data[:max_bytes].decode("utf-8", errors="replace") + "\n...[output truncated]", True


def _run_subprocess(
    cmd: List[str],
    cwd: str,
    stdin_bytes: bytes,
    timeout_s: float,
    env: Dict[str, str],
    max_output_bytes: int,
    preexec_fn=None,
) -> Tuple[Optional[int], bytes, bytes, int, bool]:
    start = time.perf_counter()
    creationflags = subprocess.CREATE_NEW_PROCESS_GROUP if sys.platform.startswith("win") else 0
    proc = subprocess.Popen(
        cmd,
        cwd=cwd,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        env=env,
        shell=False,  # CRITICAL: never invoke a shell
        creationflags=creationflags,
        start_new_session=not sys.platform.startswith("win"),
        preexec_fn=preexec_fn,
    )
    timed_out = False
    try:
        stdout_raw, stderr_raw = proc.communicate(input=stdin_bytes, timeout=timeout_s)
        exit_code = proc.returncode
    except subprocess.TimeoutExpired:
        timed_out = True
        _kill_process_tree(proc)
        try:
            stdout_raw, stderr_raw = proc.communicate(timeout=3)
        except Exception:
            stdout_raw, stderr_raw = b"", b""
        exit_code = None

    elapsed_ms = int((time.perf_counter() - start) * 1000)
    return (
        exit_code,
        stdout_raw[: max_output_bytes + 1],
        stderr_raw[: max_output_bytes + 1],
        elapsed_ms,
        timed_out,
    )


def _make_linux_preexec(config: ExecutorConfig, time_limit_ms: int, memory_limit_mb: int):
    """Apply Linux kernel resource limits + NO_NEW_PRIVS inside child process before exec."""
    def _apply() -> None:
        import ctypes
        import resource

        cpu_seconds = max(1, (time_limit_ms + 999) // 1000)
        mem_bytes = max(16, memory_limit_mb) * 1024 * 1024

        resource.setrlimit(resource.RLIMIT_CPU, (cpu_seconds, cpu_seconds + 1))
        resource.setrlimit(resource.RLIMIT_AS, (mem_bytes, mem_bytes))
        resource.setrlimit(resource.RLIMIT_FSIZE, (10 * 1024 * 1024, 10 * 1024 * 1024))
        resource.setrlimit(resource.RLIMIT_NOFILE, (64, 64))
        resource.setrlimit(resource.RLIMIT_NPROC, (config.max_processes, config.max_processes))

        # Prevent privilege escalation via setuid binaries
        try:
            libc = ctypes.CDLL("libc.so.6", use_errno=True)
            PR_SET_NO_NEW_PRIVS = 38
            libc.prctl(PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0)
        except Exception:
            pass

        # Drop to unprivileged user if executor is running as root
        if hasattr(os, "geteuid") and os.geteuid() == 0:
            os.setgid(config.sandbox_gid)
            os.setuid(config.sandbox_uid)

    return _apply


def execute_code(
    config: ExecutorConfig,
    spec: LanguageSpec,
    source_code: str,
    stdin_text: str,
    time_limit_ms: int,
    memory_limit_mb: int,
) -> ExecutionResult:
    safe_time_ms = max(250, min(config.max_time_limit_ms, time_limit_ms))
    safe_mem_mb = max(32, min(config.max_memory_limit_mb, memory_limit_mb))
    base_timeout_s = max(0.5, (safe_time_ms / 1000.0) + 0.5)
    # JVM startup and initial class loading need extra allowance on Windows.
    timeout_s = base_timeout_s + 1.5 if spec.key == "java" else base_timeout_s

    workspace = tempfile.mkdtemp(prefix="cp_exec_")
    try:
        source_path = os.path.join(workspace, spec.filename)
        with open(source_path, "w", encoding="utf-8", newline="\n") as f:
            f.write(source_code)

        if config.mode == "linux":
            os.chmod(workspace, 0o755)
            env = _safe_linux_env()
            # JVM reserves virtual address space beyond -Xmx for metaspace/GC/code cache
            linux_mem_mb = max(768, safe_mem_mb * 3) if spec.key == "java" else safe_mem_mb
            preexec_fn = _make_linux_preexec(config, safe_time_ms, linux_mem_mb)
            unshare_bin = shutil.which("unshare")
            isolation_mode = "linux-rlimit-unshare" if unshare_bin else "linux-rlimit"
        else:
            env = _safe_dev_env()
            preexec_fn = None
            unshare_bin = None
            isolation_mode = "dev-local-UNISOLATED"

        # Step 1: Compile (when required)
        if spec.compile_cmd:
            exit_code, _, comp_err, _, timed_out = _run_subprocess(
                spec.compile_cmd,
                cwd=workspace,
                stdin_bytes=b"",
                timeout_s=10.0,
                env=env,
                max_output_bytes=config.max_output_bytes,
                preexec_fn=None if config.mode != "linux" else _make_linux_preexec(config, 10000, max(512, safe_mem_mb)),
            )
            err_text, _ = _truncate_bytes(comp_err, config.max_output_bytes)
            if timed_out:
                return ExecutionResult("COMPILATION_ERROR", "", "Compilation timed out.", None, 10000, None, isolation_mode)
            if exit_code != 0:
                return ExecutionResult("COMPILATION_ERROR", "", err_text or "Compilation failed.", exit_code, 0, None, isolation_mode)

        # Step 2: Build isolated run command
        run_cmd = list(spec.run_cmd)
        if config.mode == "linux" and unshare_bin:
            # Isolate network, IPC, UTS, and PID namespaces where kernel permits
            run_cmd = [unshare_bin, "--net", "--ipc", "--uts", "--pid", "--fork", "--mount-proc", "--"] + run_cmd

        # Step 3: Execute program
        stdin_bytes = (stdin_text or "").encode("utf-8")
        exit_code, stdout_raw, stderr_raw, elapsed_ms, timed_out = _run_subprocess(
            run_cmd,
            cwd=workspace,
            stdin_bytes=stdin_bytes,
            timeout_s=timeout_s,
            env=env,
            max_output_bytes=config.max_output_bytes,
            preexec_fn=preexec_fn,
        )

        stdout_text, _ = _truncate_bytes(stdout_raw, config.max_output_bytes)
        stderr_text, _ = _truncate_bytes(stderr_raw, config.max_output_bytes)

        if timed_out:
            return ExecutionResult(
                status="TIME_LIMIT_EXCEEDED",
                stdout=stdout_text,
                stderr=stderr_text or f"Execution exceeded time limit of {safe_time_ms} ms.",
                exit_code=None,
                execution_time_ms=elapsed_ms,
                memory_kb=None,
                isolation_mode=isolation_mode,
            )

        if exit_code != 0:
            lower_err = stderr_text.lower()
            if "memoryerror" in lower_err or "outofmemoryerror" in lower_err or exit_code == -9:
                status = "MEMORY_LIMIT_EXCEEDED"
            elif spec.key == "python" and (
                "syntaxerror:" in lower_err
                or "indentationerror:" in lower_err
                or "taberror:" in lower_err
            ):
                status = "COMPILATION_ERROR"
            else:
                status = "RUNTIME_ERROR"
            return ExecutionResult(
                status=status,
                stdout=stdout_text,
                stderr=stderr_text,
                exit_code=exit_code,
                execution_time_ms=elapsed_ms,
                memory_kb=None,
                isolation_mode=isolation_mode,
            )

        return ExecutionResult(
            status="OK",
            stdout=stdout_text,
            stderr=stderr_text,
            exit_code=0,
            execution_time_ms=elapsed_ms,
            memory_kb=None,
            isolation_mode=isolation_mode,
        )
    finally:
        # Step 4: Always delete per-submission temporary workspace
        shutil.rmtree(workspace, ignore_errors=True)
