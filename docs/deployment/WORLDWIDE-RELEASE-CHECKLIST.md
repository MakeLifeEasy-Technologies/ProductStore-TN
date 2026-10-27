# Worldwide release checklist

The current configuration is a Tamil Nadu research pilot, not a worldwide production-readiness certification. Complete this review before opening access broadly or changing country/region scope.

## Secrets and public configuration

Configure secrets in the Cloudflare Pages environment that uses them. Store secret values only in the provider's secret manager:

- `RESEND_API_KEY` — account email delivery
- `TWILIO_API_KEY_SID`
- `TWILIO_API_KEY_SECRET`
- `TWILIO_VERIFY_SERVICE_SID` — phone verification
- `PHONE_DATA_KEY` — stable 32-byte hex key for phone encryption and keyed lookup; back it up securely and do not rotate without a data re-encryption plan
- `PERSONAL_DATA_KEY` — stable 32-byte hex key for per-field encryption of account emails, order delivery data, and seller business addresses; back it up securely, rehearse the backfill, and do not rotate without a data re-encryption plan
- `CLOUDFLARE_API_TOKEN` — server-side read-only API token with D1 Read permission for superadmin resource reporting; never expose it in frontend configuration
- `TWILIO_WHATSAPP_ENABLED` — set to `true` only after the Verify WhatsApp channel, approved sender, and Messaging Service are configured and tested; default is `false`

Public/build-time settings and bindings to review:

- `GOOGLE_SIGN_IN_ENABLED` — leave unset or `false` to keep Google sign-in disabled; only set to `true` after intentionally restoring and testing the feature
- `GOOGLE_CLIENT_ID` — public OAuth client identifier; needed only if Google sign-in is deliberately re-enabled
- `AUTH_EMAIL_FROM` — verified sender address
- `API_BASE_URL` — production API base, normally `/api/v1`
- `DISABLE_CHECKOUT` — current production build value is `false`; preview is `true`
- `COMMUNITY_FEATURES_ENABLED` — current production value is `true`; preview is `false`
- `SELLER_VIDEO_UPLOADS_ENABLED` — current production and preview values are `true`
- `SIGNUP_USER_LIMIT` — 50
- `SIGNUP_SHOPPER_LIMIT` — 40
- `SIGNUP_SELLER_LIMIT` — 10
- `ADMIN_ROLE_LIMIT` — 3 administrative roles; one superadmin is additionally enforced by migration `0016_single_superadmin.sql`
- `SELLER_PRODUCT_LIMIT` — 20
- `SELLER_MEDIA_ASSET_LIMIT` — 20
- `COMMUNITY_MEDIA_ASSET_LIMIT` — 5
- `DB` — environment-specific D1 binding
- `PRODUCT_MEDIA` — environment-specific R2 binding
- `CLOUDFLARE_ACCOUNT_ID` — account identifier used by server-side D1 usage reporting
- `CLOUDFLARE_D1_DATABASE_ID` — production database identifier used by the read-only Cloudflare API call

Review `wrangler.toml`, Cloudflare Pages build settings, and the generated `dist/runtime-config.js` together. `dist/runtime-config.js` contains public settings and must never contain provider credentials.

## Release readiness

- [ ] Have Tamil interface copy reviewed by Tamil Nadu shoppers and sellers, including phone-based users and people less familiar with online shopping. Current fixed English/Tamil interface strings live in the frontend and the language choice is browser-local; this pilot does not need a D1 language table.
- [ ] Before expanding localization beyond the home and account screens, translate and test every customer-facing flow (including checkout, messages, seller tools, recovery, email/SMS, and error states) and choose an approach for language preference across devices.
- [ ] Confirm support, account recovery, security-contact, and abuse-reporting paths.
- [x] Google sign-in is disabled in the production UI and API. The sign-in UI offers application password and email-code paths; the Google API returned HTTP 410.
- [ ] Test username uniqueness, actual email delivery, phone delivery if enabled, session revocation, and role changes in a non-production environment. Email requests returning HTTP 202 do not prove inbox delivery.
- [ ] Before enabling phone OTP, verify that `0017_phone_data_protection.sql` is applied, the stable `PHONE_DATA_KEY` is configured, and the superadmin phone-data backfill is complete.
- [ ] Resolve the currently failing SMS delivery before presenting phone signup as a dependable option.
- [ ] Configure and test the Twilio WhatsApp sender and Verify Messaging Service before enabling WhatsApp OTP; leave `TWILIO_WHATSAPP_ENABLED=false` until then.
- [ ] Confirm actual R2 bucket usage, billing limits, lifecycle/cleanup strategy, and backup/recovery expectations. The code limits do not impose a global R2 byte ceiling.
- [ ] Review applied D1 migration history and rehearse any new migration on a copy or preview database before production. Take and verify an appropriate backup before applying.
- [x] Apply production migrations `0024_notifications_and_order_events.sql`, `0025_order_pii_encryption.sql`, and `0026_account_email_encryption.sql`.
- [x] Securely back up `PERSONAL_DATA_KEY`; run the superadmin legacy personal-data backfill and verify zero plaintext account emails, order delivery fields, or seller business addresses remain.
- [x] Configure the least-privilege Cloudflare API token and identifiers; verify the superadmin D1/R2 usage panel. Automated tests confirm access is superadmin-only. Do not treat these measurements as billing data.
- [ ] Run focused tests, production build, migration verification, and a preview smoke test. Confirm checkout's exact behavior and seller order handling.
- [ ] Confirm the checkout disclosure: checkout creates an order for cash-on-delivery payment; the platform does not process online payments.
- [ ] Set country-specific currency, language, time zone, address, delivery, seller onboarding, consumer protection, tax, privacy, retention, and payment requirements with qualified local advice.
- [ ] Review applicable privacy/data-protection, cross-border transfer, breach notification, accessibility, consumer, tax, and marketplace obligations for every launch jurisdiction. This checklist is not legal advice.
- [ ] Define capacity targets, monitoring and alert ownership, incident response, rollback, service recovery, and support coverage before raising quotas.
- [ ] Confirm public claims about Zero Trust, encryption, payments, uptime, or security match the implemented controls; do not promise “hack-proof” protection.
- [ ] Use a staged rollout with explicit feature flags and a rollback path; monitor the already-enabled seller video feature for cost, bandwidth, and moderation needs before increasing caps.

## Production deployment record

The current production pilot is deployed to the custom storefront from commit `2be2982` at https://e7c32444.productstoretn-mvp.pages.dev. Production migrations are applied through `0031_seller_shop_media_galleries.sql`; both readiness endpoints returned `{"status":"ready","database":"ok"}`. The public Sankar shop has one product and two video posts; the seller's gallery is empty. The page was checked at 1440px and 390px without horizontal overflow. The automated suite passed 104 tests, and the production-configured build, syntax checks, migration-chain check, and `git diff --check` passed. The new reminder is wired for active sellers without shop-level media, but authenticated seller publishing/gallery management and other role workflows remain unverified without an authorized test account. COD checkout, order notifications, delivery-application review, and announcement campaign management also remain unverified end to end. ProductStore TN 1.0.0 is not formally signed off. This checklist's wider localization, legal, operational, and support items remain open before expanding beyond the current Tamil Nadu scope.
