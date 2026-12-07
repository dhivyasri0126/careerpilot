# CareerPilot AI Complete Project Audit Report

**Audit date:** 2026-12-01  
**Audit scope:** Read-only source, architecture, database, security, API, documentation, and test inspection  
**Repository:** `D:\placement-project-main`

## 1. Executive Summary

CareerPilot has a credible modular foundation:

- React 19 and Vite student/staff portals
- Spring Boot REST backend
- PostgreSQL with Flyway migrations
- JWT authentication and role-based access
- Student profile and resume workflows
- LeetCode profile synchronization and snapshot history
- Coding assignments and staff review workflows
- Learning-resource catalog and staff resource management

The platform is not yet complete as a placement-preparation product. Resume analysis, skill-gap evaluation, learning roadmaps, aptitude practice, mock interviews, and AI recommendations are missing or only represented by static UI.

### Overall Verification

- **Verified fully implemented:** approximately 32%
- **Partial:** approximately 38%
- **Missing/static:** approximately 30%

The current architecture can support the complete project, but security and data-model stabilization must come before new AI features.

### Highest-Risk Findings

1. Critical: public registration accepts STAFF or SUPER_ADMIN.
2. Critical: refresh JWTs may pass generic JWT validation and be used as access tokens.
3. Critical: JWT fallback secret may be used in production.
4. High: refresh tokens are not revocable or persisted.
5. High: student profile and resume endpoints lack explicit student-only role restrictions.
6. High: resume analysis UI uses fixed/mock skills, projects, and suggestions.
7. High: no backend implementation exists for aptitude, interviews, roadmaps, or skill gaps.
8. High: OpenAPI contracts do not match implemented authentication routes.
9. Medium: external PDF/object storage is not implemented.
10. Medium: no frontend, database-migration, or end-to-end test suite exists.

## 2. Existing Project Architecture

```mermaid
flowchart LR
    Student["Student Browser"] --> FE["React 19 + Vite"]
    Staff["Staff / Admin Browser"] --> FE
    FE -->|"REST, JSON, Multipart"| API["Spring Boot API"]

    API --> Auth["JWT and Spring Security"]
    API --> Profile["Student / Company"]
    API --> Resume["Resume Service"]
    API --> Learning["Learning Resource Service"]
    API --> LeetCode["LeetCode Sync Service"]
    API --> Staff["Staff / Assignment Service"]
    API --> Admin["Admin Service"]

    Resume --> Storage["Local uploads/resumes"]
    LeetCode --> LC["LeetCode Public GraphQL"]
    Profile --> DB[(PostgreSQL)]
    Resume --> DB
    Learning --> DB
    LeetCode --> DB
    Staff --> DB
    Admin --> DB
```

### Recommended Architecture

```mermaid
flowchart LR
    FE["React Student / Staff Portals"] --> GW["API Gateway / Reverse Proxy"]
    GW --> AUTH["Identity and Session Service"]
    GW --> CORE["CareerPilot REST API"]

    CORE --> PROFILE["Profile and Company"]
    CORE --> RESUME["Resume Pipeline"]
    CORE --> ROADMAP["Roadmap and Skill Gap"]
    CORE --> PRACTICE["Aptitude and Coding"]
    CORE --> INTERVIEW["Interview Engine"]
    CORE --> MATERIALS["Study Material Service"]

    RESUME --> QUEUE["Async Processing Queue"]
    QUEUE --> AI["AI Provider"]
    ROADMAP --> AI
    INTERVIEW --> AI
    RESUME --> OBJ["Private Object Storage"]
    PROFILE --> DB[(PostgreSQL)]
    PRACTICE --> DB
    MATERIALS --> DB
```

## 3. Actual Folder Structure

```text
careerpilot-frontend/
  src/
    App.tsx
    pages/
    components/
    api/
    context/
    types/
    validations/
    theme/

careerpilot-backend/
  src/main/java/com/careerpilot/
    auth/
    admin/
    company/
    learning/
    leetcode/
    resume/
    staff/
    student/
  src/main/resources/
    db/migration/
    application.properties
  src/test/java/com/careerpilot/

docs/
  Product, architecture, API, database, security, testing, and operations specifications

prompts/
scripts/
```

