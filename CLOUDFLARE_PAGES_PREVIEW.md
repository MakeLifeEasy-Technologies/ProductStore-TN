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

The repository includes a D1-backed Pages Function API. It replaces—not runs—the FastAPI/PostgreSQL backend. Production supports Google and email/password sign-in, email verification and password recovery through Resend, profiles, seller applications and approval, product listing, bag/checkout, order tracking and fulfillment states, inventory reservation, saved products, followed shops, and browser-side encrypted chats. New Google accounts receive a profile setup step for shopper/seller choice, display name, district, and seller shop name. Email OTP sign-in and email/password signup OTP are deployed. Phone-only buyer/seller OTP signup and login are implemented locally; migration `0010_phone_accounts.sql` and Twilio Verify production secrets are required before deployment. See [PHONE_OTP_SETUP.md](./PHONE_OTP_SETUP.md). Order collection is cash or UPI at delivery only. Online payment and managed image uploads are not implemented. Product listing is enabled only after an administrator approves a seller.

1. Create separate production and preview D1 databases and bind each environment as `DB`. This repository's `wrangler.toml` records the production and preview bindings.
2. Apply migrations in sequence with Wrangler (`wrangler d1 migrations apply <database-name> --remote`). Confirm the target environment/database name before applying.
3. Production uses `AUTH_MODE=google-and-password` and `DISABLE_CHECKOUT=true` in `wrangler.toml`. Checkout is disabled by default in both the Pages build and API; set `DISABLE_CHECKOUT=false` in both the Pages build environment and Pages Functions variables only when orders are approved to go live. Configure the encrypted `RESEND_API_KEY` secret in the Pages production environment, and keep `AUTH_EMAIL_FROM` set to the verified sender domain. The build enables email signup on the `production` branch. The Google client must authorize the exact production hostname, and the same `GOOGLE_CLIENT_ID` must be available to Pages Functions so the API can verify Google ID tokens. Do not configure `APP_MODE=preview` on production.
4. Build with the same-origin API base: `API_BASE_URL=/api/v1`. The Pages Function routes are served by the same Pages project, so auth cookies are first-party. Rebuild and deploy only after the D1 binding and migration are ready.
5. Sign in once with the intended owner Google account. Verify its email and Google subject directly in D1, then promote only that verified account through D1 Console, for example: `UPDATE users SET account_type = 'admin' WHERE google_subject = '<verified Google subject>';`. Sign out and sign back in to refresh the role. Do not expose an admin bootstrap endpoint or promote an unverified email.
6. Check `/api/v1/health/ready`, then create a seller account and use the administrator profile to approve its application. Verify a published product appears in the public catalog.

Production D1 `productstoretn-production` is bound to Pages and the storefront is live at `https://store.makelifeeasy.co.in/`. Wrangler inspection on 2026-10-22 found only the initial `0001` schema in production; migrations `0002` through `0005` and the D1 migration history table were absent. Do not assume order, saved-pick, or chat tables exist in production until those migrations are applied there. The catalog returned no products during the smoke check; it does not show demo listings.

The preview deployment for `feature/e2ee-chat` initially had no D1 binding and its health endpoint returned 500. A separate preview database, `productstoretn-preview`, was created and migrations `0001` through `0005` were applied to it. Preview binding and same-origin API build defaults are recorded in `wrangler.toml` and `build-pages.mjs`. After deployment `6545348`, `/api/v1/health/ready` returned 200 and the chat endpoints correctly rejected anonymous requests with 401. The production database has not been modified; two-account chat still needs manual sign-in testing.

The Google Web OAuth client is configured for the `pages.dev` origin and its public client ID is the production default in the build and API; a Pages build/runtime variable can override it if needed. The OAuth consent screen currently remains in Testing, so only explicitly added test users can sign in until the owner publishes the app. The main custom domain `productstoretn.co.in` is not attached/resolving; DNS has not been changed. The migration seeds only districts and categories; it does not create products, sellers, or an administrator. Never run the owner-promotion SQL using an unverified or guessed identity. Keep Pages build variables distinct from Functions runtime variables and D1 bindings.

## Use `mvp.makelifeeasy.co.in` for a UI-only preview

After the first deployment, open the Pages project’s **Custom domains** tab and add `mvp.makelifeeasy.co.in`. If the domain’s DNS zone is already managed in Cloudflare, Pages can create the DNS record. Otherwise, add the CNAME record Cloudflare shows at the current DNS provider. Associate the domain in the Pages dashboard before creating a manual CNAME; a CNAME by itself is not sufficient.

Use this only if choosing Cloudflare Pages for the frontend. The same hostname cannot point to both Cloudflare Pages and the Google Compute Engine VM at once. For a full pilot with the API, deploy the frontend here and the backend separately, or follow the single-origin Google VM setup in [BACKEND_IMPLEMENTATION_GUIDE.md](./BACKEND_IMPLEMENTATION_GUIDE.md).

This subdomain is separate from `makelifeeasy.co.in` and does not require changing the main domain’s website record. Cloudflare provisions HTTPS after the domain is verified.
