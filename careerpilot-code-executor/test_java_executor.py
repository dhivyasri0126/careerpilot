"""Automated tests for Phase 2 (Java / OpenJDK) of CareerPilot's self-owned code executor."""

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


class JavaExecutorPhase2Test(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        os.environ["SUPER_SECRET_JWT_TEST"] = "should-never-leak-to-java"
        cls.config = ExecutorConfig(
            host="127.0.0.1",
            port=0,
            mode="dev",
            auth_token="test-token-1234567890",
            default_time_limit_ms=3000,
            max_time_limit_ms=5000,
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

    def _post(self, payload: dict):
        req = request.Request(
            f"http://127.0.0.1:{self.port}/execute",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "X-Executor-Token": "test-token-1234567890",
            },
            method="POST",
        )
        try:
            with request.urlopen(req, timeout=20) as resp:
                return resp.status, json.loads(resp.read().decode("utf-8"))
        except error.HTTPError as e:
            return e.code, json.loads(e.read().decode("utf-8"))

    def test_01_health_includes_java(self) -> None:
        with request.urlopen(f"http://127.0.0.1:{self.port}/health", timeout=5) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        self.assertEqual(resp.status, 200)
        self.assertIn("python", data["languages"])
        self.assertIn("java", data["languages"])

    def test_02_basic_hello_and_arithmetic(self) -> None:
        code = """
        public class Main {
            public static void main(String[] args) {
                System.out.println("Hello CareerPilot");
                System.out.println(10 + 20);
            }
        }
        """
        status, body = self._post({"language": "java", "sourceCode": code})
        self.assertEqual(status, 200)
        self.assertEqual(body["status"], "OK")
        self.assertEqual(body["stdout"].splitlines(), ["Hello CareerPilot", "30"])

    def test_03_standard_input_and_multiline(self) -> None:
        code = """
        import java.util.*;
        public class Main {
            public static void main(String[] args) {
                Scanner sc = new Scanner(System.in);
                int n = sc.nextInt();
                int sum = 0;
                for (int i = 0; i < n; i++) sum += sc.nextInt();
                System.out.println(sum);
            }
        }
        """
        status, body = self._post({"language": "java", "sourceCode": code, "stdin": "3\n10\n20\n15\n"})
        self.assertEqual(status, 200)
        self.assertEqual(body["status"], "OK")
        self.assertEqual(body["stdout"].strip(), "45")

    def test_04_compilation_error(self) -> None:
        code = """
        public class Main {
            public static void main(String[] args) {
                System.out.println("missing semicolon")
            }
        }
        """
        status, body = self._post({"language": "java", "sourceCode": code})
        self.assertEqual(status, 200)
        self.assertEqual(body["status"], "COMPILATION_ERROR")
        self.assertIn("';' expected", body["stderr"])

    def test_05_runtime_error(self) -> None:
        code = """
        public class Main {
            public static void main(String[] args) {
                int x = 10 / 0;
                System.out.println(x);
            }
        }
        """
        status, body = self._post({"language": "java", "sourceCode": code})
        self.assertEqual(status, 200)
        self.assertEqual(body["status"], "RUNTIME_ERROR")
        self.assertIn("ArithmeticException", body["stderr"])

    def test_06_infinite_loop_timeout(self) -> None:
        code = """
        public class Main {
            public static void main(String[] args) {
                while (true) {}
            }
        }
        """
        status, body = self._post({"language": "java", "sourceCode": code, "timeLimitMs": 700})
        self.assertEqual(status, 200)
        self.assertEqual(body["status"], "TIME_LIMIT_EXCEEDED")

    def test_07_workspace_cleanup_and_secret_scrubbing(self) -> None:
        pattern = os.path.join(tempfile.gettempdir(), "cp_exec_*")
        before = set(glob.glob(pattern))

        code = """
        public class Main {
            public static void main(String[] args) {
                String v = System.getenv("SUPER_SECRET_JWT_TEST");
                System.out.println(v == null ? "HIDDEN" : v);
            }
        }
        """
        status, body = self._post({"language": "java", "sourceCode": code})
        self.assertEqual(status, 200)
        self.assertEqual(body["stdout"].strip(), "HIDDEN")

        after = set(glob.glob(pattern))
        self.assertEqual(after - before, set())

    def test_08_concurrent_java_requests(self) -> None:
        code = """
        import java.util.*;
        public class Main {
            public static void main(String[] args) {
                Scanner sc = new Scanner(System.in);
                int x = sc.nextInt();
                System.out.println(x * x);
            }
        }
        """

        def run_job(i: int):
            return i, self._post({"language": "java", "sourceCode": code, "stdin": f"{i}\n"})

        with ThreadPoolExecutor(max_workers=4) as pool:
            results = list(pool.map(run_job, range(1, 5)))

        for i, (status, body) in results:
            self.assertEqual(status, 200)
            self.assertEqual(body["status"], "OK")
            self.assertEqual(body["stdout"].strip(), str(i * i))


if __name__ == "__main__":
    unittest.main(verbosity=2)
