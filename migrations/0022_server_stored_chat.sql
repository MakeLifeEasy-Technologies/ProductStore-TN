DROP INDEX IF EXISTS ix_chat_messages_conversation_created;

ALTER TABLE chat_messages RENAME TO chat_messages_encrypted_legacy;

CREATE TABLE chat_messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ciphertext TEXT,
  nonce TEXT,
  salt TEXT,
  message_text TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  CHECK (
    (message_text IS NOT NULL AND length(message_text) BETWEEN 1 AND 2000
      AND ciphertext IS NULL AND nonce IS NULL AND salt IS NULL)
    OR
    (message_text IS NULL AND ciphertext IS NOT NULL AND length(ciphertext) BETWEEN 16 AND 16384
      AND nonce IS NOT NULL AND length(nonce) = 16
      AND salt IS NOT NULL AND length(salt) = 22)
  )
);

INSERT INTO chat_messages (id, conversation_id, sender_id, ciphertext, nonce, salt, created_at)
SELECT id, conversation_id, sender_id, ciphertext, nonce, salt, created_at
FROM chat_messages_encrypted_legacy;

DROP TABLE chat_messages_encrypted_legacy;

CREATE INDEX ix_chat_messages_conversation_created
  ON chat_messages(conversation_id, created_at, id);
