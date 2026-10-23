# MakeLifeEasy Product Store UI

Responsive frontend for the Product Store. Production runs on Cloudflare Pages with Pages Functions, D1, and R2; a local UI-only preview can use in-memory sample catalog data when no API base is configured.

The home page and primary sign-in/sign-up screens support English and Tamil through the language switch in the top bar. These fixed interface translations live in the frontend dictionary and the selection is saved in the browser; a database language table is not needed for the current pilot.

## Local preview

Requires Node.js for the static build helper.

```sh
npm run build:pages
```

Serve the generated `dist` directory with any static web server. Set `API_BASE_URL` in the build environment to configure the backend origin; leave it unset to preview the UI with in-memory sample catalog data. Nothing entered in the UI is saved between page loads.

## Backend integration

See [ProductStore_Backend_API_Handoff.md](./ProductStore_Backend_API_Handoff.md) for the route expectations and payload notes, [BACKEND_IMPLEMENTATION_GUIDE.md](./BACKEND_IMPLEMENTATION_GUIDE.md) for the Python/PostgreSQL project structure and deployment guidance, [PRODUCTION_TESTING_GUIDE.md](./PRODUCTION_TESTING_GUIDE.md) for the release and operational test process, [PRODUCT_LAUNCH_MARKETING_RELIABILITY_GUIDE.md](./PRODUCT_LAUNCH_MARKETING_RELIABILITY_GUIDE.md) for phased marketing, technical standards, reliability, and collaboration practices, and [D1_ENCRYPTION_AND_CLOUDFLARE_SECRETS.md](./D1_ENCRYPTION_AND_CLOUDFLARE_SECRETS.md) for D1 encryption, E2EE scope, and Cloudflare runtime secret setup.

The Python/PostgreSQL backend scaffold is in `backend/`; it is not the deployed production API. The deployed Pages API uses Cloudflare D1 in `functions/api/v1/[[path]].js`. Checkout currently records orders for cash or UPI payment at delivery; the platform does not process online payments. Google Pay remains a planned integration; see [GOOGLE_PAY_ONLINE_CHECKOUT.md](./GOOGLE_PAY_ONLINE_CHECKOUT.md) for setup requirements and [MARKETPLACE_LAUNCH_STATUS.md](./MARKETPLACE_LAUNCH_STATUS.md) for current launch readiness.

Operational references for this research pilot are in [`final-documents/`](./final-documents/): [pilot capacity](./final-documents/PILOT-CAPACITY.md), [Zero Trust and security posture](./final-documents/ZERO-TRUST-AND-SECURITY.md), [worldwide release checklist](./final-documents/WORLDWIDE-RELEASE-CHECKLIST.md), and [end-to-end architecture](./final-documents/END-TO-END-ARCHITECTURE.md).
