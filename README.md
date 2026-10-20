# MakeLifeEasy Product Store UI

Static, responsive frontend for the Product Store. This branch contains UI assets and API integration hooks; it has no application server, filesystem data store, browser persistence, or password handling.

## Local preview

Requires Node.js for the static build helper.

```sh
npm run build:pages
```

Serve the generated `dist` directory with any static web server. Set `API_BASE_URL` in the build environment to configure the backend origin; leave it unset to preview the UI with in-memory sample catalog data. Nothing entered in the UI is saved between page loads.

## Backend integration

See [ProductStore_Backend_API_Handoff.md](./ProductStore_Backend_API_Handoff.md) for the route expectations and payload notes, [BACKEND_IMPLEMENTATION_GUIDE.md](./BACKEND_IMPLEMENTATION_GUIDE.md) for the Python/PostgreSQL project structure and deployment guidance, [PRODUCTION_TESTING_GUIDE.md](./PRODUCTION_TESTING_GUIDE.md) for the release and operational test process, and [PRODUCT_LAUNCH_MARKETING_RELIABILITY_GUIDE.md](./PRODUCT_LAUNCH_MARKETING_RELIABILITY_GUIDE.md) for phased marketing, technical standards, reliability, and collaboration practices. The initial API scaffold is in `backend/`. The frontend API calls are grouped in `app.js`; durable state, authentication, authorization, and media storage belong to the backend.
