# Prompts

Every implementation prompt should be documented here.

## Prompt rule

The prompt itself is a fixed instruction for the AI. It should be clear, short, and follow a simple step-by-step flow.

We do not ask for a long text entry in the prompt. We use A/B only for decisions.

Recent implementation prompts:

- `skillgap-001-verified-role-skill-gap.md` — reviewed company-role requirements and student skill-gap snapshots.
- `base-005-reconcile-implemented-baseline.md` — reconcile implemented modules and authentication API documentation.
- `fe-student-003-notes-resource-catalog.md` — student Notes and staff-published learning links.
- `leetcode-002-sync-public-profile-progress.md` — sync public LeetCode progress.
- `fe-staff-002-student-sidebar-and-student-discovery.md` — student sidebar and staff student discovery.
- `assessment-001-auto-grade-objective-questions.md` — automatically grade MCQ and coding answers at submission.
- `coding-profile-001-platform-sync-status.md` — truthful GFG/HackerRank sync status and manual-stat provenance.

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
