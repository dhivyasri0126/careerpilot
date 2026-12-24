# Prompt: CODING-PROFILE-001 — Truthful GFG and HackerRank Sync Status

## Objective
Improve the existing coding-profile cards and sync metadata without creating another page or using unauthorized platform scraping.

## Findings
- No official public GeeksforGeeks API for student profile statistics was identified.
- HackerRank's official API documentation describes HackerRank for Work operations, not public student profile progress statistics.
- Keep manual/self-reported stats as the default. The existing configured authorized JSON endpoint mechanism may be used only when CareerPilot has a provider-approved endpoint.

## Implementation
1. Extend existing profile sync metadata with the last attempted timestamp.
2. Ensure failed attempts preserve the last successful snapshot and are durably reported.
3. Prevent concurrent sync attempts for the same saved profile while keeping LeetCode/GitHub behavior.
4. Update existing GFG/HackerRank cards to distinguish verified auto-sync from manual/self-reported stats and show accurate status/timestamps.
5. Add focused tests for validation, failures, timestamps, and configured vs unsupported platforms.

## Definition of Done
- No external profile scraping, undocumented endpoints, fabricated fields, or paid provider integration is added.
- Existing six-hour scheduler and LeetCode/GitHub sync remain intact.
- Existing student and staff authorization paths are preserved.
- Failed syncs do not replace the previous successful snapshot.
- Relevant tests and frontend build pass.

## Source References
- HackerRank API overview: https://support.hackerrank.com/articles/2067417637-api-overview
- HackerRank API documentation linked by the overview: https://www.hackerrank.com/work/apidocs
