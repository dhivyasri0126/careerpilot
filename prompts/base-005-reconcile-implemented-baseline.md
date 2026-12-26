# BASE-005: Reconcile Implemented Baseline and API Contract

## Goal

Update the implementation-plan baseline and API contract to reflect the existing application without changing runtime behavior.

## Steps

1. Compare backend controllers, DTOs, frontend routes/pages, migrations, and focused tests with the current documentation.
2. Update the implementation-plan baseline to distinguish implemented foundations from unimplemented product modules.
3. Align the OpenAPI authentication paths and request/response shapes with the current controller and tests; preserve all other API behavior.
4. Record this prompt in `prompts/README.md`.
5. Review the diff for unsupported claims and verify the OpenAPI YAML parses.

## Constraints

- Do not modify application code, database migrations, dependencies, or runtime configuration.
- Do not claim that a partially implemented feature is complete.
- Do not introduce a new API contract or change endpoint behavior.
- Keep documented unresolved decisions unresolved.

## Definition of done

- The implementation-plan baseline accurately reflects the verified source inventory.
- Authentication paths and schemas in OpenAPI match the existing implementation and controller tests.
- No runtime files are changed.
- The OpenAPI document parses successfully.
