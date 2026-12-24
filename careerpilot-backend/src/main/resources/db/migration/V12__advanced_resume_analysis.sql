-- CareerPilot Flyway Migration V12: Advanced Resume Analysis & Evaluation History
-- Extends resume_analyses with structured rule-based scoring, ATS estimate, JD matching, and feedback columns.

ALTER TABLE resume_analyses
    ADD COLUMN IF NOT EXISTS ats_score NUMERIC(5, 2),
    ADD COLUMN IF NOT EXISTS section_scores_json TEXT,
    ADD COLUMN IF NOT EXISTS education_feedback TEXT,
    ADD COLUMN IF NOT EXISTS experience_feedback TEXT,
    ADD COLUMN IF NOT EXISTS projects_feedback TEXT,
    ADD COLUMN IF NOT EXISTS certifications_feedback TEXT,
    ADD COLUMN IF NOT EXISTS formatting_feedback TEXT,
    ADD COLUMN IF NOT EXISTS grammar_suggestions_json TEXT,
    ADD COLUMN IF NOT EXISTS ats_feedback TEXT,
    ADD COLUMN IF NOT EXISTS job_description TEXT,
    ADD COLUMN IF NOT EXISTS jd_match_score NUMERIC(5, 2),
    ADD COLUMN IF NOT EXISTS jd_matched_keywords TEXT,
    ADD COLUMN IF NOT EXISTS jd_missing_keywords TEXT,
    ADD COLUMN IF NOT EXISTS recommendations_json TEXT,
    ADD COLUMN IF NOT EXISTS word_count INTEGER,
    ADD COLUMN IF NOT EXISTS analysis_provider VARCHAR(60) NOT NULL DEFAULT 'RULE_BASED',
    ADD COLUMN IF NOT EXISTS disclaimer TEXT;

ALTER TABLE resumes
    ADD COLUMN IF NOT EXISTS version_number INTEGER NOT NULL DEFAULT 1;
