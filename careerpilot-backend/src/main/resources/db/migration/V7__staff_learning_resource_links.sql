-- Allow staff to publish links while preserving creator ownership.
ALTER TABLE learning_resources
    ADD COLUMN created_by_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    ADD COLUMN updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX idx_learning_resources_creator ON learning_resources(created_by_user_id);

INSERT INTO permissions (name, description)
VALUES ('LEARNING.RESOURCES.MANAGE', 'Publish and manage learning resource links')
ON CONFLICT (name) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name IN ('STAFF', 'SUPER_ADMIN')
  AND p.name = 'LEARNING.RESOURCES.MANAGE'
ON CONFLICT (role_id, permission_id) DO NOTHING;