## 4. Frontend Implementation Status

### Working Areas

- Role-aware student and staff layouts
- Protected routing with authentication and role checks
- Login, registration, profile, resume, LeetCode, assignment, staff, and learning-resource screens
- Learning-resource search, filtering, sorting, and bookmark UI
- Axios bearer injection and refresh-cookie replay

Primary locations:

- [App.tsx](/D:/placement-project-main/careerpilot-frontend/src/App.tsx)
- [StudentLayout.tsx](/D:/placement-project-main/careerpilot-frontend/src/components/StudentLayout.tsx)
- [StaffLayout.tsx](/D:/placement-project-main/careerpilot-frontend/src/components/StaffLayout.tsx)
- [ProtectedRoute.tsx](/D:/placement-project-main/careerpilot-frontend/src/components/ProtectedRoute.tsx)
- [client.ts](/D:/placement-project-main/careerpilot-frontend/src/api/client.ts)

### Partial Areas

- Student dashboard fetches only profile and latest resume.
- Dashboard failures are silently tolerated by `Promise.allSettled`.
- Resume analysis does not derive all displayed data from backend extraction.
- Resource bookmarks are React-state only and are lost on refresh.
- Public registration displays role options.
- Assignment creation and resume fetch failures have inconsistent visible feedback.

### Static or Demo UI

- Resume skills, projects, role suggestions, and personal fallback data are hardcoded.
- Landing-page content promotes roadmap and mock-interview flows that have no routes or APIs.
- Design-system charts are visual demonstrations.
- Some dashboard content is descriptive roadmap UI rather than backend-derived progress.

Relevant locations:

- [ResumeAnalysisPage.tsx](/D:/placement-project-main/careerpilot-frontend/src/pages/ResumeAnalysisPage.tsx:123)
- [LandingPage.tsx](/D:/placement-project-main/careerpilot-frontend/src/pages/LandingPage.tsx:389)
- [LandingPage.tsx](/D:/placement-project-main/careerpilot-frontend/src/pages/LandingPage.tsx:428)

## 5. Backend Implementation Status

### Confirmed Implemented Controllers

| Module | Controller |
|---|---|
| Authentication | [AuthController.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/auth/controller/AuthController.java) |
| Student profile | [StudentController.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/student/controller/StudentController.java) |
| Companies | [CompanyController.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/company/controller/CompanyController.java) |
| Resumes | [ResumeController.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/resume/controller/ResumeController.java) |
| Learning catalog | [LearningCatalogController.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/learning/controller/LearningCatalogController.java) |
| Staff learning resources | [StaffLearningResourceController.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/learning/controller/StaffLearningResourceController.java) |
| Staff dashboard | [StaffDashboardController.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/staff/controller/StaffDashboardController.java) |
| Admin | [AdminController.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/admin/controller/AdminController.java) |
| LeetCode | [StudentLeetCodeController.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/leetcode/controller/StudentLeetCodeController.java) |
| Coding assignments | [CodingAssignmentController.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/leetcode/controller/CodingAssignmentController.java) |

### Working Backend Areas

- JWT login, registration, refresh, and logout
- Student profile persistence
- Company catalog and target-company fields
- PDF upload and text extraction
- Learning-resource catalog and staff CRUD
- Public LeetCode GraphQL synchronization
- Snapshot history and staff monitoring
- Coding assignment assignment, submission, and review
- Staff student assignment and CSV reports

### Missing Backend Areas

- Aptitude questions and submissions
- Skill-gap calculation
- Learning-roadmap generation
- Mock interview sessions and transcripts
- Interview rubric/scoring
- Resume AI-provider integration
- AI recommendation engine
- Password reset/change
- AI provider configuration
- Persistent bookmarks/topic progress
- Learning-material file/PDF uploads
- Placement-readiness analytics
- Refresh-session revocation

## 6. Database Implementation Status

Seven Flyway migrations exist:

- V1: users, roles, permissions, students, audit logs, AI logs
- V2: companies, company roles, target-company fields
- V3: resumes and resume analyses
- V4: staff assignments, LeetCode profiles, snapshots, coding assignments
- V5: learning categories, topics, resources, topic progress
- V6: student-profile backfill
- V7: learning-resource ownership and timestamps

