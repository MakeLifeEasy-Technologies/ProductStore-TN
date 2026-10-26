CREATE TABLE admin_notification_campaigns (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  audience TEXT NOT NULL CHECK (audience IN ('shoppers', 'sellers', 'all')),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 3 AND 120),
  body TEXT NOT NULL CHECK (length(body) BETWEEN 3 AND 500),
  recipient_count INTEGER NOT NULL CHECK (recipient_count >= 0),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  expires_at TEXT,
  disabled_at TEXT,
  disabled_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX ix_admin_notification_campaigns_created ON admin_notification_campaigns(created_at DESC);

ALTER TABLE user_notifications
  ADD COLUMN campaign_id TEXT REFERENCES admin_notification_campaigns(id) ON DELETE SET NULL;
CREATE INDEX ix_user_notifications_campaign ON user_notifications(campaign_id, user_id);

CREATE TABLE delivery_applications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  application_type TEXT NOT NULL CHECK (application_type IN ('rider', 'packaging')),
  contact_phone_encrypted TEXT NOT NULL,
  district_code TEXT NOT NULL REFERENCES districts(code),
  transport_mode TEXT NOT NULL CHECK (transport_mode IN ('walking', 'bicycle', 'motorcycle', 'other')),
  availability TEXT NOT NULL CHECK (length(availability) BETWEEN 3 AND 160),
  experience TEXT NOT NULL DEFAULT '' CHECK (length(experience) <= 1000),
  applicant_note TEXT NOT NULL DEFAULT '' CHECK (length(applicant_note) <= 1000),
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'approved', 'dismissed')),
  review_note TEXT,
  reviewed_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  CHECK ((status = 'submitted' AND reviewed_at IS NULL) OR (status != 'submitted' AND reviewed_at IS NOT NULL))
);
CREATE UNIQUE INDEX ux_delivery_applications_one_pending
  ON delivery_applications(user_id) WHERE status = 'submitted';
CREATE INDEX ix_delivery_applications_status_created
  ON delivery_applications(status, created_at DESC);
