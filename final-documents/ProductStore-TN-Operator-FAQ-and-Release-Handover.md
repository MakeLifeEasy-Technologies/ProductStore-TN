# ProductStore TN 1.0.0 — Operator FAQ and Release Handover

**Last updated:** 26 October 2026
**Production branch:** `production`
**Custom storefront:** https://store.makelifeeasy.co.in

This is the practical handover for operating the current release. Read it together with [the feature, testing, and security report](./ProductStore-TN-1.0.0-Release-Feature-Security-Testing-Report.md). A successful deployment does not mean every external integration is configured or independently security-certified.

The latest production application-code deployment via Wrangler is commit `edc8784`, available at https://57b3b7d5.productstoretn-mvp.pages.dev. It adds shopper saved picks, delivery-work applications and admin review, announcement expiry/tracking/disable controls, and role-aware report alerts; migration `0030_announcements_and_delivery_applications.sql` is applied. For a separate clean D1 launch and first-owner bootstrap, use [the D1 setup guide](./NEW-D1-AND-FIRST-SUPERADMIN-SETUP.md).

## Release status at handover

The production pilot is running; ProductStore TN 1.0.0 has not been formally signed off. The latest automated suite passes (**98 passed, 0 failed**); production D1 migrations through `0030_announcements_and_delivery_applications.sql` are applied; the live API readiness check returned `{"status":"ready","database":"ok"}`, and categories returned eight active English/Tamil entries. Visual spot checks verified the How it works guide at desktop and 360px, in English and Tamil, including shopper/seller switching and slide navigation; the live custom-domain welcome page at 360px had no horizontal overflow. The catalog and featured-seller endpoint currently return no items, so production checkout, seller followers, and the real-shop flyer cannot be exercised end to end. Authenticated workflows remain unverified without authorized test accounts.

Google sign-in is disabled in the deployed UI and API. The sign-in UI offers username/password and email one-time codes; the API rejects Google sign-in with HTTP 410. The superadmin Cloudflare usage panel loaded successfully. Legacy data backfill completed; count-only verification found zero pending account-email, order-address, and seller-address records.

The production catalog currently has no items and no active seller listing. As a result, there is no live seller page or QR advertisement to scan-test. Authenticated seller, admin, order, and moderation flows also require authorized test accounts and were not asserted as fully verified by this deployment.

## Current production verification

The latest deployment was built with production Pages settings, passed JavaScript syntax checks, the migration-chain validator, and `git diff --check`, and passed **98 Pages tests**. Wrangler deployed commit `edc8784` to the `production` branch. Migration `0030_announcements_and_delivery_applications.sql` was applied and Wrangler reported no migrations pending. The custom storefront and Pages deployment URL returned HTTP 200; both readiness endpoints returned `{"status":"ready","database":"ok"}`; and the category API returned eight bilingual entries. The catalog and featured sellers returned empty item lists. Anonymous browser spot checks covered the How it works guide at desktop and 360px in English and Tamil; the live welcome page at 360px had no horizontal overflow. Unauthenticated requests to the saved-picks, delivery-application, admin-delivery-queue, and admin-announcement APIs returned 401 as expected.

Automated tests and anonymous storefront checks do not establish complete production verification. No live seller listing or product was available, and no authorized production test accounts were supplied. Therefore seller follower pages, seller/admin workspaces, announcement campaign management, delivery-application review, flyer print output, checkout, order status notifications, and report moderation were not visually or end-to-end verified against production data. Actual email/phone OTP delivery is not validated; last-four-digit phone recovery is not implemented; Cloudflare usage reporting is not billing-grade and cannot change quotas. See [the security notes](./ZERO-TRUST-AND-SECURITY.md) and [the release checklist](./WORLDWIDE-RELEASE-CHECKLIST.md).

## Common questions

### How do shoppers sign in or create an account?

The account dialog offers **Sign in** and **Create account**. Returning members enter username and password; new members provide name, unique username, email, and password. Recovery and email-code actions are available from sign-in. Google sign-in is currently disabled in the production UI and API.

New accounts continue through a guided setup for name, username, district, and account type. A seller account continues into the seller application and must receive the required approval before publishing products. An existing shopper can start a seller application from their account without creating a second shopper account.

### What if Google sign-in is not shown?

Google sign-in is intentionally disabled in the current production UI and API. Do not troubleshoot the older OAuth-origin error as a current outage. If Google sign-in is deliberately re-enabled later, configure the authorized origin and API audience together, then test existing-account login, new-account setup, and logout using an operator-controlled test account.

