# Marketplace build and launch status

## Implemented in this workspace

- The community pilot is enabled in production after migration `0014_tamil_nadu_community.sql` was applied. It includes signed-in district/Tamil Nadu ideas feeds, photo attachments, likes/reposts, reporting/blocking and unblock controls, an administrator report queue, verified-account product likes, seller/innovator engagement leaderboards, and a People & boards page with district and statewide seller/shopper recommendations. Shopper-to-shopper follows are separate from seller follows. Engagement points describe activity, not product quality or trustworthiness.
- Seller chat creation is restricted to signed-in buyers who follow the approved seller; the API also rechecks the follow relationship for buyer conversation reads and messages. Messages display followed sellers and score-ranked seller/shopper suggestions. Existing sellers can reply. Chat remains subject to the documented pilot protocol limitations.

- Public product and category catalog backed by Cloudflare D1.
- Google sign-in, user profiles, structured seller applications, seller approval, and product publishing.
- Seller applications collect business name/type, contact phone, address, district, product categories, business description, and policy acknowledgement. PAN, GSTIN, bank details, and identity documents are not collected.
- Superadmins can search active email-verified users by name/email and grant or revoke individual admin roles. Role changes are audited; superadmin roles are never granted by the employee workflow.
- Seller photo/video upload code is restricted to approved sellers, but storage is not configured in production or preview yet. Until an R2 bucket is configured, upload/read endpoints return 503 and media publishing is unavailable. When enabled, supported formats are JPEG/PNG/WebP photos (up to 10 MB) and MP4/WebM videos (up to 40 MB).
- The free seller package is the launch package. Paid marketing packages are displayed as coming soon and are not purchasable.
- Seller product creation includes opening stock; sellers can update their listed price and available stock.
- Bag and checkout for signed-in buyers, with seller-verified pricing and address validation.
- The shopping bag survives page reloads, supports removing individual units, and drops products that are no longer in the live catalog.
- Orders and item price/name snapshots in D1; buyers can retrieve their orders through `GET /api/v1/orders`.
- Inventory is reserved atomically when order items are inserted; an out-of-stock condition aborts the D1 batch. A buyer can cancel a pending placed order, which restores reserved stock.
- Seller order list through `GET /api/v1/seller/orders` and guarded status changes from placed to accepted, packed, shipped, and delivered.
- Buyer and seller order screens in the account area, with pending-order cancellation and seller fulfillment controls.
- Sellers can decline a newly placed order before accepting it; the reservation is released.
- D1-backed saved products and followed shops, available through the existing storefront controls.
- Cash-on-delivery and UPI-on-delivery are recorded as collection methods. The app does not collect or verify money online. When online checkout is integrated, Google Pay will be the only online option.
- Seller order access is limited to active, approved seller accounts with an active owner membership. Admin seller review requires the manually assigned `admin` account type; public signup and Google sign-in cannot grant it.
- Production Pages/D1 supports Google and email/password sign-in, with 600,000-round PBKDF2-SHA-256 password hashes, verified-email gating, expiring single-use recovery tokens, and session revocation after password reset. The local, not-yet-deployed OTP sign-in flow sends six-digit codes to verified email accounts; codes expire after 10 minutes, are single-use, and have attempt and request limits. Resend sender domain `makelifeasy.co.in` is verified, the `RESEND_API_KEY` production secret is present, and the sender is `MakeLifeEasy <info@makelifeeasy.co.in>`. End-to-end signup, verification, login, OTP, and recovery still need a real mailbox check after deployment; do not claim email delivery was verified until that succeeds.
- Public usernames are user-selected, case-insensitively unique, and checked for availability during signup and profile editing; taken names offer an available suggestion. Existing accounts receive stable, editable handles. Handles distinguish profiles but do not prove identity or prevent impersonation on their own; verified email/phone and existing signup safeguards remain separate controls.
- New Google accounts receive a profile setup step after Google confirms the email. It collects shopper/seller choice, display name, district, and (for sellers) shop name; seller approval remains required before listing products.
- Email/password signup sends a six-digit email verification code. Sign-in is enabled only after OTP verification. Codes are stored as hashes, expire after 10 minutes, are single-use, and have request and attempt limits. Migration `0009_email_verification_otp.sql` is required before deploying this flow.
- Phone-only buyer and seller signup/login with Twilio Verify SMS OTP is implemented locally. Options remain hidden unless the three Twilio production secrets are configured. Migration `0010_phone_accounts.sql` is pending production; see [PHONE_OTP_SETUP.md](./PHONE_OTP_SETUP.md). SMS has not been configured or delivery-tested.
- Admin and superadmin roles are never self-selected during signup. Admins review completed seller applications; superadmins also manage employee admin access. The initial superadmin remains a one-time, verified-account bootstrap by a trusted operator. Product moderation, payment, and delivery operations pages are still outstanding. See [RBAC_ACCESS_GUIDE.md](./RBAC_ACCESS_GUIDE.md).
- Browser-side encrypted chat scaffolding: users create a P-256 chat key in the browser, store only its passphrase-wrapped backup with the public key, and send AES-GCM ciphertext through D1-backed chat endpoints. The private key is held in memory after unlock and cleared on sign-out.

