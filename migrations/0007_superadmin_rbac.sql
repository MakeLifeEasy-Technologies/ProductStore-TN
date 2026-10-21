CREATE TABLE user_roles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_code TEXT NOT NULL CHECK (role_code IN ('superadmin')),
  granted_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  granted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  revoked_at TEXT
);
CREATE UNIQUE INDEX ux_user_roles_active ON user_roles(user_id, role_code) WHERE revoked_at IS NULL;
CREATE INDEX ix_user_roles_user_active ON user_roles(user_id, revoked_at);