1. In Google Cloud Console, open the OAuth 2.0 web client used by the app.
2. Add `https://store.makelifeeasy.co.in` to **Authorized JavaScript origins** and save.
3. Ensure the public client ID used in the frontend build is the same audience the API accepts when verifying Google ID tokens.
4. Wait for the Google configuration to propagate, then test an existing-account sign-in and a new-account signup on the custom domain.
5. Confirm the resulting account reaches the expected guided setup or signed-in state, and verify logout.

The Pages preview domain is not authorized and should not be used to decide whether the production origin is configured correctly. The browser client ID is public, but a client secret is not: never put secrets in `app.js`, `runtime-config.js`, a public build, or Git. If the correct client ID differs from the current one, provide it through the trusted build/deployment configuration and ensure the API verifies that same client ID.

### What does checkout support?

Checkout is enabled because `DISABLE_CHECKOUT=false`. The only payment method is cash on delivery. The marketplace does not collect online card or UPI payments. Sellers manage delivery; a seller's delivery radius is self-reported and must not be treated as a guarantee for every address.

Do not set `DISABLE_CHECKOUT=true` unless intentionally disabling checkout. After changing runtime settings, rebuild and deploy, then verify the checkout behavior rather than assuming the setting took effect.

### Are shopper profiles private?

No. Community profiles, posts, and attached media are public, including to people who are not signed in. There is no private-shopper-profile setting. Blocking changes the blocking account's community views; it does not make public content private or remove copies already saved elsewhere.

Advise users not to publish sensitive personal information. Public profile responses are designed to omit email, phone, delivery address, and order history. Seller contact details are not included in the public shop response.

### Are messages end-to-end encrypted? Can an administrator set a chat key?

No. Messages in this release are stored as readable text by the service and are not end-to-end encrypted. No administrator-selected chat key or user recovery phrase is required. Do not promise that service personnel cannot access message contents, and advise users not to send passwords, verification codes, payment details, or other sensitive information.

Existing encrypted-message rows and key-backup records from the earlier implementation were retained by the migration, but they are not displayed by the current chat interface.

### How do sellers share a shop?

The public shop URL uses `https://store.makelifeeasy.co.in/#shop/<slug>`. From the seller profile, the seller can open the share action to copy the link, download a QR image, or print the advertisement. The QR is generated locally in the browser; no external QR service is called.

The public page shows approved public shop information and active listings. It does not expose seller phone or email. There are currently no active production seller listings, so the complete real-shop experience still needs a production seller account and a physical QR scan for verification.

### Can a seller see who follows their shop?

Yes. The follower count on the seller's My Shop page opens a paginated list. Public follower rows link to the member's public profile or, for a seller, their public shop. The endpoint returns only public identity fields and is limited to active followers of an active shop. There are no active production shops at the latest check, so the live list could not be verified against real follower data.

### Where are secondary pages on a narrow phone?

Discover, Explore, Innovate, Messages, and My profile remain in the bottom navigation. Open **More** for Following and (for seller accounts) My Shop. Administrator and superadministrator accounts do not receive shopper/seller destinations there.

### Can an account setup be closed and resumed?

Yes. The user can close setup and resume it from the in-app reminder. Typed text is retained in page memory while the page remains open; it is not saved as a durable draft across a page reload. A selected profile image must be selected again after closing setup.

### How do users sign out?

Signed-in users have an account menu in the app header with **My profile** and **Sign out**. The profile page also retains its sign-out action. Verify the session is cleared by checking that the sign-in action returns and protected pages require authentication.

Signing out ends the Product Store session; it does not sign the user out of Google in their browser. The app uses a standard, non-personalized Google button so the previous account name is not shown on the signed-out screen, and tells Google not to auto-select that account after Product Store logout. If the user chooses Google again, Google may still offer accounts already signed into that browser.

### How does the superadmin create and manage administrators?

The superadmin profile has a **Create administrator** form for the person's name, username, and email. It creates an individual account, records the admin grant, and emails a verification link. After verification, the invited administrator uses **Forgot password** to set their own password. The **Active administrators** panel lists active and invited admin accounts and allows the superadmin to revoke regular admin access. For a clean database setup and the first superadmin bootstrap, follow [NEW-D1-AND-FIRST-SUPERADMIN-SETUP.md](NEW-D1-AND-FIRST-SUPERADMIN-SETUP.md) and run [superadmin_creation_sql_query.sql](../superadmin_creation_sql_query.sql) after the owner account is created and verified.