Relevant migrations:

- [V1__initial_schema.sql](/D:/placement-project-main/careerpilot-backend/src/main/resources/db/migration/V1__initial_schema.sql)
- [V2__companies.sql](/D:/placement-project-main/careerpilot-backend/src/main/resources/db/migration/V2__companies.sql)
- [V3__resumes.sql](/D:/placement-project-main/careerpilot-backend/src/main/resources/db/migration/V3__resumes.sql)
- [V4__staff_and_leetcode_tracking.sql](/D:/placement-project-main/careerpilot-backend/src/main/resources/db/migration/V4__staff_and_leetcode_tracking.sql)
- [V5__learning_resources.sql](/D:/placement-project-main/careerpilot-backend/src/main/resources/db/migration/V5__learning_resources.sql)
- [V7__staff_learning_resource_links.sql](/D:/placement-project-main/careerpilot-backend/src/main/resources/db/migration/V7__staff_learning_resource_links.sql)

### Missing Tables and Relationships

- Refresh sessions and password reset tokens
- Skills and student skill records
- Skill gaps
- Learning roadmaps and roadmap items
- Aptitude tests, questions, attempts, and answers
- Interview sessions, messages, questions, and evaluations
- Learning-material file records
- Persistent resource bookmarks
- Student activity/readiness records
- Staff performance report snapshots
- Notification records

## 7. Authentication and Security Status

The backend uses BCrypt, Spring Security stateless sessions, JWT bearer access, and an HttpOnly refresh cookie. The frontend stores the access token in memory and sends it through the Axios interceptor.

Relevant locations:

- [SecurityConfig.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/auth/config/SecurityConfig.java)
- [JwtTokenProvider.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/auth/security/JwtTokenProvider.java)
- [AuthContext.tsx](/D:/placement-project-main/careerpilot-frontend/src/context/AuthContext.tsx)

### Critical/High Security Issues

| Severity | Issue | Location | Problem |
|---|---|---|---|
| Critical | Public role escalation | [AuthService.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/auth/service/AuthService.java:27) | A public caller may register privileged roles. |
| Critical | Refresh/access type confusion | [JwtTokenProvider.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/auth/security/JwtTokenProvider.java:86) | Refresh JWT may satisfy generic validation. |
| Critical | Unsafe secret fallback | [JwtTokenProvider.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/auth/security/JwtTokenProvider.java:27) | Predictable fallback signing secret. |
| High | Refresh tokens not revocable | [AuthController.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/auth/controller/AuthController.java:65) | Logout removes only the browser cookie. |
| High | Deactivated users remain usable | JWT filter and refresh flow | Active status is not consistently revalidated. |
| High | Student endpoints lack role restrictions | [StudentController.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/student/controller/StudentController.java:22) | Non-student roles may invoke student operations. |
| High | Resume endpoints lack role restrictions | [ResumeController.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/resume/controller/ResumeController.java:24) | Staff can invoke student profile/resume operations. |
| Medium | Database credentials in properties | [application.properties](/D:/placement-project-main/careerpilot-backend/src/main/resources/application.properties) | Credentials must be externalized. |
| Medium | Local resume storage | [ResumeService.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/resume/service/ResumeService.java:25) | Local disk is unsuitable for private production storage. |

## 8. Feature Verification Matrix

