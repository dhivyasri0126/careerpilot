# CareerPilot Self-Owned Code Execution Engine

Independent HTTP microservice that compiles and runs student code using open-source toolchains (no Judge0, Piston, or external APIs).

## Current Status
- **Phase 1 (Python):** Implemented and verified with 12 automated tests.
- **Phase 2 (Java / OpenJDK):** Implemented and verified with 8 automated tests (`javac`/`java` 22.0.2).
- **Phase 3 (Spring Boot):** Connected via `POST /api/code/run` and `POST /api/code/submit` (JWT-authenticated) -> internal `http://127.0.0.1:8090/execute`.
- **Phase 4 (C / C++):** Prepared in `languages.py`; disabled until `gcc` and `g++` are installed on the host.

## Running Locally (Development — Windows 10 Home)
```powershell
cd careerpilot-code-executor
python server.py
```
Listens on `http://127.0.0.1:8090` (`EXECUTOR_MODE=dev`).

> **Security notice:** `EXECUTOR_MODE=dev` on Windows provides process-tree timeouts, output caps, temporary workspace cleanup, and stripped env secrets, **but does NOT provide Linux namespaces, seccomp, or `RLIMIT_AS` memory limits**. Production untrusted code must run on Linux with `EXECUTOR_MODE=linux` and `EXECUTOR_AUTH_TOKEN` set.

## Phase 4: Preparation for Java, C, and C++

| Language | Toolchain Required | Source File | Compile Command | Run Command | Key Limitations / Notes |
|---|---|---|---|---|---|
| **Java** | OpenJDK (`javac`, `java` 21/22) | `Main.java` | `javac Main.java` | `java -Xmx256m -cp . Main` | Public class must be `Main`; JVM reserves virtual memory larger than heap, so `RLIMIT_AS` on Linux must allow ~768 MB–1 GB alongside `-Xmx256m`. |
| **C** | GCC (`gcc`) | `main.c` | `gcc -O2 -std=c17 main.c -o main` | `./main` | Not installed on current Windows PATH (`gcc` missing); install MinGW-w64/MSYS2 for Windows dev or `build-essential` on Linux. |
| **C++** | G++ (`g++`) | `main.cpp` | `g++ -O2 -std=c++17 main.cpp -o main` | `./main` | Not installed on current Windows PATH (`g++` missing); compile timeouts capped at 10s to prevent template-bomb DoS. |

### Per-Submission Workspace Structure
```text
/tmp/cp_exec_<random>/
  ├── main.py | Main.java | main.c | main.cpp
  └── (compiled binary or .class files)
```
Removed unconditionally in `finally` after execution, error, or timeout.
