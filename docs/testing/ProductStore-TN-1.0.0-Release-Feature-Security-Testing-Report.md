# ProductStore TN 1.0.0 — Feature, Testing, and Security Report

**Product:** MakeLifeEasy Product Store for Tamil Nadu
**Target release:** 1.0.0 (formal sign-off pending)
**Report date:** 27 October 2026
**Production database migrations:** applied through `0031_seller_shop_media_galleries.sql`
**Production branch:** `production`
**Production storefront:** https://store.makelifeeasy.co.in
**Release commit:** `051fd5d` (historical)
**Latest application-code commit:** `2be2982`
**Wrangler application deployment:** https://e7c32444.productstoretn-mvp.pages.dev
**Production configuration:** email authentication (Google sign-in disabled); checkout enabled with cash on delivery only; community features and seller video uploads enabled.

This document describes the release behavior and the checks performed. It is an engineering release record, not a legal opinion, independent security audit, penetration-test report, or certification.

### Current production pilot update — 27 October 2026

ProductStore TN remains a production pilot; version 1.0.0 has not been formally signed off. Commit `b898bb3` adds seller-owned shop/product galleries, multi-photo posts, separate reel presentation, caption editing/deletion, and exact-duplicate upload warnings. Commit `2be2982` adds a profile/My Shop setup reminder for approved sellers with no shop-level photo or video. Migration `0031_seller_shop_media_galleries.sql` is applied to production.

Validation for this update: **104 Pages tests passed, 0 failed**; the production-configured Pages build, JavaScript syntax checks, complete SQLite migration-chain check, and `git diff --check` passed. Production migration 0031 applied, and Wrangler reported no migrations pending. The custom storefront and Pages deployment returned HTTP 200 and both live readiness endpoints returned `{"status":"ready","database":"ok"}`; their runtime configs showed the expected production feature flags. The public Sankar shop API returned one product and two existing video posts; the public shop showed them as individual reels. The shop gallery API returned no gallery items for this seller, so no existing media was altered. Browser checks at 1440px and 390px found no horizontal overflow, and both public video elements loaded. The shop setup reminder is wired for approved sellers who lack shop-level media, but could not be browser-tested with an authenticated seller. Gallery management and other authenticated flows were not verified because no authorized seller test account was available. Uploads are server-validated but not automatically malware/content scanned; the [seller media guide](../product/SELLER-SHOP-MEDIA-GUIDE.md) documents the selected document-only policy and current mitigation steps. These results do not constitute formal 1.0.0 sign-off or an independent security audit. The product roles, stories, and UML models are in [Product features and user stories](../product/PRODUCT-FEATURES-AND-USER-STORIES.md) and [UML system models](../architecture/UML-SYSTEM-MODELS.md).

## Release summary

ProductStore TN brings local sellers and shoppers together through product discovery, public maker profiles, and the enabled Innovate community. The release adds public, media-capable creator profiles and engagement-ranked discovery while preserving seller approval, account verification, community reporting, blocking, upload limits, and Tamil-language support.

### Checkout and payment

- Checkout is enabled for the 1.0.0 release, and **cash on delivery is the only payment option**.
- Shoppers pay the seller in cash when the order arrives. The marketplace does not collect or process online payments.
- The API accepts only the `cash_on_delivery` payment method; other payment-method values are rejected. Checkout also requires a signed-in buyer, a valid delivery address, and seller delivery-area confirmation.

## Features and behavior

### Shopper and seller messaging

- Shoppers can start a conversation with an approved seller when the seller enables contact. No chat key or recovery phrase is required.
- New messages are stored as readable text by the marketplace service; they are **not end-to-end encrypted**. Authorized service personnel may be able to access message contents. The UI and privacy notice warn users not to share passwords, payment details, or sensitive personal information.
- Conversation access remains restricted to the participating shopper and seller, and sending remains subject to the seller's contact setting and the existing session/CSRF protections.
- Messages created under the previous encrypted-chat format are retained in the database but cannot be displayed in this version's chat interface. Existing encrypted key-backup records have not been deleted.

