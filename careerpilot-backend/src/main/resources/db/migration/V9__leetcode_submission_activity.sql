ALTER TABLE leetcode_progress_snapshots
    ADD COLUMN total_submissions INTEGER;

CREATE TABLE leetcode_activity_submissions (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    external_submission_id VARCHAR(64) NOT NULL,
    title VARCHAR(255) NOT NULL,
    title_slug VARCHAR(255) NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    status VARCHAR(64) NOT NULL,
    language VARCHAR(50),
    submitted_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_leetcode_activity_student_submission
        UNIQUE (student_id, external_submission_id)
);

CREATE INDEX idx_leetcode_activity_student_time
    ON leetcode_activity_submissions(student_id, submitted_at DESC);