Production migrations `0008_email_sign_in_codes.sql`, `0009_email_verification_otp.sql`, and `0015_unique_usernames.sql` have been applied. They support separate hashed OTP challenges for sign-in and signup email verification, plus case-insensitively unique user handles. The UI obtains the final order amount from the server response.

## Launch blockers for a complete marketplace

This is a pilot implementation, not a complete production marketplace. The order write path needs concurrency and failure testing before public sales. The following systems also need implementation and operational setup:

- Google Pay online checkout, server-side payment verification, refunds, reconciliation, and seller settlement. See [GOOGLE_PAY_ONLINE_CHECKOUT.md](./GOOGLE_PAY_ONLINE_CHECKOUT.md) for merchant prerequisites and the verification plan.
- Durable inventory reservations, cancellation/refund policies, tax and invoice rules, and seller payout records.
- Address book, shipping rate/coverage, delivery partner integration, tracking, and proof of delivery.
- Product moderation beyond seller application review and listing media checks.
- Production rollout of encrypted buyer/seller messaging: apply migration `0005_e2ee_chat.sql`, verify multi-user flows, and complete a focused security review. The current browser implementation uses long-lived ECDH keys and does not provide forward secrecy, key verification, multi-device sync, or administrator recovery. Do not describe it as a fully audited secure messaging system.
- Paid seller subscription/marketing packages, package billing, and promotion analytics. Only the free launch package is available.
- Seller order dashboard UI, buyer order tracking UI, customer support and dispute workflows, notifications, and admin controls.
- Privacy/data retention review, abuse controls, backups/restore rehearsal, monitoring/alerts, load and security review, and end-to-end release verification. Public security copy now describes implemented protections and does not claim the service is fully E2EE, India-only hosted, or independently certified as India's safest marketplace.
- Verify email signup, verification, login, and account recovery with real addresses, and measure password-hash performance against Cloudflare runtime limits.
- App Store packaging, Apple developer account configuration, privacy disclosures, screenshots, and review submission if iOS distribution remains in scope.

## Deployment boundary

### Current production pilot status (2026-10-23)

- Production deployment `9817f09` is active on the `production` branch. The live runtime reports `COMMUNITY_FEATURES_ENABLED=true` and `DISABLE_CHECKOUT=false`.
- Migration `0014_tamil_nadu_community.sql` is applied. Live health and product-catalog endpoints return HTTP 200; the catalog currently has no published products.
- People & boards and Messages are visible in production. District and Tamil Nadu leaderboards render for sellers and idea-making shoppers; recommendations will populate as accounts earn community activity.
- `SIGNUP_USER_LIMIT=50` remains configured. Checkout is available for cash-on-delivery and UPI-on-delivery; online payment collection is not enabled.