### Saved picks

- Shoppers can save products and load their complete saved list from their account, including products not present in the initial catalog page.
- Saved-list APIs reject non-shopper and administrator accounts; the endpoint requires authentication.

### Delivery-work applications and admin announcements

- Signed-in members can apply for delivery-partner or packaging work. The form collects contact, district, transport, availability, and optional experience/notes. Contact phone numbers are encrypted at rest.
- Applicants can see the latest application status. Administrators receive a submission notification and can approve or dismiss an application with feedback; the applicant receives an in-app decision notification. Approval does not create a new account role or seller membership.
- Admin announcement campaigns support shopper, seller, or all-account audiences; 1-, 7-, or 30-day expiry; or indefinite duration. Administrators can view delivery/read counts and disable a campaign. Disabled or expired campaign notifications are omitted from recipient lists and unread counts.

### Community report threshold

- A post is automatically hidden when it has more than ten open reports. Active administrators and superadministrators receive an in-app alert; the author is notified as well. This safety hide does not replace moderator review; administrators can resolve or dismiss the reports.

### Innovate public posts

- Signed-in, email-verified shoppers and sellers can publish text posts with up to five photos or one video. Seller updates must link to an active product they own.
- Public feed and public profiles can be read without signing in. Shopper profiles are public; there is no private-shopper-profile setting.
- Public profile content is limited to the profile fields returned by the public API (username, display name, optional bio, and selected district), public posts, and their engagement counts. Email, phone number, delivery address, and order history are not included in that public response.
- Reports are available to signed-in users. Administrators can review reports and hide posts. Blocking hides the other account from the blocking viewer's community views; it does not make an already-public post private.
- The profile grid can display up to 50 published posts. Each tile shows the post media or text, date, likes, and reposts.

### Seller shop media

- Approved sellers can manage separate shop-video and shop-photo galleries and add extra photos to active products. Shop videos appear first, shop photos next, followed by products, shop updates, and individual video reels.
- Shop photos advance every three seconds with pause/previous/next controls; video playback is user-initiated. Sellers can edit captions and image descriptions, replace files, reorder items, and delete their own gallery media.
- A new shop-setup reminder appears beside the profile setup reminder and in My Shop until the seller adds at least one shop-level photo or video. Existing product updates are not moved automatically.
- Upload handling enforces ownership, allowed file types and signatures, per-file size, rate limits, and configured per-seller quotas. Exact-file duplicate warnings are not malware detection. Uploads are not automatically scanned for malware or inappropriate content, and gallery items do not wait for admin approval; see the [seller media guide](../product/SELLER-SHOP-MEDIA-GUIDE.md) for the current safe-use procedure and options before expanding the pilot.

### Featured and regional Innovate feeds

- The Featured section comes first and ranks posts using recent engagement and freshness:

  `((2 × likes in the last 30 days) + (3 × reposts in the last 30 days) + 1) / (1 + post age in days)`

- A maximum of two posts from one author are included in a featured result to improve creator diversity.
- Regional posts follow, ordered newest first, with a district selector and an all-Tamil-Nadu option.
- Engagement is an activity signal only. It is not a product-quality, safety, seller-reliability, or trust score.

### Featured sellers on Home and Explore

- Active, approved shops with at least one active product can appear in the featured-seller row.
- The 30-day engagement score is `3 × active products published in the last 30 days + product likes received in the last 30 days`. Ties use follower count, active product count, and listing/account recency.
- Home uses statewide discovery; Explore can filter the seller row by the selected district.
- There is no paid placement in this ranking. The UI explains that recent publishing and likes inform the ranking.

### Shopper Innovate Score and Seller Score

