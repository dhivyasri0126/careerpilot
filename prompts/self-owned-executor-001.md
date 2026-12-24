# Prompt: SELF-EXEC-001 — CareerPilot Self-Owned Code Execution Engine

## Status
Phase 1–5 Complete & Judge0 Removed (50/50 backend tests pass, 12/12 Python executor tests pass, frontend build succeeds)

## Objective
Build a completely self-owned, open-source online code execution engine for CareerPilot supporting Java, Python, C, and C++ **without** Judge0, Piston, OnlineCompiler.io, or any external code execution API.

## Phases
1. **Phase 1 (Current):** Inspect repository and local Windows 10 Home (8 GB RAM) environment; propose architecture; build standalone `careerpilot-code-executor/` microservice (zero extra deps, Python 3 stdlib) with **Python** execution first; test execution, custom input, syntax errors, runtime errors, timeouts, and cleanup.
2. **Phase 2:** Add **Java** (`javac`/`java`), **C** (`gcc`), and **C++** (`g++`) compiler adapters with compilation error capture and tests.
3. **Phase 3:** Integrate Spring Boot `SelfHostedCodeExecutorClient` + `POST /api/code/run` + `POST /api/code/submit` (JWT-protected, hidden test cases strictly server-side in PostgreSQL) and upgrade React compiler UI.
4. **Phase 4:** Run and verify Linux isolation boundaries (namespaces, network blocked, filesystem isolation, CPU/memory/PID/timeout limits, non-root user, seccomp) on a real Linux host or WSL2 Ubuntu.
5. **Phase 5 (Requires explicit user confirmation):** Remove obsolete Judge0 files, references, configs, and `E:\Judge0\judge0-v1.13.1`.

## Local Environment Findings (Inspected)
- OS: Windows 10 Home (~8 GB RAM)
- `java` / `javac`: **22.0.2** (installed)
- `python`: **3.13.5** (installed)
- `gcc` / `g++`: Not installed on PATH
- `docker`: Not on PATH (WSL2 default distro shows `docker-desktop`)
- Legacy local folder `E:\Judge0\judge0-v1.13.1`: Exists (`docker-compose.yml`, `judge0.conf`)

## Security Boundaries
- Student code is NEVER executed inside Spring Boot.
- `EXECUTOR_MODE=dev` (Windows local dev) is strictly labeled **DEV ONLY / NOT SECURELY ISOLATED**.
- `EXECUTOR_MODE=linux` (production) fails closed unless running on Linux with isolation controls enabled.
- Shared secret authentication via `X-Executor-Token` header (required in `linux` mode).
- Per-submission temporary workspace cleaned up unconditionally in `finally`.
- Zero `shell=True`, strict source/stdin/output size caps, full process-tree kill on timeout.
