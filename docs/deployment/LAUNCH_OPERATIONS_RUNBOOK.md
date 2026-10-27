# Launch operations runbook

## Current production state

- Verified 2026-10-27: the latest production Pages deployment is commit `2528c41` at `https://dff64611.productstoretn-mvp.pages.dev`. The storefront, liveness, districts, categories, and products endpoints returned HTTP 200. Production security headers are present, and `COMMUNITY_FEATURES_ENABLED` is true. Recheck the live environment before each release because it can change independently of this checkout.
- Wrangler's remote D1 migration check reported no migrations to apply; the repository contains migrations through `0031_seller_shop_media_galleries.sql`. Confirm the target database before applying future migrations.
- The deployed sign-in flow uses username/password, email verification codes, email one-time sign-in codes, and email password recovery. Google sign-in is disabled. Secret names for the configured email and data-protection services are present in the Pages production environment; secret values were not inspected, and real mailbox delivery still needs an operator-controlled end-to-end check.
- The production R2 bucket has public `r2.dev` access disabled and no R2 custom domain attached, as verified with Wrangler on 2026-10-27.
- The architecture handover identifies the Python backend as an undeployed scaffold; infrastructure outside this repository was not independently inventoried.
- Production static assets and API responses now include CSP, HSTS, frame protection, MIME-sniffing protection, a referrer policy, and a restrictive Permissions Policy. The production CSP permits Cloudflare's Web Analytics beacon. The guest storefront was checked in a browser; its anonymous `/api/v1/auth/me` request returns the expected 401.
- Preview's D1 database was behind through migration `0013`. With approval, migrations `0014`–`0031` were applied to Preview only; Wrangler now reports no Preview migrations pending. Production D1 was not modified by this action.
- Preview verification passed after migration: readiness and the public district, category, product, and featured-seller APIs returned HTTP 200; the guest Discover flow loaded without CSP or console errors.
- **Release follow-up — GitHub Actions billing:** the Quality workflow has not passed. GitHub previously prevented jobs from starting because payment authorization failed or the Actions spending limit needs attention. Resolve this in GitHub Settings → Billing & plans, then run `quality.yml` on `production` and confirm all jobs pass before the next release. Do not treat the current release as CI-verified.
- Seller accounts remain pending until an administrator approves a completed application. Product listings and seller product media uploads require an active approved seller record at the API.
- The production catalog currently has no published products, according to the latest operator handover.
- Initial launch preference: one free seller plan, with sellers managing packing and delivery themselves. The current workspace UI removes paid plan placeholders; subscription billing and commission charges stay disabled until their terms are set.

## Before deploying a release

1. Require the GitHub Quality checks to pass: `npm audit --omit=dev`, Pages tests/build/syntax/migration verification, and the backend job's locked sync, PostgreSQL migrations/seed, tests, Ruff, and `uv audit --locked`. If Actions is blocked by billing, resolve the payment/spending-limit issue and rerun; do not waive this gate for future releases.
2. Deploy the same reviewed commit to Preview. Use synthetic accounts and products there.
3. Verify buyer and seller journeys, negative authorization cases, order inventory reservation/cancellation, email verification/recovery (if enabled), and any provider sandbox flows.
4. Take note of the D1 Time Travel bookmark immediately before any production migration. Review schema changes and rehearse them against a production-schema export first.
5. Deploy code only after required bindings and secrets exist in the target environment. Never put provider credentials in Git, build variables, logs, or chat.
6. Check `/api/v1/health/ready`, public catalog, sign-in, and key user flows after deployment. Keep the preceding Pages deployment available for rollback.

## Backup and restore

Cloudflare D1 Time Travel provides point-in-time recovery, but restoring rewinds the live database in place. Treat restore as an incident action: capture the current bookmark, agree on the restore point, stop writes if possible, and verify data after restore. Do not use a production restore as a drill.

The production schema and data export were loaded into an isolated in-memory SQLite database on 2026-10-22. `PRAGMA integrity_check` returned `ok`; all seven migration records and required tables were present. This validates export readability and SQL restoration, but does not test Cloudflare D1's in-place Time Travel restore procedure. Keep periodic exports outside the repository if retention beyond Cloudflare's Time Travel window is required.

## Monitoring and alerts

- Review the Cloudflare Pages **Functions Metrics** dashboard for request errors, invocation status, CPU time, and duration. See [Pages Functions metrics](https://developers.cloudflare.com/pages/functions/metrics/).
- Use `wrangler pages deployment tail --project-name productstoretn-mvp` during a release to inspect function errors. Pages live log streaming is useful for investigation; do not treat it as durable alerting. See [Pages Functions logging](https://developers.cloudflare.com/pages/functions/debugging-and-logging/).
- Alert thresholds and an external notification route have not been configured. Set them in Cloudflare or a monitoring provider before broad public launch, and test that the owner receives an alert.
- Never log passwords, session cookies, reset/verification tokens, addresses, payment credentials, or decrypted chat content.

## Privacy and abuse controls reviewed

- Current privacy text discloses Google sign-in, service-readable profile/order information, service providers, data-location limits, and the fact that the service is not wholly end-to-end encrypted.
- API mutations require same-origin checks and CSRF tokens; sessions use Secure, HttpOnly, SameSite cookies. Authentication endpoints have hashed-IP rate limits, request bodies are size-limited, and seller/order APIs enforce ownership checks.
- Account signup, verification, recovery, and email-code sign-in require a valid production `RESEND_API_KEY` secret and verified `AUTH_EMAIL_FROM` sender. The release handover records the secret name as configured, but delivery was not end-to-end verified. Check Cloudflare Pages Functions logs and test with an operator-controlled mailbox when signup email fails.
- Remaining abuse work includes seller/product reporting, buyer/seller blocking, operational moderation queues, admin audit trails, and a tested incident response procedure.

## Release gates requiring external setup or decisions

- **Google Pay:** verified merchant/VPA and PSP or gateway status API, then sandbox verification of amount, currency, merchant identity, idempotency, failure, replay, and refunds. Google Pay response data must be checked against the payment provider before fulfilment; see [Google Pay for India](https://developers.google.com/pay/india/api/web/googlepay-response).
- **Fulfilment:** seller-managed delivery is the selected initial model. Before release, define seller delivery coverage, dispatch times, proof of delivery, lost parcels, returns, and buyer support. Platform tracking and proof-of-delivery flows do not exist yet.
- **Seller plans:** start with the free seller plan. Do not enable paid tiers or commissions until their prices, terms, tax treatment, cancellation/refund terms, and billing process are decided and implemented.
- **Account email:** verify a sender domain and configure the provider secret in Cloudflare without sharing it in this repository.
- **Chat:** perform two-real-account testing and an independent protocol review. Current chat design lacks forward secrecy and key verification; keep it out of production claims until addressed.
- **Operations:** publish support/contact and dispute processes, privacy retention rules, seller review controls, and incident response ownership.
