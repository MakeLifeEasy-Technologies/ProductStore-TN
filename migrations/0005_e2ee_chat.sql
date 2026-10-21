-- Store only public keys, password-wrapped private-key backups, and ciphertext.
CREATE TABLE IF NOT EXISTS user_chat_keys (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  public_key_jwk TEXT NOT NULL,
  private_key_backup TEXT NOT NULL,
  backup_salt TEXT NOT NULL,
  backup_iv TEXT NOT NULL,
  kdf_iterations INTEGER NOT NULL CHECK (kdf_iterations = 600000),
  key_version INTEGER NOT NULL DEFAULT 1 CHECK (key_version = 1),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS conversations (
  id TEXT PRIMARY KEY,
  buyer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  seller_id TEXT NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (buyer_id, seller_id)
);
CREATE INDEX IF NOT EXISTS ix_conversations_seller_updated ON conversations(seller_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS chat_messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ciphertext TEXT NOT NULL CHECK (length(ciphertext) BETWEEN 16 AND 16384),
  nonce TEXT NOT NULL CHECK (length(nonce) = 16),
  salt TEXT NOT NULL CHECK (length(salt) = 22),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS ix_chat_messages_conversation_created
  ON chat_messages(conversation_id, created_at, id);