- Innovate Score is reserved for shopper members. A shopper receives +2 when one of their posts gets a like, +2 when they repost another member's post, and the post's shopper author receives +1 for each repost. Self-likes and self-reposts do not award points.
- Converting a shopper account to a seller resets its Innovate Score. Sellers keep the same login and account, but their profile and community cards show Seller Score instead.
- Seller Score uses the documented 30-day formula: `3 × active products published in the last 30 days + product likes received in the last 30 days`. Seller leaderboards, featured sellers, seller profiles, and public shop pages use this same score. It is calculated from current active listings and recent likes; it is not a quality or reliability rating.
- The database maintains shopper Innovate Score. Seller Score is calculated from product and like records when requested, so there is no manually editable seller-score value to drift out of sync.

### Seller and shopper profile galleries

- **Seller point of view:** the signed-in seller profile has a square media-tile gallery of the seller's published product photos and videos. Tiles include product name, category, price, district, stock, public-listing context, and a Manage listing action. Approved sellers can add a product from the gallery; pending sellers see that their uploads appear after approval.
- **Shopper point of view:** the signed-in shopper profile has a square gallery of their own public Innovate posts, including attached photos/videos, post text, date, likes, and reposts. A Create a post action opens Innovate.
- Sellers also have the public-post gallery for their own Innovate posts. Public community profiles use the same tile presentation.
- Seller product media remains part of a published product listing; community media belongs to a public Innovate post. The two upload purposes are distinct.

### Upload rules and storage handling

| Media | Accepted formats | Per-file maximum | Per-account/shop pilot cap |
|---|---|---:|---:|
| Community photo | JPEG, PNG, WebP | 10 MB | 5 photos |
| Community video | MP4, WebM | 40 MB | 5 videos |
| Seller product photo/video | Existing product-media formats | 10 MB photo / 40 MB video | 20 media files per shop |

Uploads are signature-checked against the declared supported format, rate-limited, quota-checked, written to the configured R2 bucket, and registered in D1 before they can be attached to a post. A failed D1 registration triggers a best-effort R2 cleanup and an explicit error. Videos are delivered with byte-range support for playback and seeking; malformed or unsatisfiable range requests receive `416`.

The existing account signup caps remain 50 total accounts (up to 40 shoppers and 10 sellers, including staff accounts). Existing accounts can still sign in.

## Security and privacy controls

| Control area | Implemented behavior | Evidence / boundary |
|---|---|---|
| Posting and uploads | Mutations require an active session and CSRF checks; publishing and engagement require verified accounts where applicable. | API route tests cover verified video posting and upload behavior. |
| Media type and size | Supported MIME allowlists, file-signature checks, 10 MB photo and 40 MB video limits, per-account caps, and rate limits are enforced server-side. | Upload regression tests and D1 schema constraints. |
| Ownership | A media asset can only be attached by its owner, and only once. | Post creation checks ownership and unclaimed attachment state before insert. |
| Public data minimization | Public profile queries select public identity/profile fields and published content, not email, phone, address, or orders. | Public profile response implementation; public access is intentional and disclosed below. |
| Moderation and blocks | Reports, administrator hide/dismiss workflows, and block-aware feed/profile/leaderboard/media reads are retained. | Existing route tests plus regression coverage; this is not a guarantee against copied or previously cached public media. |
| Media response handling | `nosniff`, a restrictive content security policy, bounded byte-range parsing, and correct `206`/`416` responses are used. | Byte-range playback route test. |
| Ranking transparency | Ranking inputs are recent likes/reposts and listing activity; UI and this report distinguish activity from trust or quality. | Formula documented above and surfaced in the UI. |

**Security level:** standard application controls are implemented and regression-tested. No numeric security grade is assigned: a test pass rate is not a vulnerability score, and no independent penetration test or formal security audit was performed for this release. No claim of legal compliance or zero risk is made.

**Important privacy note:** community profiles, posts, and attached media are public to people who are not signed in. Users should not post sensitive or identifying information. Blocking only affects the blocker's community views and does not revoke public visibility.

## Historical baseline verification record

