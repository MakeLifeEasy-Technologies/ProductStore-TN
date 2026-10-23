ALTER TABLE sellers ADD COLUMN contact_enabled INTEGER NOT NULL DEFAULT 0
  CHECK (contact_enabled IN (0, 1));
