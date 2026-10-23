CREATE TABLE IF NOT EXISTS profile_media_assets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  seller_id TEXT REFERENCES sellers(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL CHECK (purpose IN ('account_avatar', 'store_avatar')),
  storage_key TEXT NOT NULL UNIQUE,
  content_type TEXT NOT NULL CHECK (content_type IN ('image/jpeg', 'image/png', 'image/webp')),
  byte_size INTEGER NOT NULL CHECK (byte_size > 0 AND byte_size <= 5242880),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  CHECK (
    (purpose = 'account_avatar' AND seller_id IS NULL) OR
    (purpose = 'store_avatar' AND seller_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS ix_profile_media_assets_owner
  ON profile_media_assets(user_id, purpose, created_at DESC);

ALTER TABLE users ADD COLUMN avatar_media_id TEXT
  REFERENCES profile_media_assets(id) ON DELETE SET NULL;

ALTER TABLE sellers ADD COLUMN avatar_media_id TEXT
  REFERENCES profile_media_assets(id) ON DELETE SET NULL;
