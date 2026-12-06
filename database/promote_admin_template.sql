-- 1) Register an account in the app first.
-- 2) Replace the email below with that account's email, then run this query once.
-- This template intentionally does not promote any account automatically.
UPDATE users
SET role_id = (SELECT role_id FROM roles WHERE role_name = 'admin')
WHERE email = 'CHANGE-TO-YOUR-ADMIN-EMAIL@example.com';
