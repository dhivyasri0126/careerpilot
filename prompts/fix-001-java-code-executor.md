# Prompt: FIX-001 - Restore Java Code Execution

## Objective
Fix the assessment coding runner so Java submissions execute successfully instead of returning "Language 'java' is not enabled yet."

## Implementation
1. Inspect the self-owned code executor registry and running service configuration.
2. Ensure Java is enabled and available only when its `javac`/`java` tools are usable.
3. Add focused tests for Java language detection and execution availability.
4. Restart or otherwise verify the local executor and Spring integration.

## Definition of Done
- Java appears in the executor health response.
- A Java `Hello World` submission returns `status: "OK"`.
- Existing Python execution remains working.
- Relevant tests pass.
