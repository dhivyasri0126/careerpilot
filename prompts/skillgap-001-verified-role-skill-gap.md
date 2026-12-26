# SKILLGAP-001: Verified Company-Role Skill Gap

## Goal

Deliver a student skill-gap workflow based on the student's selected company role, its reviewed requirements, and the latest successfully extracted resume. Requirement provenance and review status must remain visible and auditable.

## Decisions

- Use typed source categories: `OFFICIAL`, `ADMIN_MAINTAINED`, `EXTERNAL`, `AI_INFERRED`, and `UNSPECIFIED`.
- Use requirement review states: `PENDING`, `APPROVED`, and `REJECTED`. Only approved requirements with a specified source may be analyzed. Legacy rows migrate to `UNSPECIFIED` and `PENDING`.
- Super Admin manages company roles and requirements and approves or rejects requirements. A change to an approved requirement resets it to pending review.
- This slice is deterministic and rule-based. A resume mention is `INFERRED`, not independently demonstrated. A skill not found in the resume is `REQUIRES_VERIFICATION`, not proof that the student lacks it.
- Do not calculate a score, make a hiring/readiness judgment, or invoke an AI provider.

## Steps

1. Inspect the existing company, student, resume, authorization, migration, API, and frontend contracts.
2. Add an additive Flyway migration for requirement provenance/review metadata and persisted analysis/item snapshots. Backfill existing requirements as unverified and pending; do not modify prior migrations.
3. Add Super Admin endpoints and a responsive admin workflow to create company roles, create requirements with source details, and approve/reject pending requirements.
4. Let students select a role belonging to their selected target company in Profile. Validate that relationship on the backend.
5. Add authenticated student endpoints to generate and retrieve the latest skill-gap snapshot using only the student's own latest successfully extracted resume and approved requirements for their selected active role.
6. Match skill names against resume text conservatively and return per-skill classification, explanation, requirement source/review provenance, and analysis method. Do not store extracted resume text again or expose another student's data.
7. Add a student Skill Gap page and navigation entry with loading, setup-required, no-approved-requirements, success, and recoverable error states. Clearly explain that resume mentions are not independently verified and unmentioned skills are not confirmed absences.
8. Update the API and data-model documentation and record this prompt in `prompts/README.md`.
9. Add focused backend and frontend tests; run the relevant backend tests, frontend lint/build, and OpenAPI YAML validation.

## Constraints

- Preserve existing authentication, role names, endpoints, and migrations; add only backward-compatible API/schema changes.
- Restrict requirement management and review to `SUPER_ADMIN`; student analysis must derive the student identity from authentication, never from a client-supplied user ID.
- Fail explicitly when the student has no selected active role, no usable extracted resume, or no approved requirements. Do not return an empty success-shaped analysis.
- Do not make assumptions about requirement freshness or external verification beyond the explicit source and review metadata.
- Reuse existing design tokens, React patterns, and API client; do not add dependencies.

## Definition of done

- Super Admin can manage source-attributed role requirements and review them; edits invalidate prior approval.
- A student can select a role for their target company and generate/view a persisted snapshot based on their own resume.
- Only reviewed requirements participate; every result carries its origin and an evidence-aware explanation.
- No score or definitive skill-absence/hiring conclusion is presented.
- Ownership and role authorization have allow/deny tests; migrations and API/UI contracts are documented and validated.
