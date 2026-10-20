# Cloudflare Pages preview

This repository can serve the UI preview as a static Cloudflare Pages site. Visitors do not need an account. The Node server is not used by this deployment; the preview UI and its sample interactions run in the browser.

## Connect the `dev` branch

1. In Cloudflare, open **Workers & Pages → Create application → Pages → Connect to Git** and authorize the GitHub repository.
2. Set the production branch to `dev`.
3. Use these build settings:
   - Framework preset: **None**
   - Build command: `npm run build:pages`
   - Build output directory: `dist`
4. Save and deploy. Cloudflare will provide a `pages.dev` URL for the preview.

The build copies only the app HTML, JavaScript, styles, favicon, and product art into `dist`. It does not publish the Node server or repository documents. `API_BASE_URL` is optional; leave it unset for the UI-only preview.

Cloudflare Pages can host this static frontend, but it does not deploy the FastAPI/PostgreSQL backend in this repository. For API-backed features, deploy the backend separately (for example, on the planned Google Compute Engine VM) and set `API_BASE_URL` to its reachable HTTPS API URL. Configure the backend's allowed hosts, CORS origins, cookies, and CSRF settings for the Pages site before connecting real users. Checkout is not implemented and the payment gateway is disabled. The pilot can display the provided personal UPI QR for manual payments, but the site cannot verify those payments, create an order, or reserve products.

## Use `mvp.makelifeeasy.co.in` for a UI-only preview

After the first deployment, open the Pages project’s **Custom domains** tab and add `mvp.makelifeeasy.co.in`. If the domain’s DNS zone is already managed in Cloudflare, Pages can create the DNS record. Otherwise, add the CNAME record Cloudflare shows at the current DNS provider. Associate the domain in the Pages dashboard before creating a manual CNAME; a CNAME by itself is not sufficient.

Use this only if choosing Cloudflare Pages for the frontend. The same hostname cannot point to both Cloudflare Pages and the Google Compute Engine VM at once. For a full pilot with the API, deploy the frontend here and the backend separately, or follow the single-origin Google VM setup in [BACKEND_IMPLEMENTATION_GUIDE.md](./BACKEND_IMPLEMENTATION_GUIDE.md).

This subdomain is separate from `makelifeeasy.co.in` and does not require changing the main domain’s website record. Cloudflare provisions HTTPS after the domain is verified.
