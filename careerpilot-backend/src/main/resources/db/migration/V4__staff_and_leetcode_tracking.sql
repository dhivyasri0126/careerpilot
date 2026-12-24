-- CareerPilot Flyway Migration V4: Staff Dashboard & LeetCode Tracking Schema

-- 1. Staff-Student Assignment Table
CREATE TABLE staff_students (
    id BIGSERIAL PRIMARY KEY,
    staff_user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_staff_student UNIQUE(staff_user_id, student_id)
);

CREATE INDEX idx_staff_students_staff ON staff_students(staff_user_id);
CREATE INDEX idx_staff_students_student ON staff_students(student_id);

-- 2. Student LeetCode Profile Table
CREATE TABLE student_leetcode_profiles (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL UNIQUE REFERENCES students(id) ON DELETE CASCADE,
    leetcode_url VARCHAR(500) NOT NULL,
    leetcode_username VARCHAR(100),
    status VARCHAR(50) NOT NULL DEFAULT 'SUBMITTED', -- NOT_SUBMITTED, SUBMITTED, VERIFIED, NEEDS_CORRECTION
    staff_feedback TEXT,
    verified_by_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_leetcode_profiles_student ON student_leetcode_profiles(student_id);
CREATE INDEX idx_leetcode_profiles_status ON student_leetcode_profiles(status);

-- 3. LeetCode Progress Snapshots Table
CREATE TABLE leetcode_progress_snapshots (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    easy_solved INTEGER NOT NULL DEFAULT 0,
    medium_solved INTEGER NOT NULL DEFAULT 0,
    hard_solved INTEGER NOT NULL DEFAULT 0,
    total_solved INTEGER NOT NULL DEFAULT 0,
    contest_rating NUMERIC(7, 2),
    target_problems INTEGER NOT NULL DEFAULT 0,
    source VARCHAR(50) NOT NULL DEFAULT 'MANUAL', -- MANUAL, AUTOMATED, STUDENT_SUBMITTED
    recorded_by_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    notes TEXT,
    snapshot_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_leetcode_snapshots_student ON leetcode_progress_snapshots(student_id, snapshot_date DESC);

-- 4. Coding Assignments Table
CREATE TABLE coding_assignments (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    problem_url VARCHAR(500) NOT NULL,
    difficulty VARCHAR(50) NOT NULL, -- EASY, MEDIUM, HARD
    topic VARCHAR(100) NOT NULL, -- Arrays, Strings, Trees, Graphs, DP, etc.
    target_batch VARCHAR(100),
    due_date TIMESTAMPTZ,
    required_problems_count INTEGER NOT NULL DEFAULT 1,
    notes TEXT,
    created_by_user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_coding_assignments_creator ON coding_assignments(created_by_user_id);
CREATE INDEX idx_coding_assignments_difficulty ON coding_assignments(difficulty);
CREATE INDEX idx_coding_assignments_topic ON coding_assignments(topic);

-- 5. Student Assignments Mapping Table
CREATE TABLE student_assignments (
    id BIGSERIAL PRIMARY KEY,
    assignment_id BIGINT NOT NULL REFERENCES coding_assignments(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL DEFAULT 'ASSIGNED', -- ASSIGNED, IN_PROGRESS, SUBMITTED, APPROVED, NEEDS_CORRECTION, OVERDUE
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_assignment_student UNIQUE(assignment_id, student_id)
);

CREATE INDEX idx_student_assignments_student ON student_assignments(student_id);
CREATE INDEX idx_student_assignments_assignment ON student_assignments(assignment_id);
CREATE INDEX idx_student_assignments_status ON student_assignments(status);

-- 6. Assignment Submissions Table
CREATE TABLE assignment_submissions (
    id BIGSERIAL PRIMARY KEY,
    student_assignment_id BIGINT NOT NULL REFERENCES student_assignments(id) ON DELETE CASCADE,
    submission_url VARCHAR(500) NOT NULL,
    notes_or_evidence TEXT,
    completed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    review_status VARCHAR(50) NOT NULL DEFAULT 'PENDING', -- PENDING, APPROVED, NEEDS_CORRECTION
    review_feedback TEXT,
    reviewed_by_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_submissions_student_assignment ON assignment_submissions(student_assignment_id);
CREATE INDEX idx_submissions_status ON assignment_submissions(review_status);

-- 7. Register New Permissions
INSERT INTO permissions (name, description) VALUES
('STAFF.DASHBOARD.READ', 'Access staff dashboard overview'),
('STAFF.STUDENTS.MANAGE', 'Manage and view assigned students and progress'),
('STAFF.ASSIGNMENTS.MANAGE', 'Create and assign coding tasks'),
('STAFF.SUBMISSIONS.REVIEW', 'Review and grade student coding submissions'),
('LEETCODE.PROFILE.MANAGE', 'Submit and update student LeetCode profile'),
('LEETCODE.PROGRESS.MANAGE', 'Record manual LeetCode progress snapshots')
ON CONFLICT (name) DO NOTHING;

-- Grant permissions to STAFF (role_id = 2)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'STAFF'
  AND p.name IN (
    'STUDENT.READ',
    'REPORT.READ',
    'STAFF.DASHBOARD.READ',
    'STAFF.STUDENTS.MANAGE',
    'STAFF.ASSIGNMENTS.MANAGE',
    'STAFF.SUBMISSIONS.REVIEW',
    'LEETCODE.PROGRESS.MANAGE'
  )
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Grant all permissions to SUPER_ADMIN (role_id = 3)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'SUPER_ADMIN'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Grant student permissions to STUDENT (role_id = 1)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'STUDENT'
  AND p.name IN (
    'LEETCODE.PROFILE.MANAGE'
  )
ON CONFLICT (role_id, permission_id) DO NOTHING;
