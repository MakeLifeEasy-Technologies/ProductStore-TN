ALTER TABLE users ADD COLUMN email_encrypted TEXT;
ALTER TABLE users ADD COLUMN email_hash TEXT;
CREATE UNIQUE INDEX ux_users_email_hash ON users(email_hash) WHERE email_hash IS NOT NULL;
