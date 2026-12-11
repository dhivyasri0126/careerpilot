# Prompts

Every implementation prompt should be documented here.

## Prompt rule

The prompt itself is a fixed instruction for the AI. It should be clear, short, and follow a simple step-by-step flow.

We do not ask for a long text entry in the prompt. We use A/B only for decisions.

Recent implementation prompts:

- `fe-auth-001-navy-auth-pages.md` — align login and registration colors with the dashboard navy palette.
- `fix-001-resolve-workspace-error.md` — diagnose and resolve the reported workspace error.
- `fe-student-006-study-materials-publish-flow.md` — complete the staff-to-student study materials workflow.
- `fe-student-005-persistent-student-navigation.md` — keep student navigation visible while scrolling.
- `leetcode-005-student-progress-contrast.md` — improve contrast for student LeetCode progress.
- `leetcode-004-refresh-error-recovery.md` — actionable recovery feedback for LeetCode refresh errors.
- `leetcode-003-staff-daily-activity-tracking.md` — staff LeetCode refresh and daily activity.
- `fe-student-003-notes-resource-catalog.md` — student Notes and staff-published learning links.
- `leetcode-002-sync-public-profile-progress.md` — sync public LeetCode progress.
- `fe-staff-002-student-sidebar-and-student-discovery.md` — student sidebar and staff student discovery.

A decision is when the agent must choose between two valid approaches. Each option should have a short description, and the recommended option should say why it is better.

## Example

Prompt: Review the login flow and complete the next small step in the workflow until the prompt's Definition of Done is met.

Decision point:
A. Keep the current quick approach
- Short description: faster to build, but less reusable.

B. Recommended: use the structured approach
- Why: clearer, easier to maintain, and safer for future changes.
- Short description: more organized and easier to validate.

The selected path should be followed until that prompt is done, then the next prompt in the linear workflow begins.