The records in this section describe earlier release checks and are retained for audit history. The **Current production pilot update — 27 October 2026** at the top of this report is authoritative for the latest deployment, test count, and verification limits.

| Check | Result |
|---|---|
| Original 1.0.0 release test suite | **74 passed, 0 failed** |
| Latest post-follow-up automated suite | **76 passed, 0 failed** (`npm run test:pages`) |
| Pages build | **Passed** (`npm run build:pages`) for release and latest production-config follow-up |
| D1 migration chain | **Passed** (`python3 scripts/verify_d1_migrations.py`), including migration 0022's server-stored message constraint, preserved legacy encrypted messages, and migration 0023's profile-setup marker |
| Community/discovery SQL | **7 statements compiled and executed** against the migrated SQLite schema across feed, seller discovery, leaderboards, and public profiles |
| JavaScript syntax | **Passed** for `app.js` and the Pages API module |
| Diff whitespace check | **Passed** |
| Browser smoke check | Storefront and sign-in dialogs rendered. The current sign-in/signup order was checked: application credentials first and Google last. The operator confirmed Google sign-in and logout on the custom domain; no active seller/listing was available for a real shop/QR check. |
| Production D1 migration | **Applied**: `0022_server_stored_chat.sql` and `0023_account_profile_setup.sql`; existing encrypted message rows and key-backup records were retained |
| Production Pages rollout | **Released** from the `production` branch at https://e89cb713.productstoretn-mvp.pages.dev. Application code is at `b9de764`. |
| Production HTTP smoke check | Home, readiness, catalog, and anonymous community feed returned **HTTP 200**; unauthenticated conversations correctly returned **HTTP 401**. |
| Production runtime flags | `DISABLE_CHECKOUT=false`, `COMMUNITY_FEATURES_ENABLED=true`, and `SELLER_VIDEO_UPLOADS_ENABLED=true`. |
| Production browser smoke check | The application sign-in form displayed username/password first, then password recovery and email-code actions, followed by **Or continue with Google** and the Google button. Signup displayed name, unique username, email, and password before the same final Google option. The operator reported successful Google sign-in followed by logout; browser verification of the final UI used no personal Google account. |
| Current production endpoints | Storefront, readiness (`{"status":"ready","database":"ok"}`), and catalog returned **HTTP 200**. The catalog is empty (`items: []`). |
| Latest runtime flags | `DISABLE_CHECKOUT=false`, `COMMUNITY_FEATURES_ENABLED=true`, and `SELLER_VIDEO_UPLOADS_ENABLED=true`; authentication mode is email with Google offered as an additional option. |

The automated checks validate application behavior and schema/query compatibility; they do not replace production monitoring, privacy review, legal review, or an independent security assessment.

## Follow-up implementation: guided account setup

This post-release follow-up is deployed to production. It adds a resumable two-step setup for newly verified or otherwise incomplete accounts across email/password, Google sign-in, and email one-time-code authentication:

- Required display name, unique username, and Tamil Nadu district; optional short bio and private account photo.
- A clear privacy notice explains that the selected district appears on the public profile and community profiles/posts are public.
- Sign-in choices are explicitly labeled **Log in to existing account** and **Create a new account**. A single **Continue with Google** action handles both cases: existing members log in, and new members proceed through the same profile setup. Email OTP remains an optional passwordless route, labeled **Email me a one-time sign-in code**.
- Seller signups complete the profile and then land at the existing seller application. The shop name chosen during Google seller setup is saved to the seller profile. Shopper profiles receive a green Shopper Member badge and a protected action to start a seller application without creating duplicate seller memberships.
- `0023_account_profile_setup.sql` stores setup completion and backfills previously verified accounts so existing members are not unexpectedly forced through onboarding.
- Migration `0023_account_profile_setup.sql` is applied to production. At that follow-up, **74 tests passed, 0 failed**, the Pages build and migration-chain verification passed, and the storefront/readiness/catalog/category/district endpoints returned HTTP 200.

## Post-release follow-up: public shops, sign-in, and account access

