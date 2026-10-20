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

The build copies only the app HTML, JavaScript, styles, favicon, and product art into `dist`. It does not publish the Node server, repository documents, or the personal UPI QR asset. Set `API_BASE_URL` to connect the frontend to the public HTTPS API ending in `/api/v1`; without it, production mode shows no catalog, login, or checkout. Use the explicit build variable `APP_MODE=preview` only for a demo. The optional public `GOOGLE_CLIENT_ID` build variable enables the Google Identity Services button when `API_BASE_URL` is also configured.

Cloudflare Pages can host this static frontend, but it does not deploy the FastAPI/PostgreSQL backend in this repository. Cloudflare Containers can run the existing Python API, but require Workers Paid (minimum USD $5/month plus metered container usage) and PostgreSQL must still be hosted separately; Hyperdrive connects Workers to PostgreSQL but is not a database host. See [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/), [Containers pricing](https://developers.cloudflare.com/containers/pricing/), and [Hyperdrive](https://developers.cloudflare.com/hyperdrive/).

For API-backed features, deploy the backend separately and set the Pages production build variables `API_BASE_URL` (the public HTTPS API URL ending in `/api/v1`) and, if Google sign-in is configured, `GOOGLE_CLIENT_ID`. Also configure backend `GOOGLE_CLIENT_ID`, allowed hosts, exact CORS origin, cookies, CSRF settings, PostgreSQL, and secrets before connecting real users. Configure the matching frontend origin as an authorized JavaScript origin in the Google OAuth web client. The client ID is public; client secrets and session/database credentials must never be build variables.

For cookie-based sessions, use related custom domains for the frontend and API (for example `mvp.makelifeeasy.co.in` and `api.makelifeeasy.co.in`). Separate `pages.dev` and `workers.dev` hostnames can be treated as third-party contexts by browsers, so cookie sign-in may fail or be restricted. Checkout, payment processing, messaging, following, and saved picks are not implemented. Do not use a personal UPI QR for marketplace payments.

## Use `mvp.makelifeeasy.co.in` for a UI-only preview

After the first deployment, open the Pages project’s **Custom domains** tab and add `mvp.makelifeeasy.co.in`. If the domain’s DNS zone is already managed in Cloudflare, Pages can create the DNS record. Otherwise, add the CNAME record Cloudflare shows at the current DNS provider. Associate the domain in the Pages dashboard before creating a manual CNAME; a CNAME by itself is not sufficient.

Use this only if choosing Cloudflare Pages for the frontend. The same hostname cannot point to both Cloudflare Pages and the Google Compute Engine VM at once. For a full pilot with the API, deploy the frontend here and the backend separately, or follow the single-origin Google VM setup in [BACKEND_IMPLEMENTATION_GUIDE.md](./BACKEND_IMPLEMENTATION_GUIDE.md).

This subdomain is separate from `makelifeeasy.co.in` and does not require changing the main domain’s website record. Cloudflare provisions HTTPS after the domain is verified.
