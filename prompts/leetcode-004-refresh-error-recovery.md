# LeetCode-004: Refresh Error Recovery

**Task ID:** `LEETCODE-004`  
**Phase:** Staff Progress Monitoring  
**Target areas:** Staff LeetCode refresh feedback and frontend API error handling

## Goal

Replace the generic staff refresh error with actionable feedback for expired sessions, authorization failures, missing endpoints/profiles, and upstream LeetCode errors.

## Implementation steps

1. Inspect the refresh request and authentication interceptor error flow.
2. Preserve backend-provided error messages, including common Spring error response fields.
3. Map bodyless HTTP authentication/authorization/not-found failures to clear recovery guidance.
4. Keep network and upstream service failures distinguishable without exposing internal details.
5. Run frontend lint and build.

## Constraints

- Do not change authentication contracts or suppress refresh failures.
- Do not expose access tokens, cookies, or raw stack traces in user-facing messages.
- Preserve existing refresh behavior and display existing backend messages when provided.

## Definition of done

- Staff sees a sign-in recovery message for a bodyless 401 and an access message for 403.
- Generic HTTP error fields such as `error: "Not Found"` do not mask the status-specific recovery message.
- Backend-provided errors remain visible, with safe fallbacks for empty/unexpected responses.
- Frontend lint and build pass.
