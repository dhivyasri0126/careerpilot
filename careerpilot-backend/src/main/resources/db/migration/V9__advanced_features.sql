-- CareerPilot Flyway Migration V9: Advanced Placement Preparation Features
-- Additive migration preserving all V1-V8 tables, data, and contracts.

-- ============================================================
-- 1. AUTOMATED EMAIL NOTIFICATIONS & TEMPLATES
-- ============================================================
CREATE TABLE email_templates (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(80) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    subject_template VARCHAR(300) NOT NULL,
    body_template TEXT NOT NULL,
    description TEXT,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    updated_by_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notification_logs (
    id BIGSERIAL PRIMARY KEY,
    recipient_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    recipient_email VARCHAR(255) NOT NULL,
    template_code VARCHAR(80) NOT NULL,
    subject VARCHAR(300) NOT NULL,
    body TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'QUEUED', -- QUEUED, SENT, FAILED, SKIPPED
    error_message TEXT,
    entity_type VARCHAR(60),
    entity_id BIGINT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    sent_at TIMESTAMPTZ,
    CONSTRAINT ck_notification_status CHECK (status IN ('QUEUED', 'SENT', 'FAILED', 'SKIPPED'))
);

CREATE INDEX idx_notification_logs_recipient ON notification_logs(recipient_user_id, created_at DESC);
CREATE INDEX idx_notification_logs_template ON notification_logs(template_code, created_at DESC);
CREATE INDEX idx_notification_logs_entity ON notification_logs(entity_type, entity_id);

-- Seed default email templates
INSERT INTO email_templates (code, name, subject_template, body_template, description, enabled) VALUES
(
    'TASK_ASSIGNED',
    'New Task Assigned',
    'New Assignment: {{title}} ({{platform}})',
    'Hello {{studentName}},\n\nA new {{difficulty}} task has been assigned to you by {{staffName}}.\n\nTitle: {{title}}\nPlatform: {{platform}}\nTopic: {{topic}}\nDue Date: {{dueDate}}\nExpected Outcomes: {{expectedOutcomes}}\n\nPlease log in to CareerPilot to view full details and submit your solution.\n\nBest regards,\nCareerPilot Placement Team',
    'Sent to students when staff assigns a new coding or custom task.',
    TRUE
),
(
    'TASK_DEADLINE_CHANGED',
    'Assignment Deadline Updated',
    'Deadline Updated: {{title}}',
    'Hello {{studentName}},\n\nThe deadline for your assignment "{{title}}" has been updated.\n\nPrevious Due Date: {{oldDueDate}}\nNew Due Date: {{dueDate}}\n\nPlease plan your preparation accordingly and submit before the new deadline.\n\nBest regards,\nCareerPilot Placement Team',
    'Sent to assigned students when a task deadline is modified.',
    TRUE
),
(
    'TASK_DEADLINE_APPROACHING',
    'Assignment Deadline Approaching',
    'Reminder: "{{title}}" is due soon',
    'Hello {{studentName}},\n\nThis is a reminder that your assignment "{{title}}" is due on {{dueDate}}.\n\nTopic: {{topic}}\nDifficulty: {{difficulty}}\n\nPlease log in to CareerPilot to complete and submit your work before the deadline.\n\nBest regards,\nCareerPilot Placement Team',
    'Automated reminder sent before an assignment deadline.',
    TRUE
),
(
    'ASSESSMENT_SCHEDULED',
    'Mock Interview / Assessment Scheduled',
    'Scheduled {{roundType}} Assessment: {{title}}',
    'Hello {{studentName}},\n\nYou have been assigned a new {{assessmentType}} ({{roundType}} round).\n\nTitle: {{title}}\nDuration: {{durationMinutes}} minutes\nScheduled Window: {{scheduledStart}} to {{scheduledEnd}}\nProctoring Enabled: {{proctoringEnabled}}\n\nPlease review the instructions and consent disclosures inside CareerPilot before starting.\n\nBest regards,\nCareerPilot Placement Team',
    'Sent when staff schedules and assigns a mock interview or assessment.',
    TRUE
),
(
    'ASSESSMENT_RESULTS_PUBLISHED',
    'Assessment Results & Feedback Published',
    'Results Published: {{title}}',
    'Hello {{studentName}},\n\nYour results and feedback for "{{title}}" ({{roundType}} round) have been published.\n\nScore: {{totalScore}} / {{totalMarks}}\nFeedback: {{feedback}}\n\nLog in to CareerPilot to review detailed question-by-question feedback.\n\nBest regards,\nCareerPilot Placement Team',
    'Sent when staff evaluates and publishes assessment or mock interview results.',
    TRUE
),
(
    'MATERIAL_ASSIGNED',
    'New Learning Material Assigned',
    'New Study Material: {{title}}',
    'Hello {{studentName}},\n\n{{staffName}} has assigned a new learning resource to help your placement preparation.\n\nTitle: {{title}}\nType: {{resourceType}}\nSubject / Topic: {{topic}}\nDifficulty: {{difficulty}}\nNotes: {{notes}}\n\nLog in to CareerPilot to access the material and track your progress.\n\nBest regards,\nCareerPilot Placement Team',
    'Sent when staff assigns learning materials to students or batches.',
    TRUE
)
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2. MULTI-PLATFORM CODING PROFILE MANAGEMENT
-- ============================================================
CREATE TABLE student_coding_profiles (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    platform VARCHAR(40) NOT NULL, -- LEETCODE, GEEKSFORGEEKS, HACKERRANK
    profile_url VARCHAR(500) NOT NULL,
    username VARCHAR(120),
    status VARCHAR(40) NOT NULL DEFAULT 'SUBMITTED', -- SUBMITTED, VERIFIED, NEEDS_CORRECTION
    staff_feedback TEXT,
    verified_by_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    verified_at TIMESTAMPTZ,
    last_synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_student_coding_platform UNIQUE(student_id, platform),
    CONSTRAINT ck_coding_profile_platform CHECK (platform IN ('LEETCODE', 'GEEKSFORGEEKS', 'HACKERRANK')),
    CONSTRAINT ck_coding_profile_status CHECK (status IN ('SUBMITTED', 'VERIFIED', 'NEEDS_CORRECTION'))
);

CREATE INDEX idx_student_coding_profiles_student ON student_coding_profiles(student_id);
CREATE INDEX idx_student_coding_profiles_platform ON student_coding_profiles(platform, status);

CREATE TABLE coding_profile_snapshots (
    id BIGSERIAL PRIMARY KEY,
    coding_profile_id BIGINT NOT NULL REFERENCES student_coding_profiles(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    platform VARCHAR(40) NOT NULL,
    easy_solved INTEGER NOT NULL DEFAULT 0,
    medium_solved INTEGER NOT NULL DEFAULT 0,
    hard_solved INTEGER NOT NULL DEFAULT 0,
    total_solved INTEGER NOT NULL DEFAULT 0,
    contest_rating NUMERIC(8, 2),
    global_rank INTEGER,
    score INTEGER,
    badges_count INTEGER,
    active_days INTEGER,
    activity_summary TEXT,
    source VARCHAR(40) NOT NULL DEFAULT 'MANUAL', -- OFFICIAL_API, AUTHORIZED_SYNC, MANUAL, STUDENT_REPORTED
    recorded_by_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    notes TEXT,
    snapshot_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_coding_snapshot_platform CHECK (platform IN ('LEETCODE', 'GEEKSFORGEEKS', 'HACKERRANK')),
    CONSTRAINT ck_coding_snapshot_source CHECK (source IN ('OFFICIAL_API', 'AUTHORIZED_SYNC', 'MANUAL', 'STUDENT_REPORTED'))
);

CREATE INDEX idx_coding_snapshots_student_platform ON coding_profile_snapshots(student_id, platform, snapshot_date DESC);

-- ============================================================
-- 3. ENHANCED STAFF TASK ASSIGNMENTS (MULTI-PLATFORM + CUSTOM)
-- ============================================================
ALTER TABLE coding_assignments
    ADD COLUMN platform VARCHAR(40) NOT NULL DEFAULT 'LEETCODE',
    ADD COLUMN assignment_type VARCHAR(40) NOT NULL DEFAULT 'CODING_PROBLEM',
    ADD COLUMN expected_outcomes TEXT;

ALTER TABLE coding_assignments
    ALTER COLUMN problem_url DROP NOT NULL;

ALTER TABLE coding_assignments
    ADD CONSTRAINT ck_assignment_platform CHECK (platform IN ('LEETCODE', 'GEEKSFORGEEKS', 'HACKERRANK', 'CUSTOM')),
    ADD CONSTRAINT ck_assignment_type CHECK (assignment_type IN ('CODING_PROBLEM', 'CUSTOM'));

ALTER TABLE assignment_submissions
    ADD COLUMN solution_text TEXT;

ALTER TABLE assignment_submissions
    ALTER COLUMN submission_url DROP NOT NULL;

-- ============================================================
-- 4. MOCK INTERVIEWS & PROCTORED ASSESSMENTS
-- ============================================================
CREATE TABLE assessments (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    assessment_type VARCHAR(40) NOT NULL, -- ASSESSMENT, MOCK_INTERVIEW
    round_type VARCHAR(40) NOT NULL, -- TECHNICAL, APTITUDE, CODING, HR
    instructions TEXT,
    evaluation_criteria TEXT,
    duration_minutes INTEGER NOT NULL DEFAULT 30,
    passing_score NUMERIC(7, 2),
    total_marks NUMERIC(7, 2) NOT NULL DEFAULT 0,
    scheduled_start TIMESTAMPTZ,
    scheduled_end TIMESTAMPTZ,
    proctoring_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    screen_share_required BOOLEAN NOT NULL DEFAULT FALSE,
    tab_switch_limit INTEGER NOT NULL DEFAULT 3,
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT', -- DRAFT, SCHEDULED, LIVE, COMPLETED, ARCHIVED
    results_published BOOLEAN NOT NULL DEFAULT FALSE,
    results_published_at TIMESTAMPTZ,
    created_by_user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_assessment_type CHECK (assessment_type IN ('ASSESSMENT', 'MOCK_INTERVIEW')),
    CONSTRAINT ck_assessment_round CHECK (round_type IN ('TECHNICAL', 'APTITUDE', 'CODING', 'HR')),
    CONSTRAINT ck_assessment_status CHECK (status IN ('DRAFT', 'SCHEDULED', 'LIVE', 'COMPLETED', 'ARCHIVED'))
);

CREATE INDEX idx_assessments_creator ON assessments(created_by_user_id);
CREATE INDEX idx_assessments_status ON assessments(status, round_type);

CREATE TABLE assessment_questions (
    id BIGSERIAL PRIMARY KEY,
    assessment_id BIGINT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
    sequence_no INTEGER NOT NULL DEFAULT 1,
    question_type VARCHAR(30) NOT NULL, -- MCQ, CODING, SHORT_ANSWER, BEHAVIORAL
    question_text TEXT NOT NULL,
    topic VARCHAR(120),
    marks NUMERIC(6, 2) NOT NULL DEFAULT 1,
    options_json TEXT,
    correct_answer TEXT,
    test_cases_json TEXT,
    evaluation_rubric TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_question_type CHECK (question_type IN ('MCQ', 'CODING', 'SHORT_ANSWER', 'BEHAVIORAL'))
);

CREATE INDEX idx_assessment_questions_assessment ON assessment_questions(assessment_id, sequence_no);

CREATE TABLE assessment_assignments (
    id BIGSERIAL PRIMARY KEY,
    assessment_id BIGINT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_assessment_student UNIQUE(assessment_id, student_id)
);

CREATE INDEX idx_assessment_assignments_student ON assessment_assignments(student_id);

CREATE TABLE assessment_attempts (
    id BIGSERIAL PRIMARY KEY,
    assessment_id BIGINT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL DEFAULT 'NOT_STARTED', -- NOT_STARTED, IN_PROGRESS, SUBMITTED, AUTO_SUBMITTED, EVALUATED
    proctoring_consent_given BOOLEAN NOT NULL DEFAULT FALSE,
    proctoring_consent_at TIMESTAMPTZ,
    screen_share_consented BOOLEAN NOT NULL DEFAULT FALSE,
    screen_share_active BOOLEAN NOT NULL DEFAULT FALSE,
    started_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    submitted_at TIMESTAMPTZ,
    tab_switch_count INTEGER NOT NULL DEFAULT 0,
    suspicious_events_count INTEGER NOT NULL DEFAULT 0,
    auto_score NUMERIC(7, 2) DEFAULT 0,
    staff_score NUMERIC(7, 2) DEFAULT 0,
    total_score NUMERIC(7, 2) DEFAULT 0,
    overall_feedback TEXT,
    evaluated_by_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    evaluated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_attempt_assessment_student UNIQUE(assessment_id, student_id),
    CONSTRAINT ck_attempt_status CHECK (status IN ('NOT_STARTED', 'IN_PROGRESS', 'SUBMITTED', 'AUTO_SUBMITTED', 'EVALUATED'))
);

CREATE INDEX idx_assessment_attempts_student ON assessment_attempts(student_id);
CREATE INDEX idx_assessment_attempts_assessment ON assessment_attempts(assessment_id, status);

CREATE TABLE assessment_answers (
    id BIGSERIAL PRIMARY KEY,
    attempt_id BIGINT NOT NULL REFERENCES assessment_attempts(id) ON DELETE CASCADE,
    question_id BIGINT NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
    answer_text TEXT,
    selected_option VARCHAR(500),
    code_language VARCHAR(40),
    code_submission TEXT,
    score NUMERIC(6, 2),
    max_marks NUMERIC(6, 2) NOT NULL DEFAULT 0,
    staff_feedback TEXT,
    auto_graded BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_attempt_question UNIQUE(attempt_id, question_id)
);

CREATE TABLE proctoring_events (
    id BIGSERIAL PRIMARY KEY,
    attempt_id BIGINT NOT NULL REFERENCES assessment_attempts(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'INFO', -- INFO, WARNING, ALERT
    details TEXT,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_proctoring_severity CHECK (severity IN ('INFO', 'WARNING', 'ALERT'))
);

CREATE INDEX idx_proctoring_events_attempt ON proctoring_events(attempt_id, occurred_at DESC);

-- ============================================================
-- 5. LEARNING MATERIAL MANAGEMENT EXTENSIONS
-- ============================================================
ALTER TABLE learning_resources
    ADD COLUMN subject VARCHAR(120),
    ADD COLUMN difficulty VARCHAR(30) NOT NULL DEFAULT 'BEGINNER',
    ADD COLUMN skill_tag VARCHAR(120),
    ADD COLUMN stored_file_key VARCHAR(500),
    ADD COLUMN original_filename VARCHAR(255),
    ADD COLUMN content_type VARCHAR(120),
    ADD COLUMN file_size_bytes BIGINT;

ALTER TABLE learning_resources
    ADD CONSTRAINT ck_learning_resource_difficulty
        CHECK (difficulty IN ('BEGINNER', 'INTERMEDIATE', 'ADVANCED'));

CREATE TABLE material_assignments (
    id BIGSERIAL PRIMARY KEY,
    resource_id BIGINT NOT NULL REFERENCES learning_resources(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    assigned_by_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    due_date TIMESTAMPTZ,
    notes TEXT,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_material_assignment UNIQUE(resource_id, student_id)
);

CREATE INDEX idx_material_assignments_student ON material_assignments(student_id);
CREATE INDEX idx_material_assignments_resource ON material_assignments(resource_id);

CREATE TABLE student_material_progress (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    resource_id BIGINT NOT NULL REFERENCES learning_resources(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL DEFAULT 'NOT_STARTED', -- NOT_STARTED, IN_PROGRESS, COMPLETED
    access_count INTEGER NOT NULL DEFAULT 0,
    time_spent_seconds INTEGER NOT NULL DEFAULT 0,
    first_accessed_at TIMESTAMPTZ,
    last_accessed_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_student_material_progress UNIQUE(student_id, resource_id),
    CONSTRAINT ck_material_progress_status CHECK (status IN ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED'))
);

CREATE INDEX idx_student_material_progress_student ON student_material_progress(student_id);

-- ============================================================
-- 6. PERMISSIONS FOR NEW MODULES
-- ============================================================
INSERT INTO permissions (name, description) VALUES
('CODING_PROFILE.MANAGE', 'Link and manage multi-platform coding profiles'),
('ASSESSMENT.MANAGE', 'Create, schedule, monitor, and evaluate assessments and mock interviews'),
('ASSESSMENT.TAKE', 'Take assigned mock interviews and assessments with consent'),
('NOTIFICATION.MANAGE', 'View notification history and configure email templates'),
('MATERIAL.ASSIGN', 'Upload learning materials, assign to students, and monitor access'),
('ANALYTICS.ADVANCED.READ', 'Access comprehensive skill gap comparisons and PDF/Excel exports')
ON CONFLICT (name) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'STUDENT'
  AND p.name IN ('CODING_PROFILE.MANAGE', 'ASSESSMENT.TAKE')
ON CONFLICT (role_id, permission_id) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'STAFF'
  AND p.name IN ('ASSESSMENT.MANAGE', 'NOTIFICATION.MANAGE', 'MATERIAL.ASSIGN', 'ANALYTICS.ADVANCED.READ')
ON CONFLICT (role_id, permission_id) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'SUPER_ADMIN'
ON CONFLICT (role_id, permission_id) DO NOTHING;
