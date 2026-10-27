# Security implementation details

Internal engineering reference for maintainers. This document records implementation details and known limitations; it is not a security certification or an independent audit. Keep this file in the repository, not in customer-facing UI.

## Deployment status

- Verified 2026-10-27: the latest production Pages deployment is commit `f41214a`; the production sign-in flow uses username/password and email codes, and Google sign-in is disabled. Security hardening commit `face544` is deployed to the `feature/security-hardening` Preview only, not Production.
- Wrangler's remote D1 migration check reported no migrations to apply; the repository contains migrations through `0031_seller_shop_media_galleries.sql`.
- Wrangler confirmed production secret names for Cloudflare API access, personal-data/phone encryption, email, and Twilio. Secret values, strength, rotation, and provider account permissions were not inspected. Real mailbox and phone delivery still require operator-controlled end-to-end checks.
- Wrangler confirmed public `r2.dev` access is disabled and no custom domain is attached to the production media bucket. The architecture handover identifies the separate Python backend as an undeployed scaffold; infrastructure outside this repository has not been independently inventoried.
- The live storefront currently has `X-Content-Type-Options` and `Referrer-Policy`; CSP, HSTS, and frame protection are absent from its response. The Preview deployment returns CSP, HSTS, frame protection, MIME-sniffing protection, a referrer policy, and Permissions Policy.
- Preview D1 migrations `0014`–`0031` were applied with operator approval after the Preview deployment exposed a stale schema. Wrangler confirms no Preview migrations remain. No Production migration was applied.
- Seller signup creates a pending seller record. The seller must submit the complete application, then an administrator must approve it before product creation or seller product-media uploads are allowed. The Pages API enforces the approval check independently of the UI.

## Authentication and account security

- Google ID tokens are verified server-side with Google's token information endpoint and checked against the configured client ID. The application does not receive the user's Google password.
- Email/password signup accepts passwords from 12 to 128 characters. The Pages API uses PBKDF2-HMAC-SHA-256 with 100,000 iterations, a random 16-byte salt, and a 256-bit derived hash because Cloudflare Workers WebCrypto rejects iteration counts above 100,000. Password login accepts usernames only; email is used for verification, recovery, and OTP sign-in. The readable password is not written to D1. If the account platform changes, review the KDF and move to a maintained Argon2id implementation where supported.
- Email-verification and password-reset links use random 32-byte tokens. Only SHA-256 token hashes are stored. Verification tokens expire after 24 hours; password-reset tokens expire after 30 minutes. Tokens are single-use. Completing a password reset revokes active sessions.
- Session credentials are opaque random tokens sent in the `mle_session` cookie with `Secure`, `HttpOnly`, `SameSite=Lax`, and `Path=/` attributes. D1 stores a SHA-256 hash of the token, a CSRF value, a 30-day expiry, and revocation state.
- Mutating routes require same-origin requests and the session CSRF token. Request JSON is limited to 32 KB. Authentication limits are enforced using hashed Cloudflare client-IP buckets in D1.
- Treat live password-hash performance and the complete email lifecycle as release checks. The operator handover records HTTP checks but does not claim that real mailbox delivery was tested.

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
- Current rate limits primarily protect authentication endpoints. Seller/product reporting, buyer/seller blocking, comprehensive operational audit logging, alert delivery, broad moderation queues, and incident-response exercises remain outstanding.

## Verification record

- Local Pages tests: 8 passing. Pages build and JavaScript syntax checks pass.
- `scripts/verify_d1_migrations.py` applies all seven migrations to an in-memory SQLite database and checks the expected tables.
- The production schema was rehearsed with all migrations. A temporary D1 export was restored into isolated in-memory SQLite; `PRAGMA integrity_check` returned `ok`, then the temporary export was deleted.
- Production storefront, liveness, districts, categories, and products checks returned 200. Production headers were verified live, and the guest Discover experience loaded. Its anonymous `/api/v1/auth/me` check returned the expected 401.
- GitHub Actions was configured, but the latest known workflow attempt did not start when GitHub reported an account payment authorization or spending-limit block. Resolve this under GitHub Settings → Billing & plans, then run `quality.yml` on `production` and verify successful completion. Do not claim remote CI passed until a successful run is visible.
