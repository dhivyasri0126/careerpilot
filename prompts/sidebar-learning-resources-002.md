# Prompt 002 — Sidebar Navigation, Learning Resources & LeetCode Progress Tracking

## Status: IN PROGRESS

## Goal
Enhance the existing CareerPilot application with:
1. A full sidebar layout for Students (StudentLayout) covering 11 navigation items
2. Enhanced Staff sidebar (update existing StaffLayout) to add Learning Resources + Profile links
3. A Learning Resources page with DSA, Aptitude, and Verbal topic categories
4. Topic detail pages with curated external links, organized by topic
5. Learning progress tracking persisted in PostgreSQL (topic status: Not Started / In Progress / Completed)
6. LeetCode data policy: manual snapshots only (no scraping), existing V4 tables reused
7. Flyway migration V5 for: topic_categories, topics, learning_resources, student_topic_progress tables
8. Backend: entities, repos, services, controllers for learning domain
9. Frontend: StudentLayout, LearningResourcesPage, TopicDetailPage, StudentProgressPage

## Definition of Done
- All new routes mount without errors
- Frontend builds with 0 TypeScript errors
- Backend compiles and tests pass
- Role isolation: students cannot reach staff routes; staff cannot reach student-only routes
- Learning progress persisted in DB, not localStorage
- LeetCode integration: manual snapshots only, clearly labelled
- No existing features broken
