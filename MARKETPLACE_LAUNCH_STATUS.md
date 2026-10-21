# Marketplace build and launch status

## Implemented in this workspace

- Public product and category catalog backed by Cloudflare D1.
- Google sign-in, user profiles, seller applications, seller approval, and product publishing.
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
- The production Pages/D1 login supports Google only. The separate Python/PostgreSQL backend contains email/password signup, Argon2id password hashing, email verification, and password recovery, but it is not connected to the production Pages/D1 API.
- The feature branch now adds Pages/D1 email/password signup and login alongside Google, with 600,000-round PBKDF2-SHA-256 hashes, verified-email gating, expiring single-use recovery tokens, and session revocation after password reset. Apply migration `0006_password_auth.sql` and configure a verified Resend sender before using it. Production remains Google-only until the email provider is configured and password-hash performance is verified against the Cloudflare runtime limits.
- Admin and superadmin roles are never self-selected during signup. The admin page reviews seller applications; the superadmin role is manually bootstrapped in D1 by a trusted operator and currently shares those admin tools. Full user, product moderation, audit, payment, and delivery operations pages are still outstanding. See [RBAC_ACCESS_GUIDE.md](./RBAC_ACCESS_GUIDE.md).
- Browser-side encrypted chat scaffolding: users create a P-256 chat key in the browser, store only its passphrase-wrapped backup with the public key, and send AES-GCM ciphertext through D1-backed chat endpoints. The private key is held in memory after unlock and cleared on sign-out.

Apply D1 migrations in numeric order before deploying this version. `0002_marketplace_orders.sql` adds order tables, `0003_inventory_reservations.sql` installs stock reservation triggers, `0004_shopper_preferences.sql` adds saved products and followed shops, and `0005_e2ee_chat.sql` adds encrypted chat keys, conversations, and ciphertext messages. The UI obtains the final order amount from the server response.

## Launch blockers for a complete marketplace

This is a pilot implementation, not a complete production marketplace. The order write path needs concurrency and failure testing before public sales. The following systems also need implementation and operational setup:

- Google Pay online checkout, server-side payment verification, refunds, reconciliation, and seller settlement. See [GOOGLE_PAY_ONLINE_CHECKOUT.md](./GOOGLE_PAY_ONLINE_CHECKOUT.md) for merchant prerequisites and the verification plan.
- Durable inventory reservations, cancellation/refund policies, tax and invoice rules, and seller payout records.
- Address book, shipping rate/coverage, delivery partner integration, tracking, and proof of delivery.
- Product image uploads and moderation using managed object storage; current listing media is an HTTPS URL.
- Production rollout of encrypted buyer/seller messaging: apply migration `0005_e2ee_chat.sql`, verify multi-user flows, and complete a focused security review. The current browser implementation uses long-lived ECDH keys and does not provide forward secrecy, key verification, multi-device sync, or administrator recovery. Do not describe it as a fully audited secure messaging system.
- Published, purchasable seller subscription plans. Plan cards and plan selection only work in the local UI preview; production pricing and billing are intentionally unavailable.
- Seller order dashboard UI, buyer order tracking UI, customer support and dispute workflows, notifications, and admin controls.
- Privacy/data retention review, abuse controls, backups/restore rehearsal, monitoring/alerts, load and security review, and end-to-end release verification. Public security copy now describes implemented protections and does not claim the service is fully E2EE, India-only hosted, or independently certified as India's safest marketplace.
- Configure account email delivery (`RESEND_API_KEY` secret and verified `AUTH_EMAIL_FROM` variable), then test signup, verification, login, account recovery, Google linking, and rate-limit behavior with real addresses before enabling password accounts in production.
- App Store packaging, Apple developer account configuration, privacy disclosures, screenshots, and review submission if iOS distribution remains in scope.

## Deployment boundary

The encrypted-chat branch has a Pages Preview deployment, but the current uncommitted workspace changes are not included in it. The production Pages deployment still runs commit `b68c181` on branch `production`.