| Feature | Frontend | Backend | Database | API Integration | Test Status | Final Status |
|---|---|---|---|---|---|---|
| Student registration | Implemented | Implemented insecurely | Implemented | Implemented | Partial | **PARTIAL** |
| Student login | Implemented | Implemented | Implemented | Implemented | Partial | **PARTIAL** |
| Staff login | Implemented | Implemented | Implemented | Implemented | Partial | **PARTIAL** |
| JWT authentication | Implemented | Flawed | Missing session table | Implemented | Partial | **PARTIAL** |
| Role-based authorization | Implemented | Partial | Implemented | Partial | Partial | **PARTIAL** |
| Student dashboard | Partial | Partial | Partial | Partial | Not tested | **PARTIAL** |
| Staff dashboard | Implemented | Implemented | Implemented | Implemented | Partial | **PARTIAL** |
| Student profile | Implemented | Implemented | Implemented | Implemented | Partial | **PARTIAL** |
| Target company | Partial | Partial CRUD | Implemented | Partial | Partial | **PARTIAL** |
| Personalized roadmap | Missing | Missing | Missing | Missing | Not tested | **MISSING** |
| Skill-gap evaluation | Missing | Missing | Missing | Missing | Not tested | **MISSING** |
| Aptitude practice | Missing | Missing | Missing | Missing | Not tested | **MISSING** |
| Coding assessments | Implemented | Implemented | Implemented | Implemented | Not E2E tested | **IMPLEMENTED** |
| DSA practice | Static catalog only | Partial topic data | Implemented topics | Partial | Not tested | **PARTIAL** |
| AI mock interview | Missing | Missing | Missing | Missing | Not tested | **MISSING** |
| HR preparation | Missing | Missing | Missing | Missing | Not tested | **MISSING** |
| Resume upload | Implemented | Implemented | Implemented | Implemented | Partial | **IMPLEMENTED** |
| Resume text extraction | UI state | Implemented | Implemented | Implemented | Partial | **PARTIAL** |
| Resume AI analysis | Static demo | Missing | Table exists | Missing | Not tested | **MISSING** |
| LeetCode profile submission | Implemented | Implemented | Implemented | Implemented | Unit/controller tests | **IMPLEMENTED** |
| LeetCode synchronization | Implemented | Implemented GraphQL | Implemented | Implemented | Unit tests | **IMPLEMENTED** |
| Easy/Medium/Hard counts | Implemented | Implemented | Implemented | Implemented | Unit tests | **IMPLEMENTED** |
| Sync history/charts | Implemented | Implemented | Implemented | Implemented | Not E2E tested | **IMPLEMENTED** |
| Staff LeetCode monitoring | Implemented | Implemented | Implemented | Implemented | Partial | **IMPLEMENTED** |
| Study-resource catalog | Implemented | Implemented | Implemented | Implemented | Authorization tests | **IMPLEMENTED** |
| Staff external resources | Implemented | Implemented | Implemented | Implemented | Authorization tests | **IMPLEMENTED** |
| Resource search/filter | Implemented | Catalog-side filtering | Implemented | Implemented | Not E2E tested | **PARTIAL** |
| PDF/note upload | Missing | Missing | Missing | Missing | Not tested | **MISSING** |
| Resource download | External links only | No file service | Partial | Partial | Not tested | **PARTIAL** |
| Bookmark persistence | UI only | Missing | Missing | Missing | Not tested | **PARTIAL** |
| Staff student management | Implemented | Partial scoping | Implemented | Implemented | Partial | **PARTIAL** |
| Staff reports | Implemented | Partial module coverage | Implemented | Implemented | Partial | **PARTIAL** |
| AI recommendations | Static/absent | Missing | Missing | Missing | Not tested | **MISSING** |
| Placement analytics | Partial | Partial | Partial | Partial | Not tested | **PARTIAL** |
| Company preparation | Partial | Partial | Implemented | Partial | Not tested | **PARTIAL** |

## 9. API Integration Report

### Implemented API Map

| Feature | Frontend Call | Backend Endpoint | Auth |
|---|---|---|---|
| Register | `POST /auth/register` | `/api/v1/auth/register` | Public |
| Login | `POST /auth/login` | `/api/v1/auth/login` | Public |
| Refresh | `POST /auth/refresh` | `/api/v1/auth/refresh` | Refresh cookie |
| Logout | `POST /auth/logout` | `/api/v1/auth/logout` | Public |
| Profile | `/students/me` | `GET/PUT /api/v1/students/me` | Authenticated |
| Resume | `/resumes/*` | `/api/v1/resumes/*` | Authenticated |
| Companies | `/companies/*` | `/api/v1/companies/*` | Authenticated/staff |
| Learning catalog | `/learning/catalog` | `/api/v1/learning/catalog` | Authenticated |
| Staff resources | `/staff/learning-resources/*` | `/api/v1/staff/learning-resources/*` | Staff/Super Admin |
| Student LeetCode | `/students/leetcode/*` | `/api/v1/students/leetcode/*` | Student/Super Admin |
| Staff LeetCode | `/staff/students/*` | `/api/v1/staff/students/*` | Staff/Super Admin |
| Coding assignments | `/students/assignments/*`, `/staff/assignments/*` | Matching `/api/v1/*` endpoints | Role protected |
| Staff dashboard | `/staff/*` | `/api/v1/staff/*` | Staff/Super Admin |
| Admin | `/admin/*` | `/api/v1/admin/*` | Super Admin |

