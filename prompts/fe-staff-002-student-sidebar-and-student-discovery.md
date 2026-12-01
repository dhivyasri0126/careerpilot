# FE-STAFF-002: Student Navigation and Staff Student Discovery

**Task ID:** `FE-STAFF-002`  
**Target areas:** Student route/layout navigation, student registration/profile creation, staff student assignment and detail loading

## Goal

Make student pages use the existing vertical sidebar, and ensure registered student accounts are represented in the student directory so staff can assign them and load their details through the existing authorization boundaries.

## Decisions and constraints

- Reuse `StudentLayout`; do not build a second student navigation system.
- Preserve the existing route behavior for non-student users.
- Staff may view only assigned students; do not weaken staff-to-student authorization.
- Staff can assign available students through existing staff APIs.
- Do not silently hide student-list or assignment failures.
- Preserve profiles and create missing student rows additively for existing student accounts.

## Implementation steps

1. Trace student route wrappers and the existing staff list/assignment APIs.
2. Integrate the student sidebar on student routes and remove duplicate horizontal student links.
3. Create a student profile row during student registration; add an additive migration to backfill existing student accounts that lack one.
4. Clarify staff empty/loading/error states and make successful assignments refresh the assigned list and detail links.
5. Add focused backend tests and validate the frontend build/lint.

## Definition of done

- Student users see the vertical sidebar on dashboard, profile, resume, LeetCode, and coding task pages; mobile navigation remains usable.
- Staff-only and non-student routes retain their existing access behavior.
- Existing and newly registered student accounts can be discovered for assignment without first relying on a page-visit side effect.
- Assigned students and their details remain protected by the existing staff assignment checks.
- Staff receives a clear explanation and recovery action when there are no assigned students or a list/assignment request fails.
- Relevant backend tests pass and the frontend builds.
