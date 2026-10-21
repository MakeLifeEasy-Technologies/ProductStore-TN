# Cloudflare Pages preview

This repository builds a static Cloudflare Pages frontend. The default build is production-safe: it does not seed demo listings and displays a service-status message when the API is not configured. `APP_MODE=preview` explicitly enables the local sample catalog and simulated interactions; do not set it on a production deployment.

## Configure Cloudflare Pages production

1. In Cloudflare, open the `productstoretn-mvp` Pages project connected to this GitHub repository.
2. Set the production branch to `production`; keep other branches as preview deployments.
3. Use these build settings:
   - Framework preset: **None**
   - Build command: `npm run build:pages`
   - Build output directory: `dist`
4. Save. Commits pushed to `production` deploy to the project's production `pages.dev` hostname. This static frontend does not make the backend available.

The build copies the app HTML, JavaScript, styles, favicon, product art, and support UPI QR into `dist`. It does not publish the Node server or repository documents. The QR is displayed only in the voluntary MakeLifeEasy support dialog; it is not a marketplace checkout or payment-processing integration. Set `API_BASE_URL` to connect the frontend to the public HTTPS API ending in `/api/v1`; without it, production mode shows no catalog, login, or checkout. Use the explicit build variable `APP_MODE=preview` only for a demo. The optional public `GOOGLE_CLIENT_ID` build variable enables the Google Identity Services button when `API_BASE_URL` is also configured.

Cloudflare Pages can host this static frontend, but it does not deploy the FastAPI/PostgreSQL backend in this repository. Cloudflare Containers can run the existing Python API, but require Workers Paid (minimum USD $5/month plus metered container usage) and PostgreSQL must still be hosted separately; Hyperdrive connects Workers to PostgreSQL but is not a database host. See [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/), [Containers pricing](https://developers.cloudflare.com/containers/pricing/), and [Hyperdrive](https://developers.cloudflare.com/hyperdrive/).

For API-backed features, deploy the backend separately and set the Pages production build variables `API_BASE_URL` (the public HTTPS API URL ending in `/api/v1`) and, if Google sign-in is configured, `GOOGLE_CLIENT_ID`. Also configure backend `GOOGLE_CLIENT_ID`, allowed hosts, exact CORS origin, cookies, CSRF settings, PostgreSQL, and secrets before connecting real users. Configure the matching frontend origin as an authorized JavaScript origin in the Google OAuth web client. The client ID is public; client secrets and session/database credentials must never be build variables.

For cookie-based sessions, use related custom domains for the frontend and API (for example `mvp.makelifeeasy.co.in` and `api.makelifeeasy.co.in`). Separate `pages.dev` and `workers.dev` hostnames can be treated as third-party contexts by browsers, so cookie sign-in may fail or be restricted. Marketplace checkout, payment processing, messaging, following, and saved picks are not implemented. The support QR is for voluntary project support only and must never be used for product purchases.

## Cloudflare Free pilot with Pages Functions and D1

The repository includes a D1-backed Pages Function API. It replaces—not runs—the FastAPI/PostgreSQL backend. The current pilot supports Google sign-in, profiles, seller applications and approval, product listing, bag/checkout, order tracking and fulfillment states, inventory reservation, saved products, and followed shops. Order collection is cash or UPI at delivery only. Online payment, messaging, managed image uploads, and email delivery are not implemented. Product listing is enabled only after an administrator approves a seller.

1. Create a D1 database in Cloudflare and bind it to the Pages project as `DB` under **Settings → Functions → D1 database bindings**. Keep separate databases for production and preview.
2. Apply `migrations/0001_product_store.sql` to the production D1 database using Wrangler (`wrangler d1 execute <database-name> --remote --file=migrations/0001_product_store.sql`). Apply it separately to preview if preview Functions will be used.
3. Set the Pages production build variable `AUTH_MODE=google-only` and public `GOOGLE_CLIENT_ID=<Google web client ID>`. The Google client must authorize the exact production hostname. Set the same `GOOGLE_CLIENT_ID` as a Pages Functions environment variable so the API can verify Google ID tokens. Do not configure `APP_MODE=preview` on production.
4. Build with the same-origin API base: `API_BASE_URL=/api/v1`. The Pages Function routes are served by the same Pages project, so auth cookies are first-party. Rebuild and deploy only after the D1 binding and migration are ready.
5. Sign in once with the intended owner Google account. Verify its email and Google subject directly in D1, then promote only that verified account through D1 Console, for example: `UPDATE users SET account_type = 'admin' WHERE google_subject = '<verified Google subject>';`. Sign out and sign back in to refresh the role. Do not expose an admin bootstrap endpoint or promote an unverified email.
6. Check `/api/v1/health/ready`, then create a seller account and use the administrator profile to approve its application. Verify a published product appears in the public catalog.

The production D1 database `productstoretn-production` is provisioned, the migrations are applied, and the `DB` binding is attached to the Pages production environment. Production build variables `API_BASE_URL=/api/v1` and `AUTH_MODE=google-only` are configured, and the D1-backed deployment is live at `https://store.makelifeeasy.co.in/`. The catalog returned no products during the 2026-10-22 smoke check; it does not show demo listings.

The Google Web OAuth client is configured for the `pages.dev` origin and its public client ID is the production default in the build and API; a Pages build/runtime variable can override it if needed. The OAuth consent screen currently remains in Testing, so only explicitly added test users can sign in until the owner publishes the app. The main custom domain `productstoretn.co.in` is not attached/resolving; DNS has not been changed. The migration seeds only districts and categories; it does not create products, sellers, or an administrator. Never run the owner-promotion SQL using an unverified or guessed identity. Keep Pages build variables distinct from Functions runtime variables and D1 bindings.

## Use `mvp.makelifeeasy.co.in` for a UI-only preview

After the first deployment, open the Pages project’s **Custom domains** tab and add `mvp.makelifeeasy.co.in`. If the domain’s DNS zone is already managed in Cloudflare, Pages can create the DNS record. Otherwise, add the CNAME record Cloudflare shows at the current DNS provider. Associate the domain in the Pages dashboard before creating a manual CNAME; a CNAME by itself is not sufficient.

Use this only if choosing Cloudflare Pages for the frontend. The same hostname cannot point to both Cloudflare Pages and the Google Compute Engine VM at once. For a full pilot with the API, deploy the frontend here and the backend separately, or follow the single-origin Google VM setup in [BACKEND_IMPLEMENTATION_GUIDE.md](./BACKEND_IMPLEMENTATION_GUIDE.md).

This subdomain is separate from `makelifeeasy.co.in` and does not require changing the main domain’s website record. Cloudflare provisions HTTPS after the domain is verified.
