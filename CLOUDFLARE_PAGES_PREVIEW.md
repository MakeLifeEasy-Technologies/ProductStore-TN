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

## Use `productstoretn.makelifeeasy.co.in`

After the first deployment, open the Pages project’s **Custom domains** tab and add `productstoretn.makelifeeasy.co.in`. If the domain’s DNS zone is already managed in Cloudflare, Pages can create the DNS record. Otherwise, add the CNAME record Cloudflare shows at the current DNS provider. Associate the domain in the Pages dashboard before creating a manual CNAME; a CNAME by itself is not sufficient.

This subdomain is separate from `makelifeeasy.co.in` and does not require changing the main domain’s website record. Cloudflare provisions HTTPS after the domain is verified.
