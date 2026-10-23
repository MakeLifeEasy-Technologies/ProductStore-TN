ALTER TABLE email_sign_in_codes
  ADD COLUMN purpose TEXT NOT NULL DEFAULT 'sign_in'
  CHECK (purpose IN ('sign_in', 'email_verification'));

CREATE INDEX ix_email_sign_in_codes_user_purpose_created
  ON email_sign_in_codes(user_id, purpose, created_at DESC);
