# Prompt: ADV-001 — Advanced Placement Preparation Features

## Status
Completed (Frontend integrated in ADV-002)

## Objective
Extend CareerPilot (React + Spring Boot + PostgreSQL) with seven integrated, role-scoped, security-hardened modules without breaking any existing API contract, schema, or auth flow:

1. **Multi-Platform Coding Profile Management** (`LEETCODE`, `GEEKSFORGEEKS`, `HACKERRANK`) with history snapshots, staff verification, manual/authorized sync (no unauthorized scraping), and individual reports.
2. **Enhanced Staff Task Assignment** supporting `LEETCODE`, `GEEKSFORGEEKS`, `HACKERRANK`, and `CUSTOM` assignments, expected outcomes, deadline edits, solution text + URL submissions, overdue/pending/completed tracking, and email notifications.
3. **Comprehensive Student Skill Gap Analysis** across coding performance, aptitude, technical knowledge, and interview performance with weak-area detection, personalized recommendations, and staff comparison views.
4. **Staff-Controlled Mock Interviews & Proctored Assessments** supporting Technical, Aptitude, Coding, HR, and Mock Interview rounds, question/test-case uploads, explicit consent modal, browser `getDisplayMedia` screen sharing, timers with auto-submit, tab-switch/suspicious activity alerts, staff evaluation, and result publication emails.
5. **Learning Material Management** with secure file uploads (PDFs, notes, videos, links), subject/topic/difficulty/skill organization, individual or batch assignments, access/progress tracking, and email notifications.
6. **Automated Email Notifications** with background `@Async` delivery, configurable SMTP (`app.mail.enabled`), editable email templates, scheduled deadline reminders, and role-scoped notification history.
7. **Advanced Staff Reports & Analytics** with batch-wise, department-wise, and individual reports, top performers vs students needing support, interactive Recharts dashboards, and downloadable PDF (PDFBox) and Excel (Apache POI `.xlsx`) exports.

## Security & Compatibility Rules
- Preserve all existing endpoints, roles (`STUDENT`, `STAFF`, `SUPER_ADMIN`), and Flyway migrations `V1`–`V8`.
- Add only additive migration `V9__advanced_features.sql`.
- Enforce staff supervision scope (`StaffService.validateStaffAccessToStudent`) on every staff endpoint.
- Prevent students from accessing other students' profiles, submissions, attempts, notifications, or files.
- Never leak assessment correct answers or hidden test cases to students.
- Validate uploaded file types, sizes, and normalized paths (prevent path traversal).
- Require explicit student consent before screen sharing or proctoring begins.
- No unauthorized scraping of third-party coding platforms.

## Verification Criteria
- All existing and new Maven tests pass (`./mvnw.cmd test`).
- Frontend TypeScript check and production build succeed (`npm run build`).
- No regressions to existing auth, resume, company, skill-gap, staff, or LeetCode APIs.