The latest follow-up is deployed at the URL shown above:

- Sellers can share a public shop page at `https://store.makelifeeasy.co.in/#shop/<slug>`. The page is rendered from public seller data and approved active listings; the public API does not expose seller phone or email. A QR code is generated locally in the browser, can be downloaded, and can be printed as a shop flyer without sending the URL to a QR vendor.
- Account setup can be dismissed and resumed from the in-app reminder. Entered text is held in page memory only; it is not a durable draft across reloads, and a selected image must be selected again after closing setup.
- The application account form is the first authentication method: existing members enter username and password; new members provide name, unique username, email, and password. **Continue with Google** is placed after the app form and recovery/code actions in both sign-in and signup modes.
- Sign-in uses consistent **Sign in**, **Create account**, and **seller** wording. A top-right account menu exposes Profile and Sign out across the app. The seller-specific prompt says “Sign in to message this seller.”
- Google Identity Services initialization is performed once per page, avoiding repeated-initialization warnings when the button is refreshed. OAuth origin configuration is separate; the operator later confirmed a successful Google sign-in on production.
- The Google sign-in control uses a standard, non-personalized button and a stacked layout so a previously used Google account name is not displayed on the Product Store signed-out screen. Product Store logout also disables Google automatic account selection; it does not sign the user out of Google itself.

**OAuth verification note:** an earlier browser check on `https://store.makelifeeasy.co.in` returned “The given origin is not allowed for the given client ID.” The operator later confirmed a successful Google sign-in on production. Retest after OAuth/client changes; the Pages preview origin may remain unauthorized unless separately configured.

At the 23 October follow-up recorded here, production had **no products and no active seller listings**. The current public Sankar seller page and its available listing are verified in the 27 October production update at the top of this report.

Historical follow-up verification: **76 tests passed, 0 failed** at that earlier point; the current deployment's 95-test result is recorded at the top of this report.

## Historical 1.0.0 production release record

The following records describe the earlier production rollout. They are not the latest deployment snapshot; refer to the current pilot update at the beginning of this report.

**Production branch:** `production`

**Custom domain:** https://store.makelifeeasy.co.in

The release is pushed to the production branch and active. Production D1 migrations `0024`–`0026` are applied. `PERSONAL_DATA_KEY` and the least-privilege Cloudflare D1 reporting token are configured as encrypted secrets; the operator confirmed secure backup of the encryption key. The superadmin personal-data backfill ran successfully. Count-only checks confirmed **0 pending legacy account emails, 0 order delivery records, and 0 seller business addresses**.

Automated validation: **84 tests passed, 0 failed**; JavaScript syntax checks, migration-chain verification through `0026`, `git diff --check`, and the production Pages build passed. The build emits the existing duplicate translation-key warning at [app.js](../../app.js) lines 516 and 549.

Production smoke checks: health live/ready, categories, and catalog returned HTTP 200; the catalog is empty. Browser review confirmed application-password/email-code sign-in and no Google sign-in option. The Google API returned HTTP 410 as configured. The superadmin Cloudflare D1/R2 usage panel loaded. `DISABLE_CHECKOUT=false` is present in the deployed runtime configuration.

**Remaining acceptance limits:** The empty production catalog prevented a live COD order, seller-profile/QR test, and end-to-end order-notification test. Production email and phone OTP delivery have not been independently verified; a successful provider/API response does not prove inbox or handset delivery. Cloudflare size reporting is on-demand and not a billing meter or quota editor. This is encryption at rest; authorized application services can decrypt data when needed. No independent security audit or certification was performed.

## Operational follow-up

1. Monitor R2 usage and failed media uploads as the community grows; pilot limits are application limits, not a guarantee of available storage.
2. Review community reports and seller activity regularly. Featured ranking is activity-based and should not be presented as an endorsement.
3. Re-run the test suite and migration verification before any future schema or upload-policy change.
4. Obtain qualified legal review of the privacy notice and release obligations before broader commercial expansion.
