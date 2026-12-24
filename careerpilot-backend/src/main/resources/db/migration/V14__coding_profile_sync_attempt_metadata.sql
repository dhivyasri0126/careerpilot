ALTER TABLE student_coding_profiles
    ADD COLUMN IF NOT EXISTS last_sync_attempt_at TIMESTAMPTZ;

ALTER TABLE coding_profile_snapshots
    ALTER COLUMN easy_solved DROP NOT NULL,
    ALTER COLUMN medium_solved DROP NOT NULL,
    ALTER COLUMN hard_solved DROP NOT NULL,
    ALTER COLUMN total_solved DROP NOT NULL;
