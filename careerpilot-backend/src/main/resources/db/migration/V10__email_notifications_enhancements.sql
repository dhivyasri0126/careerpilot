-- CareerPilot Flyway Migration V10: Email Notification Reliability & Rich Templates
-- Adds retry tracking, duplicate prevention, honest delivery notes, and missing interview templates.

ALTER TABLE notification_logs
    ADD COLUMN IF NOT EXISTS attempt_count INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS max_attempts INTEGER NOT NULL DEFAULT 3,
    ADD COLUMN IF NOT EXISTS next_retry_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS dedupe_key VARCHAR(200),
    ADD COLUMN IF NOT EXISTS delivery_note TEXT;

ALTER TABLE notification_logs DROP CONSTRAINT IF EXISTS ck_notification_status;
ALTER TABLE notification_logs
    ADD CONSTRAINT ck_notification_status
    CHECK (status IN ('QUEUED', 'PENDING_RETRY', 'SENT', 'FAILED', 'SKIPPED'));

CREATE UNIQUE INDEX IF NOT EXISTS uq_notification_logs_dedupe
    ON notification_logs(dedupe_key)
    WHERE dedupe_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_notification_logs_retry
    ON notification_logs(status, next_retry_at)
    WHERE status IN ('QUEUED', 'PENDING_RETRY');

-- Upgrade ASSESSMENT_SCHEDULED template to include full mock interview details & join link
UPDATE email_templates
SET
    subject_template = 'Scheduled {{assessmentType}} ({{roundType}}): {{title}}',
    body_template = 'Hello {{studentName}},

A new {{assessmentType}} ({{roundType}} round) has been scheduled for you on CareerPilot.

Title: {{title}}
Type: {{assessmentType}} — {{roundType}} Round
Date: {{interviewDate}}
Start Time: {{startTime}} ({{timezone}})
Duration: {{durationMinutes}} minutes
Scheduled Window: {{scheduledStart}} to {{scheduledEnd}}
Proctoring Enabled: {{proctoringEnabled}}

Instructions:
{{instructions}}

Join Link: {{joinUrl}}

Please review the instructions and consent disclosures before starting.

Best regards,
CareerPilot Placement Team',
    updated_at = CURRENT_TIMESTAMP
WHERE code = 'ASSESSMENT_SCHEDULED';

-- Seed missing templates for mock interview reschedule & feedback publication
INSERT INTO email_templates (code, name, subject_template, body_template, description, enabled) VALUES
(
    'MOCK_INTERVIEW_RESCHEDULED',
    'Mock Interview / Assessment Rescheduled',
    'Rescheduled: {{title}} — New Time {{interviewDate}} {{startTime}}',
    'Hello {{studentName}},

Your scheduled {{assessmentType}} ({{roundType}} round) "{{title}}" has been rescheduled.

Previous Window: {{oldScheduledStart}} to {{oldScheduledEnd}}
New Date: {{interviewDate}}
New Start Time: {{startTime}} ({{timezone}})
Duration: {{durationMinutes}} minutes

Instructions:
{{instructions}}

Join Link: {{joinUrl}}

Please plan accordingly and contact your coordinator if you have a conflict.

Best regards,
CareerPilot Placement Team',
    'Sent to assigned students when a mock interview or assessment schedule is changed.',
    TRUE
),
(
    'INTERVIEW_FEEDBACK_PUBLISHED',
    'Mock Interview Feedback Published',
    'Interview Feedback Published: {{title}}',
    'Hello {{studentName}},

Your evaluation and feedback for the mock interview "{{title}}" ({{roundType}} round) have been published.

Overall Score: {{totalScore}} / {{totalMarks}}
Feedback Summary:
{{feedback}}

Review your full performance breakdown here: {{joinUrl}}

Best regards,
CareerPilot Placement Team',
    'Sent to students when staff publishes feedback for a mock interview.',
    TRUE
)
ON CONFLICT (code) DO NOTHING;
