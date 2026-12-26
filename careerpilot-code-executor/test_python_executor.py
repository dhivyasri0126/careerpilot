"""Comprehensive Phase 1 tests (12 scenarios) for CareerPilot's self-owned Python executor."""

from concurrent.futures import ThreadPoolExecutor
import glob
import json
import os
import tempfile
import threading
import unittest
from urllib import error, request

from config import ExecutorConfig
from server import create_server


class PythonExecutorPhase1Test(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        os.environ["SUPER_SECRET_JWT_TEST"] = "should-never-leak-to-student-code"
        cls.config = ExecutorConfig(
            host="127.0.0.1",
            port=0,
            mode="dev",
            auth_token="test-token-1234567890",
            default_time_limit_ms=1500,
            max_time_limit_ms=3000,
            max_output_bytes=8192,
            max_concurrent_jobs=4,
        )
        cls.server = create_server(cls.config)
        cls.port = cls.server.server_address[1]
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls) -> None:
        cls.server.shutdown()
        cls.server.server_close()
        os.environ.pop("SUPER_SECRET_JWT_TEST", None)

    def _post(self, payload: dict, token: str = "test-token-1234567890"):
        req = request.Request(
            f"http://127.0.0.1:{self.port}/execute",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "X-Executor-Token": token,
            },
            method="POST",
        )
        try:
            with request.urlopen(req, timeout=15) as resp:
                return resp.status, json.loads(resp.read().decode("utf-8"))
        except error.HTTPError as e:
            return e.code, json.loads(e.read().decode("utf-8"))

    def test_01_basic_hello_world(self) -> None:
        status, body = self._post({"language": "python", "sourceCode": 'print("Hello CareerPilot")\n'})
        self.assertEqual(status, 200)
        self.assertEqual(body["status"], "OK")
        self.assertEqual(body["stdout"].strip(), "Hello CareerPilot")
        self.assertEqual(body["stderr"], "")

    def test_02_arithmetic(self) -> None:
        status, body = self._post({"language": "python", "sourceCode": "print(10 + 20)\n"})
        self.assertEqual(status, 200)
        self.assertEqual(body["status"], "OK")
        self.assertEqual(body["stdout"].strip(), "30")

    def test_03_standard_input_two_integers(self) -> None:
        code = "a, b = map(int, input().split())\nprint(a + b)\n"
        status, body = self._post({"language": "python", "sourceCode": code, "stdin": "19 23\n"})
        self.assertEqual(status, 200)
        self.assertEqual(body["status"], "OK")
        self.assertEqual(body["stdout"].strip(), "42")

    def test_04_multiple_input_lines(self) -> None:
        code = "n = int(input())\ntotal = sum(int(input()) for _ in range(n))\nprint(total)\n"
        status, body = self._post({"language": "python", "sourceCode": code, "stdin": "3\n10\n20\n15\n"})
        self.assertEqual(status, 200)
        self.assertEqual(body["status"], "OK")
        self.assertEqual(body["stdout"].strip(), "45")

    def test_05_empty_input(self) -> None:
        code = "import sys\ndata = sys.stdin.read()\nprint(len(data))\n"
        status, body = self._post({"language": "python", "sourceCode": code, "stdin": ""})
        self.assertEqual(status, 200)
        self.assertEqual(body["status"], "OK")
        self.assertEqual(body["stdout"].strip(), "0")

    def test_06_syntax_error_classified_as_compilation_error(self) -> None:
        status, body = self._post({"language": "python", "sourceCode": "def broken(:\n  pass\n"})
        self.assertEqual(status, 200)
        self.assertEqual(body["status"], "COMPILATION_ERROR")
        self.assertIn("SyntaxError", body["stderr"])

    def test_07_runtime_error_division_by_zero(self) -> None:
        status, body = self._post({"language": "python", "sourceCode": "print(1 / 0)\n"})
        self.assertEqual(status, 200)
        self.assertEqual(body["status"], "RUNTIME_ERROR")
        self.assertIn("ZeroDivisionError", body["stderr"])

    def test_08_infinite_loop_timeout(self) -> None:
        status, body = self._post(
            {
                "language": "python",
                "sourceCode": "while True:\n    pass\n",
                "timeLimitMs": 500,
            }
        )
        self.assertEqual(status, 200)
        self.assertEqual(body["status"], "TIME_LIMIT_EXCEEDED")

    def test_09_output_limit_and_normal_program_unaffected(self) -> None:
        # Normal program completes well within limits
        ok_status, ok_body = self._post({"language": "python", "sourceCode": "print(sum(range(100)))\n"})
        self.assertEqual(ok_status, 200)
        self.assertEqual(ok_body["status"], "OK")
        self.assertEqual(ok_body["stdout"].strip(), "4950")

        # Flooding stdout is capped at max_output_bytes (8192)
        flood_status, flood_body = self._post({"language": "python", "sourceCode": "print('A' * 50000)\n"})
        self.assertEqual(flood_status, 200)
        self.assertIn("output truncated", flood_body["stdout"])
        self.assertLessEqual(len(flood_body["stdout"].encode("utf-8")), 9000)

    def test_10_temporary_workspace_cleanup_after_ok_error_timeout(self) -> None:
        pattern = os.path.join(tempfile.gettempdir(), "cp_exec_*")
        before = set(glob.glob(pattern))

        self._post({"language": "python", "sourceCode": "print('ok')"})
        self._post({"language": "python", "sourceCode": "1/0"})
        self._post({"language": "python", "sourceCode": "while True: pass", "timeLimitMs": 400})

        after = set(glob.glob(pattern))
        self.assertEqual(after - before, set())

    def test_11_concurrent_requests_isolated(self) -> None:
        def run_job(i: int):
            code = "x = int(input())\nprint(x * x)\n"
            return i, self._post({"language": "python", "sourceCode": code, "stdin": f"{i}\n"})

        with ThreadPoolExecutor(max_workers=6) as pool:
            results = list(pool.map(run_job, range(1, 7)))

        for i, (status, body) in results:
            self.assertEqual(status, 200)
            self.assertEqual(body["status"], "OK")
            self.assertEqual(body["stdout"].strip(), str(i * i))

    def test_12_security_env_secrets_and_auth_token(self) -> None:
        # Secrets must never leak into child env
        code = "import os\nprint(os.environ.get('SUPER_SECRET_JWT_TEST', 'HIDDEN'))\n"
        status, body = self._post({"language": "python", "sourceCode": code})
        self.assertEqual(status, 200)
        self.assertEqual(body["stdout"].strip(), "HIDDEN")

        # Unauthenticated calls must be rejected
        bad_status, _ = self._post({"language": "python", "sourceCode": "print(1)"}, token="wrong")
        self.assertEqual(bad_status, 401)


if __name__ == "__main__":
    unittest.main(verbosity=2)
