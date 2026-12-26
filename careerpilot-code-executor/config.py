"""Configuration and resource-limit definitions for CareerPilot Code Executor."""

from dataclasses import dataclass
import os
import sys


@dataclass(frozen=True)
class ExecutorConfig:
    host: str = os.getenv("EXECUTOR_HOST", "127.0.0.1")
    port: int = int(os.getenv("EXECUTOR_PORT", "8090"))
    mode: str = os.getenv("EXECUTOR_MODE", "dev" if sys.platform.startswith("win") else "linux").lower()
    auth_token: str = os.getenv("EXECUTOR_AUTH_TOKEN", "")
    max_source_bytes: int = int(os.getenv("EXECUTOR_MAX_SOURCE_BYTES", str(64 * 1024)))
    max_stdin_bytes: int = int(os.getenv("EXECUTOR_MAX_STDIN_BYTES", str(64 * 1024)))
    max_output_bytes: int = int(os.getenv("EXECUTOR_MAX_OUTPUT_BYTES", str(64 * 1024)))
    default_time_limit_ms: int = int(os.getenv("EXECUTOR_DEFAULT_TIME_LIMIT_MS", "2000"))
    max_time_limit_ms: int = int(os.getenv("EXECUTOR_MAX_TIME_LIMIT_MS", "10000"))
    default_memory_limit_mb: int = int(os.getenv("EXECUTOR_DEFAULT_MEMORY_LIMIT_MB", "256"))
    max_memory_limit_mb: int = int(os.getenv("EXECUTOR_MAX_MEMORY_LIMIT_MB", "512"))
    max_processes: int = int(os.getenv("EXECUTOR_MAX_PROCESSES", "32"))
    max_concurrent_jobs: int = int(os.getenv("EXECUTOR_MAX_CONCURRENT_JOBS", "2"))
    sandbox_uid: int = int(os.getenv("EXECUTOR_SANDBOX_UID", "65534"))  # nobody
    sandbox_gid: int = int(os.getenv("EXECUTOR_SANDBOX_GID", "65534"))  # nogroup/nobody

    def validate(self) -> None:
        if self.mode not in ("dev", "linux"):
            raise ValueError(f"EXECUTOR_MODE must be 'dev' or 'linux', got: {self.mode!r}")
        if self.mode == "linux":
            if sys.platform.startswith("win"):
                raise RuntimeError(
                    "EXECUTOR_MODE=linux requires a Linux kernel (namespaces, rlimits, seccomp)."
                )
            if not self.auth_token or len(self.auth_token) < 16:
                raise RuntimeError(
                    "EXECUTOR_AUTH_TOKEN (min 16 chars) is required in production linux mode."
                )
