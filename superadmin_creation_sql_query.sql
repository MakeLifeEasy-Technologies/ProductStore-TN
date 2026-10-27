-- MakeLifeEasy Product Store: initial superadmin setup
--
-- Use the Cloudflare D1 SQL Console only after selecting the intended database.
-- First create an owner account through the application and verify that email.
-- Replace YOUR_UNIQUE_USERNAME below with that exact username.
-- Regular administrator accounts are created from the signed-in superadmin
-- profile's Create administrator form, which sends a verification invitation
-- and writes the admin-role audit record. Do not create regular admins by SQL.

-- SAFE FULL-RESET PROCEDURE (not a destructive SQL statement):
-- D1 is SQLite and does not support TRUNCATE. Do not run DELETE FROM users or
-- delete d1_migrations: that removes the owner, operational records, and
-- migration history while leaving the schema in an inconsistent state.
-- For a clean launch database, create a NEW D1 database in Cloudflare, keep
-- the current database as the rollback copy, update the production DB binding
-- in wrangler.toml, and apply the repository migrations using Wrangler:
--   npx wrangler d1 migrations apply NEW_DATABASE_NAME --remote --env production
-- Deploy the Pages project with the new binding, create and verify the owner
-- account in the app, then run the verification and grant statements below
-- against that new database. This leaves current production data untouched
-- until the new database is ready. R2 media is separate and is not removed by
-- changing the D1 binding.
--
-- Do not run a full wipe against the live database without a verified backup
-- and an explicit recovery plan. This file intentionally contains no live-wipe
-- statement.

-- 1. Confirm the owner account exists, is active, and has verified email.
SELECT id, username, account_type, status, email_verified_at
FROM users
WHERE username = 'YOUR_UNIQUE_USERNAME' COLLATE NOCASE;

-- 2. Grant the single initial superadmin role.
-- This inserts nothing if a superadmin already exists or the account is not
-- verified and active. D1 also enforces one active superadmin.
INSERT INTO user_roles (id, user_id, role_code, granted_by_user_id)
SELECT lower(hex(randomblob(16))), u.id, 'superadmin', NULL
FROM users AS u
WHERE u.username = 'YOUR_UNIQUE_USERNAME' COLLATE NOCASE
  AND u.status = 'active'
  AND u.email_verified_at IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM user_roles AS r
    WHERE r.role_code = 'superadmin' AND r.revoked_at IS NULL
  );

-- Keep role-specific shopper scoring clear for the new superadmin.
UPDATE users
SET innovate_score = 0
WHERE username = 'YOUR_UNIQUE_USERNAME' COLLATE NOCASE
  AND EXISTS (
    SELECT 1 FROM user_roles AS r
    WHERE r.user_id = users.id AND r.role_code = 'superadmin' AND r.revoked_at IS NULL
  );

-- 3. Verify the assignment, then sign out and back in to refresh the role.
SELECT u.username, r.role_code, r.revoked_at
FROM users AS u
JOIN user_roles AS r ON r.user_id = u.id
WHERE u.username = 'YOUR_UNIQUE_USERNAME' COLLATE NOCASE
  AND r.role_code = 'superadmin'
  AND r.revoked_at IS NULL;

-- Optional: list active administrators and superadmins (read-only).
-- email_encrypted is ciphertext; this SQL query cannot decrypt it.
SELECT u.username, u.display_name,
       u.email_verified_at,
       CASE WHEN u.account_type = 'admin' THEN 'admin' ELSE r.role_code END AS role
FROM users AS u
LEFT JOIN user_roles AS r
  ON r.user_id = u.id AND r.revoked_at IS NULL
WHERE u.status = 'active'
  AND (u.account_type = 'admin' OR r.role_code IN ('admin', 'superadmin'))
ORDER BY role, u.display_name COLLATE NOCASE;
