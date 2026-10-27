# ProductStore TN release documents

This folder contains the operating and engineering references for the ProductStore TN production pilot. The site is running in production, but ProductStore TN 1.0.0 has not been formally signed off. This documentation is not a security certification, legal opinion, or claim that every authenticated workflow has received production end-to-end testing.

## Latest production application-code release

- Storefront: <https://store.makelifeeasy.co.in>
- Wrangler Pages deployment: <https://e7c32444.productstoretn-mvp.pages.dev>
- Application source commit: `2be2982` on `production`
- Production D1 schema: migration `0031_seller_shop_media_galleries.sql` is applied; Wrangler reports no migrations pending.
- Automated Pages tests: **104 passed, 0 failed**. The production-configured build, JavaScript syntax checks, full SQLite migration-chain check, and `git diff --check` passed.
- Both the Pages deployment URL and custom domain return readiness `{"status":"ready","database":"ok"}`. The custom domain and deployment runtime configs confirm email authentication, COD checkout, community features, and seller video uploads are enabled.
- The public Sankar shop page rendered at desktop width 1440px and mobile width 390px without horizontal overflow. It contains one product and two separately published video posts, shown in the Reels section; the shop-gallery API currently has no uploaded gallery items for this seller.
- Approved sellers without shop-level photos/videos now see a shop setup reminder in their profile and My Shop. The public seller gallery endpoint returned HTTP 401 without authentication. Authenticated seller gallery management and upload/replace/delete operations remain unverified because no authorized seller test account was available.
- Checkout is cash-on-delivery only. Service-stored messages are readable by the marketplace service and are not end-to-end encrypted.

The deployment is a production pilot, not a final launch sign-off. Recheck current configuration and deployment status before operational use. Never put provider secrets, personal credentials, or customer information in these documents.

## Recommended reading order

1. [Operator FAQ and release handover](./ProductStore-TN-Operator-FAQ-and-Release-Handover.md) — deployment facts, settings, and operating questions.
2. [Feature, testing, and security report](./ProductStore-TN-1.0.0-Release-Feature-Security-Testing-Report.md) — behavior, current verification evidence, and known limits.
3. [Product features and user stories](./PRODUCT-FEATURES-AND-USER-STORIES.md) — role responsibilities, acceptance criteria, and feature traceability.
4. [Seller shop media guide and recommendations](./SELLER-SHOP-MEDIA-GUIDE.md) — current seller gallery, product-photo, post/reel behavior, and instructions for existing uploads.
5. [UML system models](./UML-SYSTEM-MODELS.md) — product context, components, domain, sequences, and state machines.
6. [End-to-end architecture](./END-TO-END-ARCHITECTURE.md) — request flow, integrations, and implementation boundaries.
7. [Zero Trust and security posture](./ZERO-TRUST-AND-SECURITY.md) — implemented controls and operational responsibilities.
8. [Pilot capacity](./PILOT-CAPACITY.md) — enforced quotas and storage caveats.
9. [Worldwide release checklist](./WORLDWIDE-RELEASE-CHECKLIST.md) — future expansion checks; not a sign-off for the current pilot.
10. [Deployment and secrets guide](./RELEASE-DEPLOYMENT-GUIDE.md) — Cloudflare setup, migrations, deployment, and acceptance checks.

## Current application behavior

Shop followers are reachable from the public shop's follower count and the seller's My Shop follower metric. The follower list is paginated and its public entries link to the member's public profile or shop. The desktop sidebar keeps Following, profile, notifications, and Saved picks in the main navigation, with only Deliver with us under More. On narrow phones, Discover, Explore, Innovate, Messages, and More remain in the bottom navigation; Following, profile, notifications, saved picks, Deliver with us, and the role-appropriate seller workspace move into More when they do not fit. English/Tamil labels and the light/dark appearance adapt to phone layouts. Seller flyers use a smaller, wrapping shop name, a scan instruction, and a restrained MakeLifeEasy mark.

Shopper saved picks are server-loaded and shopper-only. Delivery-work applications have a submitted/reviewed status and administrator review; they do not create a separate delivery account role. Administrators can set announcement expiry, inspect delivery/read counts, and disable campaigns. Community posts are hidden automatically after more than ten open reports, with alerts for active administrators and superadministrators, and remain subject to moderator review. Sellers without shop-level photos/videos see a reminder beside their profile checklist and in My Shop until they add at least one shop-level item.

Approved sellers can manage ordered shop-video and shop-photo galleries and add ordered extra photos to active products. Community photo posts can contain up to five images; video posts remain individual reels. Sellers can edit post captions and delete unwanted posts, including earlier duplicate posts.

See the handover and feature report for the limitations of the latest production verification. Do not describe the application as fully tested across authenticated production roles until those flows have been tested with authorized test accounts.
