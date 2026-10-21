# MakeLifeEasy Product Store UI

Static, responsive frontend for the Product Store. This branch contains UI assets and API integration hooks; it has no application server, filesystem data store, browser persistence, or password handling.

## Local preview

Requires Node.js for the static build helper.

```sh
npm run build:pages
```

Serve the generated `dist` directory with any static web server. Set `API_BASE_URL` in the build environment to configure the backend origin; leave it unset to preview the UI with in-memory sample catalog data. Nothing entered in the UI is saved between page loads.

## Backend integration

See [ProductStore_Backend_API_Handoff.md](./ProductStore_Backend_API_Handoff.md) for the route expectations and payload notes, [BACKEND_IMPLEMENTATION_GUIDE.md](./BACKEND_IMPLEMENTATION_GUIDE.md) for the Python/PostgreSQL project structure and deployment guidance, [PRODUCTION_TESTING_GUIDE.md](./PRODUCTION_TESTING_GUIDE.md) for the release and operational test process, [PRODUCT_LAUNCH_MARKETING_RELIABILITY_GUIDE.md](./PRODUCT_LAUNCH_MARKETING_RELIABILITY_GUIDE.md) for phased marketing, technical standards, reliability, and collaboration practices, and [D1_ENCRYPTION_AND_CLOUDFLARE_SECRETS.md](./D1_ENCRYPTION_AND_CLOUDFLARE_SECRETS.md) for D1 encryption, E2EE scope, and Cloudflare runtime secret setup.

The Python/PostgreSQL backend scaffold is in `backend/`; the deployed Pages API currently uses Cloudflare D1 in `functions/api/v1/[[path]].js`. Migration `0002_marketplace_orders.sql` adds a first pay-at-delivery order flow. Google Pay is the planned sole online payment option; see [GOOGLE_PAY_ONLINE_CHECKOUT.md](./GOOGLE_PAY_ONLINE_CHECKOUT.md) for setup requirements. See [MARKETPLACE_LAUNCH_STATUS.md](./MARKETPLACE_LAUNCH_STATUS.md) for the implemented scope and the work that still blocks a complete public launch.
