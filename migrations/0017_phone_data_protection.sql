ALTER TABLE users ADD COLUMN phone_number_hash TEXT;

CREATE UNIQUE INDEX ux_users_phone_number_hash
ON users(phone_number_hash)
WHERE phone_number_hash IS NOT NULL;
