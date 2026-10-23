ALTER TABLE users ADD COLUMN username TEXT;

UPDATE users
SET username = 'member_' || substr(lower(replace(id, '-', '')), 1, 23)
WHERE username IS NULL;

CREATE UNIQUE INDEX ux_users_username ON users(username COLLATE NOCASE);

CREATE TRIGGER users_username_required_insert
BEFORE INSERT ON users
WHEN NEW.username IS NULL OR trim(NEW.username) = ''
BEGIN
  SELECT RAISE(ABORT, 'username is required');
END;

CREATE TRIGGER users_username_required_update
BEFORE UPDATE OF username ON users
WHEN NEW.username IS NULL OR trim(NEW.username) = ''
BEGIN
  SELECT RAISE(ABORT, 'username is required');
END;
