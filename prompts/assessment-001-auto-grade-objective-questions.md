# Prompt: ASSESSMENT-001 — Automatically Grade Objective Questions

## Objective
Automatically score assessment MCQ and coding answers at submission so staff only need to review free-response answers.

## Implementation
1. Inspect assessment submission, coding execution, score persistence, and staff evaluation flows.
2. Reuse the self-hosted code execution grading path to run saved coding answers against all configured test cases at final submission.
3. Keep short-answer and behavioral questions available for staff review.
4. Hide staff evaluation controls when every answer is automatically graded; clearly show auto-graded answers in mixed assessments.
5. Add focused backend and frontend validation.

## Definition of Done
- MCQ and coding answers are scored by the backend at final submission.
- Hidden coding tests remain server-side.
- Staff can still evaluate free-response answers.
- No evaluation action is shown for attempts with no manually gradable answers.
- Relevant tests/builds pass.
