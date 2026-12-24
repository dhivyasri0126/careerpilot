# LeetCode-002: Sync Public LeetCode Profile Progress

**Task ID:** `LEETCODE-002`  
**Phase:** Student Progress and Staff Monitoring  
**Target areas:** `careerpilot-backend/src/main/java/com/careerpilot/leetcode`, `careerpilot-frontend/src/pages/StudentLeetCodeProfile.tsx`, `docs/04-api-spec.yaml`

## Goal

Let a student refresh the public statistics for their submitted LeetCode profile and save each successful refresh as a progress snapshot. Display the latest snapshot and its history to the student and in existing staff tracking/detail views.

## Decisions and constraints

- Use the submitted public profile username. Never request or store a LeetCode password, session cookie, or other LeetCode credential.
- Fetch only public solved counts by difficulty and contest rating when available.
- Refresh on explicit student action; do not add scheduled polling or background jobs.
- Use the existing `leetcode_progress_snapshots` table and `AUTOMATED` source. Preserve manual staff snapshots and their audit history.
- Restrict the outbound request to the LeetCode GraphQL host; do not build a URL from user input.
- Keep existing staff assignment authorization and student ownership boundaries unchanged.
- Report upstream/network/profile errors clearly and do not save fabricated or empty success snapshots.

## Implementation steps

1. Inspect existing LeetCode profile, snapshot, API, and UI contracts.
2. Add a typed backend client for the public profile statistics, with bounded timeouts and explicit upstream error handling.
3. Add an authenticated student sync endpoint that verifies the returned profile identity, persists an `AUTOMATED` snapshot, and returns it.
4. Add a student-facing refresh action with loading, success, error, and empty-profile states.
5. Confirm the existing staff tracking list and student detail/history use the same latest snapshot data and identify automated snapshots.
6. Update the API contract and relevant data-model documentation.
7. Add focused tests for upstream response mapping, persistence/source attribution, and API behavior; run relevant backend tests and frontend lint/build.

## Definition of done

- A student can explicitly sync their public LeetCode progress without supplying LeetCode credentials.
- Invalid, private, unavailable, or malformed upstream data produces an actionable error and no success-shaped snapshot.
- Successful syncs create chronological snapshots visible on student and staff views, including difficulty counts and contest rating when present.
- Existing manual snapshot tracking, role authorization, and staff-to-student assignment rules remain intact.
- API and data-model documentation match the implemented behavior.
