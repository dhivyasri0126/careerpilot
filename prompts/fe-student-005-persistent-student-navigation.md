# FE-Student-005: Persistent Student Navigation

**Task ID:** `FE-STUDENT-005`  
**Phase:** Student Application Shell  
**Target areas:** Student sidebar positioning and responsive content layout

## Goal

Keep student navigation visible while scrolling long pages without breaking collapsed navigation or the mobile drawer.

## Implementation steps

1. Inspect the student shell's sidebar and content layout.
2. Pin the desktop sidebar to the viewport and offset main content by its active width.
3. Keep the mobile drawer and content layout unaffected.
4. Validate the frontend build and lint.

## Definition of done

- The desktop sidebar remains visible throughout page scrolling.
- Main content does not render beneath the fixed sidebar.
- Collapsing the sidebar updates the content offset.
- Mobile navigation behavior remains unchanged.
