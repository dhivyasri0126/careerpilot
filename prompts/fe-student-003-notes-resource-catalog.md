# FE-STUDENT-003 — Student Notes and Staff Resource Links

## Goal

Add a Notes area where students can browse staff-curated external learning links, and staff can publish and maintain their own links.

## Steps

1. Reuse the existing learning-resource categories, topics, and seeded resources.
2. Add authenticated read APIs for resource categories and topics.
3. Add staff resource-link create, update, and delete APIs. Staff may manage their own links; Super Admin may manage all links.
4. Add a Notes destination to the student sidebar and a responsive page grouping links by subject/topic.
5. Add a Staff Notes destination and a form for adding/editing links.
6. Validate external URLs and display loading, empty, success, and error states.
7. Update security, data model, and UI documentation and add focused tests.

## Definition of Done

- Students can browse categorized resource links and open external sources.
- Staff can publish, edit, and remove links they created.
- Super Admin can manage all links.
- Student users cannot modify the catalog through the API.
- Backend tests and frontend build pass.
