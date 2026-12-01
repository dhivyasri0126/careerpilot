# Staff-001: Staff Dashboard and Student LeetCode Tracking

## Objective
Implement a complete Staff Dashboard and LeetCode Tracking system for CareerPilot with full role-based access control (RBAC), database entities, migration script, REST APIs, and responsive React frontend interfaces.

## Scope & Components
1. **Database Schema (Flyway V4 Migration)**:
   - `staff_students`: Many-to-many/assignment link between staff `users` and `students`.
   - `student_leetcode_profiles`: Student LeetCode profile URL, username, status (`NOT_SUBMITTED`, `SUBMITTED`, `VERIFIED`, `NEEDS_CORRECTION`), staff correction feedback.
   - `leetcode_progress_snapshots`: Historical progress snapshots (easy, medium, hard, total, contest rating, target problems, source `MANUAL` / `AUTOMATED`, recorded date, notes).
   - `coding_assignments`: Staff-created coding tasks (title, description, problem URL, difficulty, topic, batch/assigned students, due date, target count).
   - `student_assignments`: Student-level assignment status (`ASSIGNED`, `IN_PROGRESS`, `SUBMITTED`, `APPROVED`, `NEEDS_CORRECTION`, `OVERDUE`).
   - `assignment_submissions`: Student submission URL, evidence, completion timestamp, staff review status, feedback.
   - Seed staff permissions into `permissions` and link to `STAFF` and `SUPER_ADMIN` roles in `role_permissions`.

2. **Backend Architecture (Spring Boot)**:
   - Package `com.careerpilot.staff` & `com.careerpilot.leetcode`:
     - Entities: `StaffStudent`, `StudentLeetCodeProfile`, `LeetCodeProgressSnapshot`, `CodingAssignment`, `StudentAssignment`, `AssignmentSubmission`.
     - Repositories with custom queries enforcing staff-student assignment boundaries.
     - Services with business logic and role authorization checks.
     - Controllers:
       - `StaffDashboardController`: Overview metrics, reports, CSV export.
       - `StaffStudentController`: List assigned students, search/filter, detail, manual progress snapshot, assign staff to students.
       - `CodingAssignmentController`: Create coding assignment, review submissions.
       - `StudentLeetCodeController`: Student profile submission/update, view progress snapshots.
       - `StudentAssignmentController`: View student assignments, submit solution.

3. **Frontend Architecture (React 19 + TypeScript + Lucide)**:
   - Role-based routing in `App.tsx`:
     - Staff routes (`/staff/dashboard`, `/staff/students`, `/staff/students/:id`, `/staff/tracking`, `/staff/assignments/create`, `/staff/submissions`, `/staff/reports`).
     - Student routes (`/leetcode-profile`, `/assignments`).
   - Components & Layout:
     - `StaffSidebar` & `StaffLayout` with responsive mobile drawer and clean navigation.
     - `StaffDashboard`: Summary KPI cards, quick status overview, progress charts.
     - `StaffStudents`: Search, filter, pagination, student progress badges, URL status.
     - `StudentDetail`: Comprehensive view of student profile, snapshot history, manual snapshot logger, URL verification / correction feedback modal.
     - `LeetCodeTracking`: Aggregated problem-solving statistics, snapshots, comparison against previous snapshot.
     - `CreateCodingAssignment`: Form for topic, difficulty, problem URL, due date, target count, batch/students selector.
     - `StudentSubmissions`: List submissions, review modal (Approve / Needs Correction).
     - `StaffProgressReports`: Solved by difficulty, overdue tracking, students needing support, CSV export.
     - `StudentLeetCodeProfile`: Student page to enter/update HTTPS LeetCode URL, view status, view feedback.
     - `StudentCodingAssignments`: Student page to see assigned problems, due dates, submit completion link & notes.
   - Design System adherence: Use `tokens.css`, `tokens.ts`, responsive layout, accessible inputs.

## Definition of Done
- Flyway V4 migration creates all required tables and seeds permissions.
- Backend compiles cleanly and strictly enforces role permissions on endpoints.
- Staff members cannot access unassigned students unless SUPER_ADMIN.
- Students can submit and update valid LeetCode URLs and submit assignment work.
- Staff can record progress snapshots, create assignments, review submissions, and view/export reports.
- Frontend builds cleanly without TypeScript or Vite errors.
- Existing student features (profile, resume analysis) remain intact.
