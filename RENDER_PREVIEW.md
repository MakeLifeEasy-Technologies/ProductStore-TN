# Render UI preview

The Node.js app is prepared as a Render web service named `productstoretn-dev01`. After connecting this repository to Render and deploying the Blueprint, Render assigns the service an `onrender.com` URL, normally `productstoretn-dev01.onrender.com` if that name is available.

## Deploy

1. Push this project to a Git repository that your Render account can access.
2. In Render, choose **New → Blueprint** and connect the repository.
3. Review the `productstoretn-dev01` web service and create it.
4. Share the generated `onrender.com` URL for the UI review.

The service uses `PORT` supplied by Render and exposes `/healthz` for its health check. No `.env.local` values are required for this UI-only deployment.

## Use `productstoretn.makelifeeasy.co.in`

After the Render service is live:

1. In the service settings, add `productstoretn.makelifeeasy.co.in` under **Custom Domains**.
2. At the DNS provider for `makelifeeasy.co.in`, add a `CNAME` record with host `productstoretn` pointing to the service's exact `onrender.com` hostname.
3. Return to Render and verify the domain. Render provisions HTTPS after verification.

The Render subdomain remains available alongside the custom domain. DNS changes are not included in this repository setup.
