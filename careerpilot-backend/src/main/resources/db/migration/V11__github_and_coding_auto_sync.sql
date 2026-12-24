-- CareerPilot Flyway Migration V11: GitHub Integration & Automatic Coding Profile Sync
-- Extends multi-platform coding profiles to support GitHub (official REST API) and sync health tracking.

ALTER TABLE student_coding_profiles
    DROP CONSTRAINT IF EXISTS ck_coding_profile_platform;
ALTER TABLE student_coding_profiles
    ADD CONSTRAINT ck_coding_profile_platform
    CHECK (platform IN ('LEETCODE', 'GEEKSFORGEEKS', 'HACKERRANK', 'GITHUB'));

ALTER TABLE coding_profile_snapshots
    DROP CONSTRAINT IF EXISTS ck_coding_snapshot_platform;
ALTER TABLE coding_profile_snapshots
    ADD CONSTRAINT ck_coding_snapshot_platform
    CHECK (platform IN ('LEETCODE', 'GEEKSFORGEEKS', 'HACKERRANK', 'GITHUB'));

ALTER TABLE student_coding_profiles
    ADD COLUMN IF NOT EXISTS last_sync_status VARCHAR(30) NOT NULL DEFAULT 'NEVER',
    ADD COLUMN IF NOT EXISTS last_sync_error TEXT,
    ADD COLUMN IF NOT EXISTS repos_count INTEGER,
    ADD COLUMN IF NOT EXISTS followers_count INTEGER,
    ADD COLUMN IF NOT EXISTS total_stars INTEGER,
    ADD COLUMN IF NOT EXISTS top_languages TEXT;

ALTER TABLE coding_profile_snapshots
    ADD COLUMN IF NOT EXISTS extra_metadata_json TEXT;