On 2026-10-22, production D1 `productstoretn-production` was inspected read-only. Its existing base tables matched migration `0001`, but its migration ledger was empty. A schema-only export was used to rehearse migrations `0001` through `0007` against the live schema in an isolated in-memory SQLite database; all seven passed. Cloudflare D1 Time Travel provided a pre-migration bookmark. Migrations `0001` through `0007` were then applied to production, and Wrangler now reports no pending migrations. Production Pages code was not deployed or changed. `/api/v1/health/ready` returned 200 afterward, and anonymous chat-key access returned 404 because chat routes are not part of the current production deployment.

Payment, mail, storage, and logistics integrations still require provider setup. Do not advertise online payments, email/password signup, encrypted chat, seller subscriptions, or managed delivery until the corresponding code is deployed, configured, and verified.

## Order API

`POST /api/v1/orders` requires a signed-in buyer, same-origin request, and CSRF token. The request contains `items` (`product_id`, `quantity`), `address` (`name`, `phone`, `line`, `district`, `postal_code`), and `payment_method` (`cash_on_delivery` or `upi_on_delivery`). Checkout is limited to one seller per order. Prices are read from D1; client totals are not trusted. Apply migration `0003_inventory_reservations.sql` to enable atomic stock reservation and cancellation release.

`GET /api/v1/orders` returns the signed-in buyer's orders. `GET /api/v1/seller/orders` returns orders for the seller account. `PATCH /api/v1/seller/orders/{id}/status` accepts the next seller fulfillment status only. Shopper preferences are exposed through `GET /api/v1/users/me/preferences` and `PUT`/`DELETE` `/api/v1/users/me/saved/{product_id}` or `/api/v1/users/me/following/{seller_id}`.

`POST /api/v1/orders/{id}/cancel` allows the buyer to cancel an unpaid order while it is still `placed`. `POST /api/v1/seller/orders/{id}/cancel` lets the seller decline before acceptance. Both paths release the reserved stock. Once the seller accepts an order, cancellation requires contacting the seller; an admin refund/dispute workflow is not implemented.

## Verification performed

- `npm run test:pages`: 8 tests pass, including browser crypto round trips, anonymous route checks, shopper/admin separation, approved seller ownership, seller order access being denied to suspended or non-owner memberships, and password signup failing closed without email delivery configuration.
- `npm run build:pages`: passes.
- Production migration rehearsal and apply on 2026-10-22: all seven migrations passed against the exported production schema; Wrangler applied all seven to production and reports no remaining migrations. D1 Time Travel supplied a pre-migration recovery bookmark. A full D1 SQL export was restored into an isolated in-memory SQLite database; `PRAGMA integrity_check` returned `ok`, the seven migration records and expected tables were present, and the temporary data export was deleted. D1's in-place Time Travel restore has not been run as a drill.
- Live smoke check on 2026-10-22 before and after migrations: `https://store.makelifeeasy.co.in/` returned HTTP 200; `/api/v1/health/ready` and `/api/v1/products` returned HTTP 200. The catalog returned zero products. Anonymous `/api/v1/chat/keys/me` returned 404, confirming chat API is not deployed in production.
- The current Pages preview deployment is commit `a06e23b`; the current uncommitted authentication, RBAC, and branding edits are not in that deployment.
- The Python/PostgreSQL test suite was not run successfully in this environment: SQLAlchemy is not installed, and its configured PostgreSQL service is not running here.

These checks do not replace payment sandbox testing, live buyer/seller journey testing, full-data restore rehearsal, or operational/security review.

An initial GitHub Actions quality workflow and disposable SQLite migration check have been added in this branch. The workflow will run after the changes are pushed; it has not run on GitHub yet. Operational setup and remaining external release gates are tracked in [LAUNCH_OPERATIONS_RUNBOOK.md](./LAUNCH_OPERATIONS_RUNBOOK.md).
