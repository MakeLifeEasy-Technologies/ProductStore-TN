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
- Privacy/data retention review, abuse controls, backups/restore rehearsal, monitoring/alerts, load and security review, and end-to-end release verification.
- App Store packaging, Apple developer account configuration, privacy disclosures, screenshots, and review submission if iOS distribution remains in scope.

## Deployment boundary

The encrypted-chat branch is deployed to Cloudflare Pages Preview at [feature/e2ee-chat](https://feature-e2ee-chat.productstoretn-mvp.pages.dev/); its separate preview D1 has migrations `0001` through `0005`. The production branch and production D1 have not been changed by this chat rollout. Production D1 currently has only the initial `0001` schema, so apply and verify migrations `0002` through `0005` in a planned production release before merging/deploying code that uses those tables. Payment, mail, storage, and logistics integrations still require provider setup. Do not advertise online payments or managed delivery until implemented and verified.

## Order API

`POST /api/v1/orders` requires a signed-in buyer, same-origin request, and CSRF token. The request contains `items` (`product_id`, `quantity`), `address` (`name`, `phone`, `line`, `district`, `postal_code`), and `payment_method` (`cash_on_delivery` or `upi_on_delivery`). Checkout is limited to one seller per order. Prices are read from D1; client totals are not trusted. Apply migration `0003_inventory_reservations.sql` to enable atomic stock reservation and cancellation release.

`GET /api/v1/orders` returns the signed-in buyer's orders. `GET /api/v1/seller/orders` returns orders for the seller account. `PATCH /api/v1/seller/orders/{id}/status` accepts the next seller fulfillment status only. Shopper preferences are exposed through `GET /api/v1/users/me/preferences` and `PUT`/`DELETE` `/api/v1/users/me/saved/{product_id}` or `/api/v1/users/me/following/{seller_id}`.

`POST /api/v1/orders/{id}/cancel` allows the buyer to cancel an unpaid order while it is still `placed`. `POST /api/v1/seller/orders/{id}/cancel` lets the seller decline before acceptance. Both paths release the reserved stock. Once the seller accepts an order, cancellation requires contacting the seller; an admin refund/dispute workflow is not implemented.

## Verification performed

- `npm run test:pages`: 7 tests pass, including browser crypto round trips, anonymous route checks, shopper/admin separation, approved seller ownership, and seller order access being denied to suspended or non-owner memberships.
- `npm run build:pages`: passes.
- Cloudflare Pages Preview deployment `6545348` is active. Preview `/api/v1/health/ready` returns 200; chat-key and conversation APIs return 401 without a session, as expected. The browser sign-in and two-real-account encrypted chat journey still needs manual verification.
- Live smoke check on 2026-10-22: `https://store.makelifeeasy.co.in/` returned HTTP 200; `/api/v1/health/ready`, `/api/v1/products`, and `/api/v1/categories` returned HTTP 200 and D1 readiness. The live catalog returned zero products and eight categories.
- The Python/PostgreSQL test suite was not run successfully in this environment: SQLAlchemy is not installed, and its configured PostgreSQL service is not running here.

These checks do not replace payment sandbox testing, live buyer/seller journey testing, migration/restore rehearsal, or operational/security review.
