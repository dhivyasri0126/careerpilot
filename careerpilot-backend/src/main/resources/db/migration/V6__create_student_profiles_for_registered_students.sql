INSERT INTO students (user_id)
SELECT u.id
FROM users u
JOIN roles r ON r.id = u.role_id
WHERE r.name = 'STUDENT'
  AND NOT EXISTS (
      SELECT 1
      FROM students s
      WHERE s.user_id = u.id
  );
