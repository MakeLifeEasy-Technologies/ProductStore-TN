CREATE TABLE IF NOT EXISTS community_video_assets (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  storage_key TEXT NOT NULL UNIQUE,
  content_type TEXT NOT NULL CHECK (content_type IN ('video/mp4', 'video/webm')),
  byte_size INTEGER NOT NULL CHECK (byte_size BETWEEN 1 AND 41943040),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS ix_community_video_assets_owner
  ON community_video_assets(owner_user_id, created_at DESC);

ALTER TABLE community_posts
  ADD COLUMN attachment_video_id TEXT REFERENCES community_video_assets(id) ON DELETE SET NULL;
