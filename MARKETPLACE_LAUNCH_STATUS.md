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

Apply D1 migrations in numeric order before deploying this version. `0002_marketplace_orders.sql` adds order tables, `0003_inventory_reservations.sql` installs stock reservation triggers, and `0004_shopper_preferences.sql` adds saved products and followed shops. The UI obtains the final order amount from the server response.

## Launch blockers for a complete marketplace

This is a pilot implementation, not a complete production marketplace. The order write path needs concurrency and failure testing before public sales. The following systems also need implementation and operational setup:

- Google Pay online checkout, server-side payment verification, refunds, reconciliation, and seller settlement. See [GOOGLE_PAY_ONLINE_CHECKOUT.md](./GOOGLE_PAY_ONLINE_CHECKOUT.md) for merchant prerequisites and the verification plan.
- Durable inventory reservations, cancellation/refund policies, tax and invoice rules, and seller payout records.
- Address book, shipping rate/coverage, delivery partner integration, tracking, and proof of delivery.
- Product image uploads and moderation using managed object storage; current listing media is an HTTPS URL.
- Persistent buyer/seller messaging; this remains unavailable in the production API.
- Seller order dashboard UI, buyer order tracking UI, customer support and dispute workflows, notifications, and admin controls.
- Privacy/data retention review, abuse controls, backups/restore rehearsal, monitoring/alerts, load and security review, and end-to-end release verification.
- App Store packaging, Apple developer account configuration, privacy disclosures, screenshots, and review submission if iOS distribution remains in scope.

## Deployment boundary

This change does not deploy to Cloudflare or publish to an app store. Deployment requires access to the connected Cloudflare Pages project and a controlled migration/release window. Payment, mail, storage, and logistics integrations require the relevant provider accounts and credentials. Do not advertise the service as accepting online payments or providing managed delivery until those features are implemented, configured, and verified.

## Order API

`POST /api/v1/orders` requires a signed-in buyer, same-origin request, and CSRF token. The request contains `items` (`product_id`, `quantity`), `address` (`name`, `phone`, `line`, `district`, `postal_code`), and `payment_method` (`cash_on_delivery` or `upi_on_delivery`). Checkout is limited to one seller per order. Prices are read from D1; client totals are not trusted. Apply migration `0003_inventory_reservations.sql` to enable atomic stock reservation and cancellation release.

`GET /api/v1/orders` returns the signed-in buyer's orders. `GET /api/v1/seller/orders` returns orders for the seller account. `PATCH /api/v1/seller/orders/{id}/status` accepts the next seller fulfillment status only. Shopper preferences are exposed through `GET /api/v1/users/me/preferences` and `PUT`/`DELETE` `/api/v1/users/me/saved/{product_id}` or `/api/v1/users/me/following/{seller_id}`.

`POST /api/v1/orders/{id}/cancel` allows the buyer to cancel an unpaid order while it is still `placed`. `POST /api/v1/seller/orders/{id}/cancel` lets the seller decline before acceptance. Both paths release the reserved stock. Once the seller accepts an order, cancellation requires contacting the seller; an admin refund/dispute workflow is not implemented.

## Verification performed

- `npm run test:pages`: 6 tests pass, including anonymous route checks, shopper/admin separation, approved seller ownership, and seller order access being denied to suspended or non-owner memberships.
- `npm run build:pages`: passes.
- Live smoke check on 2026-10-22: `https://store.makelifeeasy.co.in/` returned HTTP 200; `/api/v1/health/ready`, `/api/v1/products`, and `/api/v1/categories` returned HTTP 200 and D1 readiness. The live catalog returned zero products and eight categories.
- The Python/PostgreSQL test suite was not run successfully in this environment: SQLAlchemy is not installed, and its configured PostgreSQL service is not running here.

These checks do not replace payment sandbox testing, live buyer/seller journey testing, migration/restore rehearsal, or operational/security review.