### How do Innovate Score and Seller Score work?

Shopper members earn Innovate Score through public post likes and reposts. Sellers see Seller Score instead: three points for each active product published in the last 30 days, plus one point per like received on active products in the last 30 days. Converting a shopper account to a seller resets its Innovate Score. Both scores describe activity; neither measures quality, safety, trustworthiness, or seller reliability. Featured-post ranking also uses recent engagement and freshness, and featured placement is not paid advertising.

## Production configuration

The latest deployed runtime configuration is:

| Setting | Value | Meaning |
|---|---|---|
| `API_BASE_URL` | `/api/v1` | Same-origin Pages API |
| `AUTH_MODE` | `email` | Username/password and email-code sign-in are offered; Google sign-in is disabled in the current UI and API |
| `DISABLE_CHECKOUT` | `false` | Checkout enabled; COD only |
| `COMMUNITY_FEATURES_ENABLED` | `true` | Community routes and UI enabled |
| `SELLER_VIDEO_UPLOADS_ENABLED` | `true` | Seller product video uploads enabled |

Google sign-in is disabled. If it is intentionally re-enabled later, verify the OAuth origin and API audience together. Keep all server credentials and private keys in Cloudflare secrets/environment configuration, never in the static bundle.

## Routine release procedure

Run from the repository root on the intended release branch. Confirm the changes, branch, configuration, and test output before deployment:

```sh
npm run test:pages
CF_PAGES=1 CF_PAGES_BRANCH=production DISABLE_CHECKOUT=false COMMUNITY_FEATURES_ENABLED=true SELLER_VIDEO_UPLOADS_ENABLED=true npm run build:pages
```

If Google must be enabled, set `GOOGLE_CLIENT_ID` in the trusted build environment to the client configured for the production origin and accepted by the API. Do not add a client secret to the frontend.

Deploy the resulting `dist` directory:

```sh
npx wrangler pages deploy dist --project-name productstoretn-mvp --branch production
```

After deployment:

1. Open the custom storefront and verify the deployed build/runtime settings.
2. Check `https://store.makelifeeasy.co.in/api/v1/health/ready`; expect HTTP 200 and a ready database status.
3. Check the public catalog and community feed endpoints; distinguish an empty catalog from an API failure.
4. Test sign-in, account creation, logout, seller onboarding, public shop sharing, and checkout in the appropriate account states.
5. For an OAuth change, test Google existing-account sign-in and new-account signup on the custom domain. Do not treat a Pages preview-domain test as a substitute.
6. Review error reporting, Cloudflare logs, and R2 usage after release.

Use `python3 scripts/verify_d1_migrations.py` when reviewing migration changes. Do not apply or reverse database migrations as part of an ordinary static Pages rollback; database migrations need their own reviewed recovery plan.

## Support and incident handling

- Never ask a user for a password, one-time code, Google credential, or private key.
- Do not set or recover a user's chat key; current messages are service-readable text and no chat key setup is part of this release.
- For account issues, request only the minimum information needed to identify the problem, and use the established support channel shown in the app.
- For a suspected account compromise, follow the account/session incident process, preserve relevant operational logs, and avoid publicly sharing personal data.
- Google sign-in is currently disabled. If it is deliberately re-enabled, verify the public client ID, authorized JavaScript origin, and API token audience together; do not disable verification to make sign-in appear successful.
- For an empty storefront, confirm whether the catalog endpoint is healthy before treating the absence of items as an outage.
- Public content may have been copied or cached even after moderation or account blocking. Do not promise complete erasure from third-party copies.

## Known verification limits

- **Google OAuth:** Google sign-in is disabled in the current production UI and API. Earlier OAuth success reports describe a previous configuration, not the current sign-in options.
- **Live shop/QR:** no active production seller or listing was available for an end-to-end scan test.
- **Authenticated production user paths:** account menu behavior was checked with a mocked browser session; no real production account was used for seller/shopper galleries or message exchange.
- **Security assurance:** tests and application controls are not an independent penetration test, legal opinion, or certification.
- **Local preview:** the local Pages preview used for the current navigation check had no D1 binding and returned local API errors. Its responsive/theme checks validate the rendered shell only; use authorized production test accounts for integration checks.
