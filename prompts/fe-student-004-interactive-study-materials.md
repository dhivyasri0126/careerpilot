# FE-STUDENT-004 - Interactive Study Materials

## Goal

Redesign the student Study Materials page to match the supplied reference: a prominent banner, subject tabs, search and filter controls, resource cards, a recent resources panel, a trending resource panel, and quick learning links.

## Steps

1. Inspect the existing `/notes` route, learning catalog API, and student layout.
2. Preserve the existing catalog loading, error, retry, empty, and external-link behavior.
3. Add subject category cards and horizontal category tabs backed by the existing categories.
4. Add resource search, subject/type filters, sorting, bookmarks, recent resources, and trending-resource interactions.
5. Make the layout responsive for desktop and mobile while preserving keyboard and touch targets.
6. Update the student Study Materials documentation and validate with the frontend build.

## Definition of Done

- The student page presents the reference-style Study Materials experience.
- Existing learning-catalog data renders without seeded fallback data.
- Search, category/type/sort controls and bookmarks work.
- Loading, error, empty, and retry states remain usable.
- The frontend build passes.
