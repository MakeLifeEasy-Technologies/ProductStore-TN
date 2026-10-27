ALTER TABLE users ADD COLUMN profile_setup_completed_at TEXT;

UPDATE users
SET profile_setup_completed_at = COALESCE(email_verified_at, phone_verified_at, created_at)
WHERE email_verified_at IS NOT NULL OR phone_verified_at IS NOT NULL;