### Missing APIs

- Password reset/change
- Aptitude test/question/submission/analytics
- Skill-gap evaluation
- Roadmap CRUD and progress
- Mock interview lifecycle
- Interview transcripts and evaluation
- Resume AI analysis/history
- AI provider configuration
- Learning-material file/PDF upload
- Persistent bookmark/topic progress
- Placement-readiness aggregation
- HR/communication preparation

### API Contract Problems

- OpenAPI uses `/api/auth/*`; implementation uses `/api/v1/auth/*`.
- OpenAPI login response differs from implementation JSON plus refresh cookie.
- OpenAPI omits or incompletely documents implemented resume, staff, admin, LeetCode, company, and assignment routes.

## 10. Database ER Diagram

```mermaid
erDiagram
    USERS ||--o| STUDENTS : has
    ROLES ||--o{ USERS : contains
    ROLES ||--o{ ROLE_PERMISSIONS : grants
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : assigned

    STUDENTS ||--o{ RESUMES : uploads
    RESUMES ||--o| RESUME_ANALYSES : analyzed_by
    STUDENTS }o--o| COMPANIES : targets
    STUDENTS }o--o| COMPANY_ROLES : targets
    COMPANIES ||--o{ COMPANY_ROLES : offers
    COMPANY_ROLES ||--o{ COMPANY_ROLE_SKILL_REQUIREMENTS : requires

    STAFF_USERS ||--o{ STAFF_STUDENTS : manages
    STUDENTS ||--o{ STAFF_STUDENTS : assigned_to

    STUDENTS ||--o| STUDENT_LEETCODE_PROFILES : owns
    STUDENTS ||--o{ LEETCODE_PROGRESS_SNAPSHOTS : has
    USERS ||--o{ CODING_ASSIGNMENTS : creates
    CODING_ASSIGNMENTS ||--o{ STUDENT_ASSIGNMENTS : assigns
    STUDENTS ||--o{ STUDENT_ASSIGNMENTS : receives
    STUDENT_ASSIGNMENTS ||--o{ ASSIGNMENT_SUBMISSIONS : submits

    TOPIC_CATEGORIES ||--o{ TOPICS : contains
    TOPICS ||--o{ LEARNING_RESOURCES : contains
    USERS ||--o{ LEARNING_RESOURCES : creates
    STUDENTS ||--o{ STUDENT_TOPIC_PROGRESS : tracks
    TOPICS ||--o{ STUDENT_TOPIC_PROGRESS : referenced_by
```

### Recommended Additional Relationships

```mermaid
erDiagram
    STUDENTS ||--o{ SKILL_GAPS : has
    SKILL_GAPS }o--|| COMPANY_ROLE_SKILL_REQUIREMENTS : based_on
    STUDENTS ||--o{ LEARNING_ROADMAPS : owns
    LEARNING_ROADMAPS ||--o{ ROADMAP_ITEMS : contains
    STUDENTS ||--o{ APTITUDE_ATTEMPTS : attempts
    APTITUDE_TESTS ||--o{ APTITUDE_QUESTIONS : contains
    APTITUDE_ATTEMPTS ||--o{ APTITUDE_ANSWERS : records
    STUDENTS ||--o{ INTERVIEW_SESSIONS : participates
    INTERVIEW_SESSIONS ||--o{ INTERVIEW_MESSAGES : contains
    INTERVIEW_SESSIONS ||--o| INTERVIEW_EVALUATIONS : evaluated_by
    STUDENTS ||--o{ RESOURCE_BOOKMARKS : saves
    LEARNING_RESOURCES ||--o{ RESOURCE_BOOKMARKS : bookmarked_as
```

