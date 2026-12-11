# LeetCode-003: Staff LeetCode Refresh and Daily Activity

**Task ID:** `LEETCODE-003`  
**Phase:** Student Progress and Staff Monitoring  
**Target areas:** LeetCode backend integration, staff LeetCode tracking UI, API and data-model documentation

## Goal

Let staff refresh a selected student's linked public LeetCode profile and inspect current statistics plus recent daily submission activity.

## Implementation steps

1. Extend the existing public LeetCode client to read total submission counts and recent submissions for the student's registered username.
2. Persist refresh snapshots and recent submissions, deduplicating submissions by LeetCode submission ID and preserving staff-to-student authorization.
3. Add staff-only APIs for refreshing a student's public profile and retrieving tracked activity.
4. Add a per-student refresh action, updated profile metrics, refresh timestamp, and an accessible daily activity bar chart with submission details.
5. Handle unlinked/unavailable profiles, loading, errors, empty activity, and partial history without fabricating data.
6. Update API/data-model documentation and add focused backend tests.
7. Run the relevant backend tests and frontend lint/build.

## Constraints

- Use only the student's submitted public LeetCode username. Never request or store LeetCode credentials.
- Keep outbound requests restricted to the existing LeetCode GraphQL host with bounded timeouts.
- Count distinct attempts by external submission ID; derive attempted problems from distinct problem slugs.
- The upstream recent-submissions response is bounded. Describe displayed history as activity collected from available recent submissions, not as a complete historical export.
- Preserve existing student sync behavior, manual staff snapshots, and assignment authorization.

## Definition of done

- Staff can refresh an individual assigned student's profile without reloading the page.
- Successful refreshes update solved counts, total submissions, contest rating, latest snapshot time, and recent activity.
- Activity data is real, deduplicated, difficulty-aware when LeetCode exposes it, and visibly partial where the upstream history is bounded.
- Profile/API failures leave existing displayed data intact and provide a clear retry path.
- Backend tests and frontend lint/build pass; API and data-model documentation match the implementation.
