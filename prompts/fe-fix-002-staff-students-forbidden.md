# Fix staff students API 403

## Goal

Resolve the authorization failure shown on the Staff My Students page when loading `/api/v1/staff/students`.

## Instructions

1. Trace the frontend access-token lifecycle and the backend JWT-to-authority mapping for the Staff Students API.
2. Identify the specific cause of the 403 from repository behavior; do not weaken staff authorization or hide the error.
3. Implement the smallest correction that preserves staff and super-admin authorization boundaries.
4. Add or update a focused regression test for the failing authorization path.
5. Run the relevant frontend/backend validation.

## Definition of Done

- An authenticated `STAFF` principal can load assigned students.
- An unauthenticated or non-staff principal remains denied.
- Tests verify the corrected behavior.