## 11. Missing Features

| Missing Feature | Existing Implementation | Gap |
|---|---|---|
| Aptitude tests | None | Questions, attempts, timer, scoring |
| Personalized roadmap | Landing-page copy | Domain model, API, progress UI |
| Skill-gap engine | Company skill requirements only | Gap calculation and recommendations |
| AI mock interview | None | Sessions, transcripts, rubric, feedback |
| HR preparation | None | Prompts and communication evaluation |
| Resume AI analysis | Database table only | Provider integration and persisted output |
| AI recommendations | Static UI copy | Provider, prompt, scoring pipeline |
| PDF/note uploads | External links only | Upload, metadata, storage, download |
| Bookmark persistence | React state | Database/API |
| Topic progress API | Database table | Repository/controller/UI |
| Placement analytics | Staff and LeetCode data | Student readiness score/trends |
| Password recovery | Missing | Reset/change APIs/tokens |
| Refresh revocation | Missing | Sessions, rotation, reuse detection |
| Interview reports | Missing | Staff reporting and history |

## 12. Bugs and Technical Issues

| Issue | File | Existing Implementation | Problem | Recommended Solution | Priority |
|---|---|---|---|---|---|
| Public role escalation | [AuthService.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/auth/service/AuthService.java:27) | Public request role is honored | Privilege escalation | Force STUDENT for public registration | Critical |
| Refresh type confusion | [JwtAuthenticationFilter.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/auth/security/JwtAuthenticationFilter.java) | Generic validation | Refresh JWT may act as access JWT | Require `type=access` | Critical |
| Refresh replay | [AuthController.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/auth/controller/AuthController.java:65) | Stateless refresh JWT | Stolen token remains usable | Add session table and rotation | Critical |
| Student endpoint authorization | [StudentController.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/student/controller/StudentController.java:22) | Authentication only | Cross-role misuse | Add student-only `@PreAuthorize` | High |
| Resume endpoint authorization | [ResumeController.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/resume/controller/ResumeController.java:24) | Authentication and ownership | Incomplete role enforcement | Add student-only role restriction | High |
| Assignment ownership scope | [CodingAssignmentService.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/leetcode/service/CodingAssignmentService.java) | Creator metadata | Cross-staff disclosure risk | Verify creator or Super Admin | High |
| Resume local storage | [FileStorageService.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/resume/service/FileStorageService.java) | Local uploads directory | Not private/scalable | Use private object storage | High |
| Mock resume analysis | [ResumeAnalysisPage.tsx](/D:/placement-project-main/careerpilot-frontend/src/pages/ResumeAnalysisPage.tsx:123) | Fixed sample data | Fabricated-looking output | Bind to persisted AI analysis | High |
| Silent dashboard failures | [DashboardPage.tsx](/D:/placement-project-main/careerpilot-frontend/src/pages/DashboardPage.tsx:25) | `Promise.allSettled` | Partial failures have no feedback | Add warnings/retry | Medium |
| Public role selector | [RegisterPage.tsx](/D:/placement-project-main/careerpilot-frontend/src/pages/RegisterPage.tsx:168) | Role selection UI | Encourages invalid privilege intent | Remove role selector | High |
| OpenAPI drift | [docs/04-api-spec.yaml](/D:/placement-project-main/docs/04-api-spec.yaml) | Stale auth contract | Wrong endpoint/path assumptions | Generate and CI-check contract | High |
| Bookmark state only | [NotesPage.tsx](/D:/placement-project-main/careerpilot-frontend/src/pages/NotesPage.tsx) | React `Set` | Lost on refresh | Add bookmark table and API | Medium |
| Default JWT secret | [JwtTokenProvider.java](/D:/placement-project-main/careerpilot-backend/src/main/java/com/careerpilot/auth/security/JwtTokenProvider.java:27) | Environment fallback | Predictable signing risk | Require environment secret | Critical |
| Missing status constraints | V4/V5 migrations | String statuses | Invalid values accepted | Add CHECK constraints/enums | Medium |

## 13. UI/UX Improvement Suggestions

### Student Portal

