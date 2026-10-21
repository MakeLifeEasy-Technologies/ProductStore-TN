# Security implementation details

Internal engineering reference for maintainers. This document records implementation details and known limitations; it is not a security certification or an independent audit. Keep this file in the repository, not in customer-facing UI.

## Deployment status

- The live `production` Pages deployment is commit `b68c181` and remains configured for Google sign-in only.
- The `main` Preview deployment contains the password-auth and chat code. Production does not currently serve those routes.
- Production D1 migrations `0001` through `0007` were applied on 2026-10-22. This prepared schema only; it did not deploy or enable the feature code.
- The Pages Production environment currently has no secrets configured. Email/password signup and recovery fail closed until a verified sender, `AUTH_EMAIL_FROM`, and the `RESEND_API_KEY` runtime secret are configured and tested.

## Authentication and account security

- Google ID tokens are verified server-side with Google's token information endpoint and checked against the configured client ID. The application does not receive the user's Google password.
- The preview email/password implementation accepts passwords from 12 to 128 characters. It uses PBKDF2-HMAC-SHA-256 with 600,000 iterations, a random 16-byte salt, and a 256-bit derived hash. The readable password is not written to D1.
- Email-verification and password-reset links use random 32-byte tokens. Only SHA-256 token hashes are stored. Verification tokens expire after 24 hours; password-reset tokens expire after 30 minutes. Tokens are single-use. Completing a password reset revokes active sessions.
- Session credentials are opaque random tokens sent in the `mle_session` cookie with `Secure`, `HttpOnly`, `SameSite=Lax`, and `Path=/` attributes. D1 stores a SHA-256 hash of the token, a CSRF value, a 30-day expiry, and revocation state.
- Mutating routes require same-origin requests and the session CSRF token. Request JSON is limited to 32 KB. Authentication limits are enforced using hashed Cloudflare client-IP buckets in D1.
- Password hashing performance has not been measured in the deployed Cloudflare runtime. Do not enable email/password authentication in Production until its CPU behavior and complete email lifecycle have been checked in Preview.

## Data encryption and access

- Cloudflare D1 provides managed encryption at rest and TLS for service connections. Application code can read account, profile, seller, product, order, delivery, and inventory data needed to operate the marketplace.
- This is not whole-application end-to-end encryption. The database and service can access account/profile/order information. Do not describe those records as E2EE.
- Do not add an application master key for E2EE. A key available to server-side code is server-side encryption because that code can use it.

## Preview chat design and limitations

- `chat-crypto.mjs` creates a long-lived P-256 ECDH key pair in the browser. A recovery passphrase wraps the private-key backup using PBKDF2-HMAC-SHA-256 (600,000 rounds) and AES-256-GCM. D1 receives the public key, wrapped backup, salt, IV, and ciphertext messages.
- Per-message keys are derived from the static ECDH shared secret using HKDF-SHA-256. Message content is encrypted using AES-256-GCM in the browser.
- The protocol has no forward secrecy or key verification, has no multi-device key-management design, and has not received an independent security audit. Conversation membership, sender, and message timing metadata remain visible to the service. A compromised script delivery path could compromise browser-side encryption.
- Chat is Preview-only. Production chat routes return 404 and the feature must not be advertised as a production secure messenger.

## Authorization and abuse controls

- Public signup cannot grant admin or superadmin privileges. Admin review requires a trusted D1 role assignment. Superadmin grants are manual and currently expose the same seller-review tools as admin.
- Seller order APIs check active seller approval and owner membership. Buyer order APIs scope reads and cancellations to the signed-in buyer. Admin seller decisions require administrator authorization and CSRF validation.
- Current rate limits primarily protect authentication endpoints. Seller/product reporting, buyer/seller blocking, operational audit logs, broad moderation queues, and incident-response exercises remain outstanding.

## Verification record

- Local Pages tests: 8 passing. Pages build and JavaScript syntax checks pass.
- `scripts/verify_d1_migrations.py` applies all seven migrations to an in-memory SQLite database and checks the expected tables.
- The production schema was rehearsed with all migrations. A temporary D1 export was restored into isolated in-memory SQLite; `PRAGMA integrity_check` returned `ok`, then the temporary export was deleted.
- Production and Preview health checks returned 200. Preview chat correctly returned 401 for an anonymous key request. Production chat returned 404 because it is not deployed.
- GitHub Actions was configured, but its workflow run did not start when GitHub reported an account billing/spending-limit block. Do not claim the remote CI workflow passed until a successful run is visible.