The current release is deployed from the `production` branch. Email/password and email OTP sign-in are enabled, and Google profile setup after first sign-in is deployed. Email/password signup OTP verification is implemented locally and ready to deploy; migration `0009` is applied.

On 2026-10-22, production D1 `productstoretn-production` was inspected. Its existing base tables matched migration `0001`, but its migration ledger was empty. A schema-only export was used to rehearse migrations `0001` through `0007` against the live schema in isolated SQLite; all passed. Cloudflare D1 Time Travel provided pre-migration bookmarks. Migrations `0001` through `0007` were applied, followed by `0008_email_sign_in_codes.sql` and `0009_email_verification_otp.sql`. Signup OTP API code is not yet deployed. `/api/v1/health/ready` returned 200 after database changes.

Payment, mail, storage, and logistics integrations still require provider setup. Do not advertise online payments, email/password signup, encrypted chat, seller subscriptions, or managed delivery until the corresponding code is deployed, configured, and verified.

## Order API

`POST /api/v1/orders` requires a signed-in buyer, same-origin request, and CSRF token. The request contains `items` (`product_id`, `quantity`), `address` (`name`, `phone`, `line`, `district`, `postal_code`), and `payment_method` (`cash_on_delivery` or `upi_on_delivery`). Checkout is limited to one seller per order. Prices are read from D1; client totals are not trusted. Apply migration `0003_inventory_reservations.sql` to enable atomic stock reservation and cancellation release.

`GET /api/v1/orders` returns the signed-in buyer's orders. `GET /api/v1/seller/orders` returns orders for the seller account. `PATCH /api/v1/seller/orders/{id}/status` accepts the next seller fulfillment status only. Shopper preferences are exposed through `GET /api/v1/users/me/preferences` and `PUT`/`DELETE` `/api/v1/users/me/saved/{product_id}` or `/api/v1/users/me/following/{seller_id}`.

`POST /api/v1/orders/{id}/cancel` allows the buyer to cancel an unpaid order while it is still `placed`. `POST /api/v1/seller/orders/{id}/cancel` lets the seller decline before acceptance. Both paths release the reserved stock. Once the seller accepts an order, cancellation requires contacting the seller; an admin refund/dispute workflow is not implemented.

## Verification performed

- `npm run test:pages`: 44 tests pass, including browser crypto round trips, community leaderboards and follows, chat follow enforcement, OTP checks, shopper/admin separation, approved seller ownership, and seller order access controls.
- `npm run build:pages`: passes with the production community flag enabled.
- Production activation smoke check on 2026-10-23: deployment `9817f09` is active; the runtime reports community enabled and checkout not disabled. `/api/v1/health/ready` and `/api/v1/products` return HTTP 200. Browser checks confirmed People & boards and Messages navigation and district/statewide leaderboard sections; the catalog and rankings are empty pending published products and community activity.
- Production migration rehearsal and apply on 2026-10-22: migrations `0001` through `0007` passed against the exported production schema, then `0008_email_sign_in_codes.sql` was applied to production. D1 Time Travel supplied a pre-migration recovery bookmark. A full D1 SQL export was restored into isolated in-memory SQLite; `PRAGMA integrity_check` returned `ok`, and the temporary data export was deleted. D1's in-place Time Travel restore has not been run as a drill.
- The Python/PostgreSQL test suite was not run successfully in this environment: SQLAlchemy is not installed, and its configured PostgreSQL service is not running here.

These checks do not replace payment sandbox testing, live buyer/seller journey testing, full-data restore rehearsal, or operational/security review.

An initial GitHub Actions quality workflow and disposable SQLite migration check have been added in this branch. The workflow will run after the changes are pushed; it has not run on GitHub yet. Operational setup and remaining external release gates are tracked in [LAUNCH_OPERATIONS_RUNBOOK.md](./LAUNCH_OPERATIONS_RUNBOOK.md).
