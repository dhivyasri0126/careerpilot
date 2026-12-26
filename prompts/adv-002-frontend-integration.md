# Prompt: ADV-002 — Complete & Integrate Advanced Features Frontend

## Status
Completed

## Verification Results
- `cd careerpilot-frontend && npm run lint`: Passed (`0 errors`, `28 warnings` across 54 files).
- `cd careerpilot-frontend && npm run build` (`tsc -b && vite build`): Passed (`3026 modules transformed`, built in `2.08s`).
- Not run: Backend Maven tests and live browser E2E checks (out of scope for this frontend-only completion task; no backend files were modified).

## Objective
Complete, polish, and wire up the entire frontend module for all seven advanced placement preparation features without breaking any existing route, role guard, or API contract:

1. **Routing & Navigation (`App.tsx`, `StudentLayout.tsx`, `StaffLayout.tsx`, `DashboardPage.tsx`, `StaffDashboard.tsx`):**
   - Wire all existing unrouted pages: `/coding-profiles`, `/assessments`, `/assessments/:id/take`, `/notifications`, `/staff/coding-profiles`, `/staff/assessments`, `/staff/skill-gap`, `/staff/notifications`.
   - Include new routes in `isPortalRoute` and enforce `ProtectedRoute` role checks (`STUDENT`, `STAFF`, `SUPER_ADMIN`).
   - Add sidebar links and quick-action links on Student and Staff dashboards.
2. **Coding Profile Management (Module 1):**
   - Enhance `StudentCodingProfilesPage.tsx` to display all backend stats (`contestRating`, `globalRank`, `score`, `badgesCount`, `activeDays`, `activitySummary`, `staffFeedback`).
   - Create `StaffCodingProfilesPage.tsx` backed by `/staff/coding-profiles/**` (overview across LeetCode, GeeksforGeeks, HackerRank; verify/feedback; manual snapshot recording; snapshot history chart; individual PDF/Excel export).
   - Enhance `StudentDetail.tsx` with multi-platform profile summary cards and individual PDF/Excel report download buttons.
3. **Staff Task Assignment (Module 2):**
   - Update `types/staff.ts` with `platform`, `assignmentType`, `expectedOutcomes`, `overdueCount`, `solutionText`, `latestSolutionText`.
   - Upgrade `CreateCodingAssignment.tsx` to support `LEETCODE`, `GEEKSFORGEEKS`, `HACKERRANK`, and `CUSTOM` assignments, `expectedOutcomes`, optional URL for `CUSTOM` tasks, plus an existing-assignments management panel with inline deadline/details editing (`PUT /staff/assignments/{id}`) triggering notification emails.
   - Upgrade `StudentCodingAssignments.tsx` to show platform/type/expected outcomes, dynamic link labels, and allow `solutionText` and/or `submissionUrl` submissions.
   - Upgrade `StudentSubmissions.tsx` to show platform badge, optional `submissionUrl`, and `solutionText`.
4. **Student Skill Gap Analysis (Module 3):**
   - Mount `ComprehensiveSkillGapPanel.tsx` in `SkillGapPage.tsx` with proper loading/error/empty handling.
   - Polish `StaffSkillGapComparisonPage.tsx` to display missing skills, weak areas, and report export error handling.
5. **Mock Interviews & Proctored Assessments (Module 4):**
   - Enhance `StaffAssessmentsPage.tsx` with status control (`PUT /staff/assessments/{id}/status`), scheduled start/end dates, `evaluationCriteria`, and loading/error states.
   - Enhance `TakeAssessmentPage.tsx` with `screenShareRequired` enforcement on consent, coding language selector, clear answer-save status/error handling, and clean recovery UI.
   - Keep explicit browser permission (`getDisplayMedia`) and consent required before proctoring starts.
6. **Learning Material Management (Module 5):**
   - Mount `StaffMaterialsManager.tsx` in `StaffNotes.tsx` with `dueDate`, `assignmentNotes`, subject/difficulty/skill filters, and error handling.
   - Mount `StudentAssignedMaterials.tsx` in `NotesPage.tsx` with download/access/completion tracking and error handling.
7. **Automated Email Notifications (Module 6):**
   - Create `StudentNotificationsPage.tsx` backed by `GET /api/v1/students/notifications`.
   - Enhance `StaffNotificationsPage.tsx` with loading state, SMTP error message display for failed logs, and clear empty state.
8. **Advanced Staff Reports & Analytics (Module 7):**
   - Enhance `StaffProgressReports.tsx` with the complete supervised student breakdown table, individual PDF/Excel export error handling, and clean loading/empty states.

## Verification Criteria
- `npm run lint` passes (or reports zero new errors).
- `npm run build` (`tsc -b && vite build`) passes cleanly with zero TypeScript or bundler errors.
- No existing routes or legacy API integrations are removed or broken.
