-- CareerPilot Flyway Migration V13: Structured Coding Questions, Normalized Test Cases,
-- Sandboxed Code Execution History & Live Mock Interview Evaluation/Signaling

-- 1. Extend assessment_questions with structured coding fields
ALTER TABLE assessment_questions
    ADD COLUMN IF NOT EXISTS title VARCHAR(255),
    ADD COLUMN IF NOT EXISTS input_format TEXT,
    ADD COLUMN IF NOT EXISTS output_format TEXT,
    ADD COLUMN IF NOT EXISTS constraints_text TEXT,
    ADD COLUMN IF NOT EXISTS time_limit_ms INTEGER NOT NULL DEFAULT 2000,
    ADD COLUMN IF NOT EXISTS memory_limit_mb INTEGER NOT NULL DEFAULT 256;

-- 2. Normalized sample & hidden test cases (hidden test cases are NEVER returned to students)
CREATE TABLE IF NOT EXISTS coding_question_test_cases (
    id BIGSERIAL PRIMARY KEY,
    question_id BIGINT NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
    sequence_no INTEGER NOT NULL DEFAULT 1,
    input_data TEXT NOT NULL,
    expected_output TEXT NOT NULL,
    is_sample BOOLEAN NOT NULL DEFAULT TRUE,
    explanation TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_coding_test_cases_question
    ON coding_question_test_cases(question_id, is_sample, sequence_no);

-- 3. Code execution submissions (Run sample tests / Submit hidden tests)
CREATE TABLE IF NOT EXISTS code_submissions (
    id BIGSERIAL PRIMARY KEY,
    assessment_id BIGINT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
    question_id BIGINT NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    language VARCHAR(20) NOT NULL, -- JAVA, PYTHON, CPP, C
    source_code TEXT NOT NULL,
    submission_mode VARCHAR(20) NOT NULL, -- RUN, SUBMIT
    status VARCHAR(40) NOT NULL, -- ACCEPTED, WRONG_ANSWER, COMPILATION_ERROR, RUNTIME_ERROR, TIME_LIMIT_EXCEEDED, EXECUTOR_UNAVAILABLE
    passed_count INTEGER NOT NULL DEFAULT 0,
    total_count INTEGER NOT NULL DEFAULT 0,
    execution_time_ms INTEGER,
    memory_kb INTEGER,
    score NUMERIC(6, 2) NOT NULL DEFAULT 0,
    stdout_preview TEXT,
    stderr_preview TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_code_sub_lang CHECK (language IN ('JAVA', 'PYTHON', 'CPP', 'C')),
    CONSTRAINT ck_code_sub_mode CHECK (submission_mode IN ('RUN', 'SUBMIT'))
);

CREATE INDEX IF NOT EXISTS idx_code_submissions_lookup
    ON code_submissions(assessment_id, question_id, student_id, created_at DESC);

-- 4. Mock interview rubric & private staff notes
ALTER TABLE assessment_attempts
    ADD COLUMN IF NOT EXISTS private_staff_notes TEXT,
    ADD COLUMN IF NOT EXISTS score_approach NUMERIC(5, 2),
    ADD COLUMN IF NOT EXISTS score_correctness NUMERIC(5, 2),
    ADD COLUMN IF NOT EXISTS score_efficiency NUMERIC(5, 2),
    ADD COLUMN IF NOT EXISTS score_communication NUMERIC(5, 2),
    ADD COLUMN IF NOT EXISTS time_complexity VARCHAR(100),
    ADD COLUMN IF NOT EXISTS space_complexity VARCHAR(100);

-- 5. WebRTC signaling & live interview room messages (role-scoped, authenticated)
CREATE TABLE IF NOT EXISTS interview_room_signals (
    id BIGSERIAL PRIMARY KEY,
    assessment_id BIGINT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
    attempt_id BIGINT NOT NULL REFERENCES assessment_attempts(id) ON DELETE CASCADE,
    sender_user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sender_role VARCHAR(30) NOT NULL,
    signal_type VARCHAR(40) NOT NULL, -- OFFER, ANSWER, ICE, CHAT, STATUS
    payload TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_interview_signals_attempt
    ON interview_room_signals(attempt_id, id ASC);
