ALTER TABLE company_role_skill_requirements
    ADD COLUMN source_type VARCHAR(30) NOT NULL DEFAULT 'UNSPECIFIED',
    ADD COLUMN source_reference TEXT,
    ADD COLUMN review_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    ADD COLUMN reviewed_by_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    ADD COLUMN reviewed_by_name VARCHAR(255),
    ADD COLUMN reviewed_at TIMESTAMPTZ;

ALTER TABLE company_role_skill_requirements
    ADD CONSTRAINT ck_company_skill_source_type
        CHECK (source_type IN ('OFFICIAL', 'ADMIN_MAINTAINED', 'EXTERNAL', 'AI_INFERRED', 'UNSPECIFIED')),
    ADD CONSTRAINT ck_company_skill_review_status
        CHECK (review_status IN ('PENDING', 'APPROVED', 'REJECTED')),
    ADD CONSTRAINT ck_company_skill_approval_audit
        CHECK (
            review_status <> 'APPROVED'
            OR (
                source_type <> 'UNSPECIFIED'
                AND source_reference IS NOT NULL
                AND TRIM(source_reference) <> ''
                AND reviewed_by_name IS NOT NULL
                AND reviewed_at IS NOT NULL
            )
        );

CREATE INDEX idx_company_skill_requirements_review
    ON company_role_skill_requirements(company_role_id, review_status);

CREATE TABLE skill_gap_analyses (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    resume_id BIGINT REFERENCES resumes(id) ON DELETE SET NULL,
    company_role_id BIGINT REFERENCES company_roles(id) ON DELETE SET NULL,
    company_name VARCHAR(255) NOT NULL,
    role_name VARCHAR(255) NOT NULL,
    resume_filename VARCHAR(255) NOT NULL,
    analysis_method VARCHAR(30) NOT NULL DEFAULT 'RULE_BASED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_skill_gap_analysis_method CHECK (analysis_method = 'RULE_BASED')
);

CREATE INDEX idx_skill_gap_analyses_student_created
    ON skill_gap_analyses(student_id, created_at DESC);

CREATE TABLE skill_gap_items (
    id BIGSERIAL PRIMARY KEY,
    analysis_id BIGINT NOT NULL REFERENCES skill_gap_analyses(id) ON DELETE CASCADE,
    requirement_id BIGINT REFERENCES company_role_skill_requirements(id) ON DELETE SET NULL,
    skill_name VARCHAR(100) NOT NULL,
    requirement_type VARCHAR(50) NOT NULL,
    importance INTEGER NOT NULL,
    source_type VARCHAR(30) NOT NULL,
    source VARCHAR(100),
    source_reference TEXT,
    review_status VARCHAR(20) NOT NULL,
    reviewed_by_name VARCHAR(255),
    reviewed_at TIMESTAMPTZ,
    classification VARCHAR(30) NOT NULL,
    explanation TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_skill_gap_item_source_type
        CHECK (source_type IN ('OFFICIAL', 'ADMIN_MAINTAINED', 'EXTERNAL', 'AI_INFERRED')),
    CONSTRAINT ck_skill_gap_item_review_status
        CHECK (review_status = 'APPROVED' AND reviewed_by_name IS NOT NULL AND reviewed_at IS NOT NULL),
    CONSTRAINT ck_skill_gap_item_classification
        CHECK (classification IN ('INFERRED', 'REQUIRES_VERIFICATION'))
);

CREATE INDEX idx_skill_gap_items_analysis ON skill_gap_items(analysis_id);
