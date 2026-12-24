"""Standalone HTTP microservice for CareerPilot's self-owned code execution engine.

Uses Python standard library only (zero pip dependencies, ~20 MB RAM).
Endpoints:
  GET  /health   -> service status, mode, enabled languages
  POST /execute  -> compile/run submitted code in an isolated workspace
"""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import hmac
import json
import threading
from typing import Any, Dict

from config import ExecutorConfig
from languages import get_language_spec, list_enabled_languages
from sandbox import execute_code


def create_server(config: ExecutorConfig) -> ThreadingHTTPServer:
    concurrency_gate = threading.BoundedSemaphore(max(1, config.max_concurrent_jobs))

    class ExecutorHandler(BaseHTTPRequestHandler):
        def _send_json(self, status_code: int, payload: Dict[str, Any]) -> None:
            body = json.dumps(payload).encode("utf-8")
            self.send_response(status_code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def _check_auth(self) -> bool:
            if not config.auth_token:
                return True
            provided = self.headers.get("X-Executor-Token", "")
            return hmac.compare_digest(provided, config.auth_token)

        def log_message(self, format: str, *args: Any) -> None:
            # Avoid logging student source code or tokens
            print(f"[cp-executor] {self.address_string()} - {format % args}")

        def do_GET(self) -> None:
            if self.path == "/health":
                self._send_json(
                    200,
                    {
                        "status": "UP",
                        "engine": "careerpilot-self-owned-executor",
                        "mode": config.mode,
                        "secureIsolationVerified": False,
                        "languages": list_enabled_languages(),
                    },
                )
                return
            self._send_json(404, {"error": "Not found"})

        def do_POST(self) -> None:
            if self.path != "/execute":
                self._send_json(404, {"error": "Not found"})
                return
            if not self._check_auth():
                self._send_json(401, {"error": "Unauthorized executor token"})
                return

            try:
                content_len = int(self.headers.get("Content-Length", "0"))
            except ValueError:
                self._send_json(400, {"error": "Invalid Content-Length header"})
                return

            max_body = config.max_source_bytes + config.max_stdin_bytes + 4096
            if content_len <= 0 or content_len > max_body:
                self._send_json(413, {"error": "Payload size out of allowed bounds"})
                return

            try:
                raw_body = self.rfile.read(content_len)
                payload = json.loads(raw_body.decode("utf-8"))
            except Exception:
                self._send_json(400, {"error": "Invalid JSON body"})
                return

            language = str(payload.get("language", "")).strip()
            source_code = payload.get("sourceCode")
            stdin_text = payload.get("stdin", "")

            if not isinstance(source_code, str) or not source_code.strip():
                self._send_json(400, {"error": "sourceCode must be a non-empty string"})
                return
            if len(source_code.encode("utf-8")) > config.max_source_bytes:
                self._send_json(413, {"error": f"sourceCode exceeds {config.max_source_bytes} bytes"})
                return
            if not isinstance(stdin_text, str):
                stdin_text = str(stdin_text)
            if len(stdin_text.encode("utf-8")) > config.max_stdin_bytes:
                self._send_json(413, {"error": f"stdin exceeds {config.max_stdin_bytes} bytes"})
                return

            spec = get_language_spec(language)
            if spec is None:
                self._send_json(
                    400,
                    {
                        "error": f"Language {language!r} is not enabled yet.",
                        "enabledLanguages": list_enabled_languages(),
                    },
                )
                return

            try:
                time_limit_ms = int(payload.get("timeLimitMs", config.default_time_limit_ms))
                memory_limit_mb = int(payload.get("memoryLimitMb", config.default_memory_limit_mb))
            except (TypeError, ValueError):
                self._send_json(400, {"error": "timeLimitMs and memoryLimitMb must be integers"})
                return

            if not concurrency_gate.acquire(timeout=5):
                self._send_json(429, {"error": "Executor busy, please retry shortly"})
                return

            try:
                result = execute_code(
                    config=config,
                    spec=spec,
                    source_code=source_code,
                    stdin_text=stdin_text,
                    time_limit_ms=time_limit_ms,
                    memory_limit_mb=memory_limit_mb,
                )
                self._send_json(
                    200,
                    {
                        "status": result.status,
                        "stdout": result.stdout,
                        "stderr": result.stderr,
                        "exitCode": result.exit_code,
                        "executionTimeMs": result.execution_time_ms,
                        "memoryKb": result.memory_kb,
                        "isolationMode": result.isolation_mode,
                        "language": spec.key,
                    },
                )
            finally:
                concurrency_gate.release()

    return ThreadingHTTPServer((config.host, config.port), ExecutorHandler)


def main() -> None:
    config = ExecutorConfig()
    config.validate()
    if config.mode == "dev":
        print("=" * 72)
        print("WARNING: CareerPilot Code Executor running in DEV MODE (Windows/local).")
        print("This mode is NOT securely sandboxed for untrusted public code.")
        print("Use EXECUTOR_MODE=linux on a hardened Linux host for production.")
        print("=" * 72)
    server = create_server(config)
    print(
        f"[cp-executor] Listening on http://{config.host}:{config.port} "
        f"(mode={config.mode}, languages={list_enabled_languages()})"
    )
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[cp-executor] Shutting down cleanly.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