- Replace mock preparation statistics with backend-derived values.
- Add separate profile/resume error states and retry actions.
- Add resume, roadmap, interview, and assignment empty states.
- Persist bookmarks and topic progress.
- Add skeleton loading for async dashboard sections.
- Add mobile bottom navigation or preserve the existing responsive drawer.
- Add progress indicators for each placement workflow phase.

### Staff Portal

- Add PDF/note upload rather than external-link-only resource management.
- Add aptitude and interview columns to student reports.
- Add department, year, readiness, and support filters.
- Add student-detail tabs for profile, resume, coding, aptitude, LeetCode, and interviews.
- Show resource ownership and edit permission state.

### Shared Design

- Preserve the Navy/Purple/Lavender palette and responsive layout patterns.
- Maintain 44px minimum touch targets.
- Standardize loading, success, error, empty, and destructive-confirmation components.
- Avoid hardcoded charts and fabricated metrics.
- Keep external-link actions visibly distinguishable.

## 14. Testing Report

No automated test suite or migration was executed during this audit. The audit did not modify application data.

### Existing Test Evidence

- 15 backend test classes
- Approximately 28 `@Test` methods
- Unit/service tests for auth and LeetCode
- Controller tests for auth, profile, resume, company, staff, and LeetCode
- Security integration tests for RBAC and learning resources
- No frontend test suite
- No database/migration test suite
- No browser/E2E test suite
- No frontend test script

### Recommended Test Cases

| Test ID | Precondition | Steps | Expected Result | Status |
|---|---|---|---|---|
| TC-AUTH-01 | Clean database | Register STUDENT | Student role/profile created | Not tested |
| TC-AUTH-02 | Public registration | Submit STAFF/Super Admin role | Rejected or forced to STUDENT | Not tested |
| TC-AUTH-03 | Existing student | Wrong password | 401, no tokens/cookie | Not tested |
| TC-AUTH-04 | Valid login | Refresh with cookie | New access/refresh pair | Not tested |
| TC-AUTH-05 | Valid refresh JWT | Send refresh JWT as bearer | Rejected | Not tested |
| TC-AUTH-06 | Student session | Call staff endpoint | 403 | Not tested |
| TC-RESUME-01 | Authenticated student | Upload valid PDF | Stored/extracted/persisted | Not tested |
| TC-RESUME-02 | Authenticated student | Empty/non-PDF/oversized upload | 400 with clear validation | Not tested |
| TC-RESUME-03 | Two students | Download another student's resume | Rejected | Not tested |
| TC-LC-01 | Public LeetCode profile | Submit URL and sync | Counts/snapshot persist | Not tested |
| TC-LC-02 | Invalid LeetCode user | Submit URL/sync | Clear not-found result | Not tested |
| TC-LC-03 | Valid profile unreachable | Sync | Service unavailable, no fake snapshot | Not tested |
| TC-MAT-01 | Staff | Create HTTPS resource | Ownership and resource persist | Not tested |
| TC-MAT-02 | Different staff | Edit/delete creator resource | Forbidden | Not tested |
| TC-CODE-01 | Staff creates assignment | Student receives/submits | Status and submission persist | Not tested |
| TC-CODE-02 | Student submission | Staff reviews | Review and score persist | Not tested |
| TC-AI-01 | Resume uploaded | Trigger analysis | Real provider result persisted | Not tested |
| TC-APT-01 | Aptitude test exists | Submit answers after deadline | Invalid/complete state enforced | Not tested |
| TC-INTERVIEW-01 | Interview exists | Start/answer/finish | Transcript and feedback persist | Not tested |

## 15. Security Recommendations

1. Force public registration to STUDENT and remove role from the public DTO.
2. Separate access and refresh claims and require access-token type for protected APIs.
3. Add refresh-session records, rotation, reuse detection, and logout revocation.
4. Revalidate active status, role, and user existence on requests.
5. Add explicit student-only restrictions to profile, resume, and LeetCode student operations.
6. Verify staff ownership for every assignment and resource mutation.
7. Require a production JWT secret and externalize database credentials.
8. Replace local resume storage with private object storage and signed downloads.
9. Add MIME validation, filename sanitization, checksum verification, and virus scanning.
10. Restrict CORS origins by environment.
11. Add rate limits for authentication, refresh, registration, sync, upload, and AI calls.
12. Audit authentication, authorization failures, uploads, exports, and staff mutations.
13. Encrypt or secret-manage AI-provider credentials.
14. Add database constraints for statuses, difficulty, date, and numeric ranges.
15. Add migration and integration tests against disposable PostgreSQL.

