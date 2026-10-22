DROP INDEX ux_user_roles_active;
DROP INDEX ix_user_roles_user_active;

ALTER TABLE user_roles RENAME TO user_roles_previous;

CREATE TABLE user_roles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_code TEXT NOT NULL CHECK (role_code IN ('admin', 'superadmin')),
  granted_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  granted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  revoked_at TEXT
);

INSERT INTO user_roles (id, user_id, role_code, granted_by_user_id, granted_at, revoked_at)
SELECT id, user_id, role_code, granted_by_user_id, granted_at, revoked_at
FROM user_roles_previous;

DROP TABLE user_roles_previous;

CREATE UNIQUE INDEX ux_user_roles_active ON user_roles(user_id, role_code) WHERE revoked_at IS NULL;
CREATE INDEX ix_user_roles_user_active ON user_roles(user_id, revoked_at);

CREATE TABLE seller_applications (
  id TEXT PRIMARY KEY,
  seller_id TEXT NOT NULL UNIQUE REFERENCES sellers(id) ON DELETE CASCADE,
  seller_type TEXT NOT NULL CHECK (seller_type IN ('individual', 'proprietorship', 'partnership', 'company')),
  contact_phone TEXT NOT NULL,
  business_address TEXT NOT NULL,
  district_id INTEGER NOT NULL REFERENCES districts(id),
  product_categories TEXT NOT NULL,
  business_description TEXT NOT NULL,
  policy_accepted_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'approved', 'rejected')),
  reviewed_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE admin_role_audit (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  target_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  action TEXT NOT NULL CHECK (action IN ('admin_granted', 'admin_revoked')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX ix_admin_role_audit_created ON admin_role_audit(created_at DESC);
