# MakeLifeEasy Product Store UI

Responsive frontend for the Product Store. Production runs on Cloudflare Pages with Pages Functions, D1, and R2; a local UI-only preview can use in-memory sample catalog data when no API base is configured.

The home page and primary sign-in/sign-up screens support English and Tamil through the language switch in the top bar. These fixed interface translations live in the frontend dictionary and the selection is saved in the browser; a database language table is not needed for the current pilot.

## Local preview

Requires Node.js for the static build helper.

```sh
npm run build:pages
```

Serve the generated `dist` directory with any static web server. Set `API_BASE_URL` in the build environment to configure the backend origin; leave it unset to preview the UI with in-memory sample catalog data. Nothing entered in the UI is saved between page loads.

## Documentation

Project documentation is grouped by topic under [`docs/`](docs/):

- [Product](docs/product/): feature stories, launch status, seller media, and marketing/reliability guidance.
- [Architecture](docs/architecture/): system models and end-to-end architecture.
- [API](docs/api/): backend API handoff and endpoint contract.
- [Development](docs/development/): Python backend implementation guidance.
- [Deployment and operations](docs/deployment/): Cloudflare setup, D1 bootstrap, release procedure, capacity, and operational handover.
- [Security](docs/security/): security review, implementation details, access control, encryption, and administrator bootstrap.
- [Testing](docs/testing/): production testing guide and release verification report.
- [Integrations](docs/integrations/): payment and phone OTP setup notes.

The Python/PostgreSQL backend scaffold is in `backend/`; it is not the deployed production API. The deployed Pages API uses Cloudflare D1 in `functions/api/v1/[[path]].js`. Checkout currently records orders for cash or UPI payment at delivery; the platform does not process online payments. Google Pay remains a planned integration; see [Google Pay checkout](docs/integrations/GOOGLE_PAY_ONLINE_CHECKOUT.md) and [marketplace launch status](docs/product/MARKETPLACE_LAUNCH_STATUS.md).