## 16. Prioritized Development Roadmap

### Phase 1 - Security Critical

1. Fix public role escalation.
2. Remove public role registration.
3. Separate access/refresh JWT validation.
4. Add refresh-session revocation and rotation.
5. Remove secret fallbacks.
6. Restrict student/resume endpoints.
7. Revalidate active users.

### Phase 2 - Persistence and Contracts

1. Add persistent bookmarks/topic progress.
2. Reconcile OpenAPI with implemented routes.
3. Add topic-progress APIs.
4. Improve loading and error states.
5. Move resume files to private object storage.
6. Add database constraints and migration tests.
7. Add frontend component and E2E tests.

### Phase 3 - Resume AI and Skill Gaps

1. Implement structured resume extraction.
2. Integrate a real AI provider.
3. Persist resume-analysis output.
4. Replace hardcoded resume screen data.
5. Calculate skill gaps against target roles.
6. Implement recommendation APIs.
7. Add asynchronous processing.

### Phase 4 - Aptitude and Roadmaps

1. Add aptitude test/question/attempt entities.
2. Implement aptitude submission and scoring.
3. Build aptitude-taking UI.
4. Build skill-gap UI.
5. Implement roadmap generation and progress.
6. Add staff aptitude reports.

### Phase 5 - Mock Interviews

1. Add interview session/message/evaluation entities.
2. Implement start/answer/finish APIs.
3. Integrate AI interview questioning.
4. Implement technical/HR rubric feedback.
5. Add transcript and score history.
6. Add staff interview views.

### Phase 6 - Production Hardening

1. Build placement-readiness analytics.
2. Add company-specific preparation plans.
3. Expand cross-module staff reports.
4. Implement password recovery/account management.
5. Add notifications and audit trails.
6. Perform security, load, and browser testing.

## Final Answers

### 1. What percentage is implemented?

Approximately **32% fully verified implemented**.

### 2. Which features are fully functional?

- Student and staff authentication foundations
- Student profile read/update
- Resume upload, extraction, latest retrieval, and owner download
- Learning-resource catalog
- Staff learning-resource create/update/delete
- LeetCode profile submission and synchronization
- LeetCode snapshot history and charts
- Staff LeetCode monitoring
- Coding assignment creation, assignment, submission, and review
- Staff student assignment, overview, reports, and CSV export
- Company catalog and target-company fields

### 3. Which features are static demonstrations?

- Resume AI-analysis content
- Fixed resume projects, skills, and suggestions
- Landing-page roadmap/mock-interview promises
- Design-system charts
- Some dashboard roadmap and analytics cards

### 4. Which backend APIs are missing?

- Aptitude, skill-gap, roadmap, and resume-analysis APIs
- Mock interview and interview-feedback APIs
- Password reset/change
- AI-provider configuration
- PDF learning-material upload/download
- Persistent bookmark/topic progress
- Placement-readiness aggregation

### 5. Which database relationships are missing?

- Refresh and password reset
- Skills and skill gaps
- Roadmaps
- Aptitude tests and attempts
- Interview sessions and evaluations
- Material files and bookmarks
- Student readiness/activity
- HR/communication evaluations

### 6. What should be implemented next?

1. Security fixes
2. Refresh-session model
3. Explicit role restrictions
4. OpenAPI reconciliation
5. Persistent bookmarks/topic progress
6. Real resume AI analysis
7. Skill-gap and roadmap foundation

### 7. Can the current architecture support the complete project?

Yes. The modular Spring Boot backend, PostgreSQL migrations, React role-based routing, and existing integration patterns provide a suitable foundation. The project should be extended rather than rebuilt.

### 8. Safest implementation order

1. Security and authorization
2. Persistence and API-contract stabilization
3. Resume AI, skill gaps, and roadmaps
4. Aptitude platform
5. Mock interviews
6. Placement analytics and production hardening
