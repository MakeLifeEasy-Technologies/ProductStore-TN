# Render UI preview

The Node.js app is prepared as a Render web service named `productstoretn-dev01`. After connecting this repository to Render and deploying the Blueprint, Render assigns the service an `onrender.com` URL, normally `productstoretn-dev01.onrender.com` if that name is available.

## Deploy

1. Push this project to a Git repository that your Render account can access.
2. In Render, choose **New → Blueprint** and connect the repository.
3. Review the `productstoretn-dev01` web service and create it.
4. Share the generated `onrender.com` URL for the UI review.

The service uses `PORT` supplied by Render and exposes `/healthz` for its health check. The Blueprint enables a temporary access gate and asks for two credential pairs when you create the service: owner and demo user. Enter the credentials in Render; no credential values are included in this repository. If the service already exists, add the variables in **Render → Service → Environment**.

The gate uses these Render environment variables:

| Variable | Purpose |
| --- | --- |
| `PREVIEW_AUTH_ENABLED` | Set to `true` on Render to require credentials |
| `SUPERADMIN_USERNAME` / `SUPERADMIN_PASSWORD` | Owner's preview access |
| `USER_EMAIL` / `USER_PASSWORD` | Demo user's preview access |
| `USER_ROLE` | Informational label for the demo account; defaults to `user` |

Render asks for HTTP Basic Auth in the browser before loading the site. Both pairs grant access to the same preview; `USER_ROLE` is only an informational environment value and does not map to roles inside the app. The app's sign-in and role screens remain demonstrations until the backend is connected. Keep credentials private and do not commit them. `SUPERADMIN_ROLE`, `AUTH_SECRET`, `USER_STORE_ENCRYPTION_KEY`, and `USER_STORE_PATH` are not used by this UI preview: it has no server-side user database or application-level login. For local development, `.env.example` leaves the gate off by default. The older `PREVIEW_OWNER_*` and `PREVIEW_SELLER_*` names remain supported as local fallbacks.

## Use `productstoretn.makelifeeasy.co.in`

After the Render service is live:

1. In the service settings, add `productstoretn.makelifeeasy.co.in` under **Custom Domains**.
2. In Hostinger hPanel, open **Domains → Domain portfolio → Manage → DNS / Nameservers → DNS records**. Hostinger can manage these records only when the domain uses Hostinger nameservers. If it uses another provider's nameservers, make the DNS change there instead.
3. Add a `CNAME` record with **Name** `productstoretn` and **Target** set to the exact service hostname shown by Render, such as `productstoretn-dev01.onrender.com`. Enter the hostname only, without `https://` or a path. Use Hostinger's default TTL. If there are existing conflicting records for the `productstoretn` host, remove those records only; leave records for `@` and other subdomains unchanged.
4. Return to Render and select **Verify** for the custom domain. DNS propagation may take time. Render provisions and renews HTTPS after verification.

The Render `onrender.com` address remains available alongside the custom domain. This changes only the `productstoretn` subdomain; leave the main `makelifeeasy.co.in` records unchanged. DNS changes are not included in this repository setup.
