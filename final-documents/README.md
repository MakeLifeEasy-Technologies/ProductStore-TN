# ProductStore TN release documents

This folder contains the operating and engineering references for the ProductStore TN production pilot. The site is running in production, but ProductStore TN 1.0.0 has not been formally signed off. This documentation is not a security certification, legal opinion, or claim that every authenticated workflow has received production end-to-end testing.

## Latest production application-code release

- Storefront: <https://store.makelifeeasy.co.in>
- Wrangler Pages deployment: <https://71dd4328.productstoretn-mvp.pages.dev>
- Application source commit: `c268490` on `production`
- Cloudflare also serves documentation-only follow-up commits from `production`; those commits do not change the deployed application assets or D1 schema.
- Production D1 schema: migrations through `0029_category_tamil_labels.sql` are applied. This deployment required no database migration.
- Automated Pages tests: **95 passed, 0 failed**. The production-configured build, JavaScript syntax checks, and `git diff --check` passed.
- Live readiness returned `{"status":"ready","database":"ok"}`; the category endpoint returned eight active English/Tamil categories.
- Live browser checks covered nine guest-accessible route views at 320, 360, 390, and 430px in light theme, plus 320px in dark theme and Tamil/dark theme; all 54 route/viewport checks had no horizontal document overflow.
- The production catalog had no active products or seller listings at this check. Authenticated seller, admin, and order workflows, a live follower list, and a physical QR scan could not be verified without appropriate accounts and live listings.
- Checkout is cash-on-delivery only. Service-stored messages are readable by the marketplace service and are not end-to-end encrypted.

The deployment is a production pilot, not a final launch sign-off. Recheck current configuration and deployment status before operational use. Never put provider secrets, personal credentials, or customer information in these documents.

## Recommended reading order

1. [Operator FAQ and release handover](./ProductStore-TN-Operator-FAQ-and-Release-Handover.md) — deployment facts, settings, and operating questions.
2. [Feature, testing, and security report](./ProductStore-TN-1.0.0-Release-Feature-Security-Testing-Report.md) — behavior, current verification evidence, and known limits.
3. [Product features and user stories](./PRODUCT-FEATURES-AND-USER-STORIES.md) — role responsibilities, acceptance criteria, and feature traceability.
4. [UML system models](./UML-SYSTEM-MODELS.md) — product context, components, domain, sequences, and state machines.
5. [End-to-end architecture](./END-TO-END-ARCHITECTURE.md) — request flow, integrations, and implementation boundaries.
6. [Zero Trust and security posture](./ZERO-TRUST-AND-SECURITY.md) — implemented controls and operational responsibilities.
7. [Pilot capacity](./PILOT-CAPACITY.md) — enforced quotas and storage caveats.
8. [Worldwide release checklist](./WORLDWIDE-RELEASE-CHECKLIST.md) — future expansion checks; not a sign-off for the current pilot.
9. [Deployment and secrets guide](./RELEASE-DEPLOYMENT-GUIDE.md) — Cloudflare setup, migrations, deployment, and acceptance checks.

## Current application behavior

Shop followers are reachable from the public shop's follower count and the seller's My Shop follower metric. The follower list is paginated and its public entries link to the member's public profile or shop. On narrow phones, Discover, Explore, Innovate, Messages, and More remain in the bottom navigation; Following, profile, notifications, saved picks, seller plans, delivery opportunities, and the role-appropriate seller workspace are available through More or the account menu. English/Tamil labels and the light/dark appearance adapt to phone layouts. Seller flyers use a smaller, wrapping shop name, a scan instruction, and a restrained MakeLifeEasy mark.

See the handover and feature report for the limitations of the latest production verification. Do not describe the application as fully tested across authenticated production roles until those flows have been tested with authorized test accounts.
