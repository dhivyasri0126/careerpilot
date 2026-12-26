# Master Update Prompt: CareerPilot Platform Enhancements

## Status
Completed (Tasks 1–7 implemented and verified: 47/47 backend tests pass, frontend lint 0 errors, production build succeeds)

## Phased Plan (Wait for user DONE after each major task)
1. **Task 1 — Fixed Dashboard Layout:** Lock Student, Staff, and Super Admin shells to `100dvh` with fixed sidebar, fixed top header, internal main content scroll only, mobile drawer, and zero horizontal overflow.
2. **Task 2 — Fix Email Notifications:** Fix `NotificationService` (`AFTER_COMMIT` async delivery, retry handling, duplicate prevention, SMTP timeouts, rich HTML+plain templates, missing mock interview fields & join link, new templates, honest status semantics, env docs, test/retry endpoints, log UI).
3. **Task 3 — Automatic Coding Profile Integration:** Add GitHub (official REST API), enhance LeetCode public GraphQL client, auto-sync on link, periodic `@Scheduled` refresh, manual refresh, `lastSyncError` & `lastSyncedAt` tracking, honest GFG/HackerRank authorized-API support (no scraping or fabricated data).
4. **Task 4 — Advanced Resume Analysis:** Deterministic structured scoring engine + JD matching + ATS estimate + history tracking + optional external AI hook + full UI upgrade.
5. **Task 5 — Coding Question Assignment (Staff Portal):** Structured question fields (`input_format`, `output_format`, `constraints`, time/memory limits) + normalized `coding_question_test_cases` table (sample vs hidden) + visual test-case builder (no raw JSON) + preview modal.
6. **Task 6 — Student Coding Compiler:** Pluggable sandboxed Judge0 CE execution engine (Java, Python, C++, C; never execute locally inside Spring Boot), Run (sample tests) vs Submit (hidden tests backend-only), submission history, split-screen LeetCode-style IDE.
7. **Task 7 — LeetCode-Style Mock Interview Platform:** Split-screen interview room, WebSocket WebRTC signaling for screen share & real-time staff/student status, private staff notes, rubric evaluation, performance report.
