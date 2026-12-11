# FE-Student-006: Study Materials Publishing Flow

**Task ID:** `FE-STUDENT-006`  
**Phase:** Study Materials  
**Target areas:** Student study materials catalog, Staff upload workflow, materials API and persistence

## Goal

Align the existing Study Materials page with the supplied reference and complete its staff-to-student file publishing workflow.

## Implementation steps

1. Reuse the existing materials table, file storage, API, and authenticated staff/student roles.
2. Add a validated material type while preserving existing category, file, and publication behavior.
3. Enforce staff ownership for drafts and edits; keep student reads and downloads published-only.
4. Add selected-file preview and complete staff uploader/date, view, download, and bookmark details for student materials.
5. Integrate published file materials into the existing Study Materials page and retain responsive loading, empty, error, and success states.
6. Update API/data/security documentation and add focused backend tests.
7. Run the relevant backend tests and frontend lint/build.

## Constraints

- Do not add dummy materials, uploader names, or popularity metrics.
- Store uploads under generated server-side names outside public static assets.
- Keep existing upload limits and supported document extensions.
- Students must never list or download unpublished material.
- Do not use third-party document viewers for private uploads.

## Definition of done

- Staff can create, preview, publish, and manage supported files with their authenticated identity recorded.
- Published materials appear in the student portal with real uploader and upload-time metadata.
- Students can filter/search, preview supported PDFs, download, and bookmark published materials.
- Staff drafts remain inaccessible to students and are manageable only by their uploader or Super Admin.
- Focused backend tests and frontend build/lint pass.
