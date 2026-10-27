# ProductStore TN 1.0.0 — secure deployment guide

**Status:** The production pilot is deployed at https://store.makelifeeasy.co.in. Latest Pages deployment: https://e7c32444.productstoretn-mvp.pages.dev, source commit `2be2982` on `production`. ProductStore TN 1.0.0 has not been formally signed off. Production D1 migrations through `0031_seller_shop_media_galleries.sql` are applied; Wrangler reports no pending migrations.

Do not send secret values through chat, email, source control, screenshots, or this document. Enter secrets only in Cloudflare's encrypted Pages secret settings. Keep a secure offline/password-manager backup of encryption keys before encrypting production data.

## Why secret setup must happen before the final deployment

The new order write path fails closed unless `PERSONAL_DATA_KEY` is configured. Deploying the new API before adding that key would cause checkout order creation to fail. The superadmin Cloudflare usage panel likewise returns an explicit configuration error until its read-only API token and identifiers are configured. Do not advertise the release as fully operational until both are verified.

## 1. Set production Pages secrets

In Cloudflare Dashboard, open **Workers & Pages → productstoretn-mvp → Settings → Variables and Secrets**. Select the **Production** environment and add these as encrypted secrets:

| Secret | Value and purpose |
|---|---|
| `PERSONAL_DATA_KEY` | A 32-byte key encoded as exactly 64 hexadecimal characters. It is already configured for production; back it up securely and never overwrite it with a newly generated value. It protects account email, order delivery, and seller business address data. Loss makes those encrypted values unrecoverable and prevents keyed email lookup. |
| `CLOUDFLARE_API_TOKEN` | A dedicated, narrowly scoped Cloudflare API token with read-only D1 database read access for this account. Do not use a global API key or the broad Wrangler login token. |

The production environment already had these secret names when checked for this release: `PHONE_DATA_KEY`, `RESEND_API_KEY`, `TWILIO_API_KEY_SECRET`, `TWILIO_API_KEY_SID`, and `TWILIO_VERIFY_SERVICE_SID`. The operator has since added `PERSONAL_DATA_KEY` and `CLOUDFLARE_API_TOKEN`; Wrangler confirmed their names and encrypted status only. Confirm the other provider values remain valid; never print or paste secret values into a terminal transcript intended for sharing.

The `PERSONAL_DATA_KEY` is distinct from `PHONE_DATA_KEY`. Do not reuse or rotate either key without a tested data re-encryption and recovery plan. The secret list was verified by name only; no secret values were read.

## 2. Set production non-secret variables

In the same **Production** Pages environment, add/update the following text variables:

| Variable | Required value |
|---|---|
| `AUTH_EMAIL_FROM` | The verified sender already used by the production app. Keep it aligned with the Resend domain. |
| `DISABLE_CHECKOUT` | `false` for the intended COD checkout experience. Checkout must not be enabled until `PERSONAL_DATA_KEY` is set and tested. |

The non-secret identifiers and flags are defined in `wrangler.toml`: `GOOGLE_SIGN_IN_ENABLED=false`, `CLOUDFLARE_ACCOUNT_ID`, and `CLOUDFLARE_D1_DATABASE_ID`. They are deployed with the Pages project. The token itself stays encrypted and server-side. Cloud resource reporting is on-demand and is not a billing meter or quota editor.

### Verify encrypted secrets without revealing values

The production names `PERSONAL_DATA_KEY` and `CLOUDFLARE_API_TOKEN` have already been saved as encrypted secrets. Verify their presence in Cloudflare **Workers & Pages → productstoretn-mvp → Settings → Variables and Secrets → Production**. Do not edit or replace `PERSONAL_DATA_KEY` to test it; a different key makes existing ciphertext unreadable. Ensure its exact value is stored in an access-controlled password manager/secure backup. The Cloudflare API token is scoped to this account with D1 read access and should be rotated before its one-year expiry.

If either secret is missing, pause deployment and restore the original value from the secure backup. Never generate a replacement key for an existing encrypted database, use a Global API Key, or paste secret values into chat, screenshots, source control, or this document.

## 3. Configure preview separately

The preview Pages environment had no secrets at the last check. Configure a separate preview `PERSONAL_DATA_KEY`, test-only email credentials, and any required test phone-provider secrets before using preview for authenticated end-to-end testing. Never reuse production encryption keys or live customer data in preview. Verify preview has its own D1 and R2 bindings and keeps checkout disabled unless its encryption key is configured.

## 4. Apply D1 migrations

Take/verify a database backup and review the migration plan before applying anything. Production migrations through `0030_announcements_and_delivery_applications.sql` were applied previously. Migration `0031_seller_shop_media_galleries.sql` adds seller gallery mappings, ordered multi-photo post mappings, and exact-file hashes used for duplicate warnings. Earlier migration `0026` adds encrypted account-email fields and a unique keyed-lookup index. Preview migration state must be checked independently before any changes; do not assume it matches production.

From the repository root, inspect the production plan:

```sh
npx wrangler d1 migrations list productstoretn-production --remote --env production
```

Apply the production migrations:

```sh
npx wrangler d1 migrations apply productstoretn-production --remote --env production
```

Confirm Wrangler reports no migrations to apply and that production migrations through `0031_seller_shop_media_galleries.sql` are applied. Do not manually edit the migration history table or rerun schema statements outside Wrangler.

## 5. Build and deploy the production Pages project

Run the repository validation commands first:

```sh
node --check app.js
node --check 'functions/api/v1/[[path]].js'
npm run test:pages
python3 scripts/verify_d1_migrations.py
CF_PAGES=1 CF_PAGES_BRANCH=production API_BASE_URL=/api/v1 AUTH_MODE=google-and-password DISABLE_CHECKOUT=false COMMUNITY_FEATURES_ENABLED=true SELLER_VIDEO_UPLOADS_ENABLED=true npm run build:pages
git diff --check
```

The production environment variables above are required so the generated runtime config targets `/api/v1` and carries the production feature flags. A successful build with local defaults is not equivalent to this production-configured build.

Review the diff and confirm no secret, local data, or unrelated file is included. After the production secrets and migration checks above are complete:

```sh
npx wrangler pages deploy dist --project-name productstoretn-mvp --branch production
```

Record the resulting deployment URL and commit identifier in the release handover. A successful upload alone is not a release sign-off.

## 6. Encrypt existing order and seller-address data

The superadmin used **Encrypt legacy personal data** after deployment. It processes bounded batches across account emails, order delivery details, and seller business addresses. A count-only production query confirmed zero pending legacy records in all three categories. Repeat this action after any future migration that introduces legacy plaintext personal data, and re-run count-only verification.

Keep the key backed up and access-limited. If backfill stops, inspect the surfaced error and resume; do not delete old data or rotate the key to work around a failure.

## 7. Production acceptance checks

Use operator-controlled test accounts and a clearly identified test product. Do not place a real customer order to test the workflow. At the latest deployment check, the production catalog had no active products or sellers, so authenticated seller/shop, follower, checkout/order, and report-review workflows could not be verified end to end. Do not claim those production flows were validated until suitable test data and accounts are available.

- Confirm storefront, readiness, catalog, district, and seller profile pages load.
- Confirm new shopper application-password signup and email OTP work; confirm verified Google-only accounts can set a password by email recovery. Confirm Google sign-in is not shown and API attempts are rejected by default.
- Create a COD test order; verify the buyer and authorized seller can read the needed delivery details, but notifications do not contain contact/address data.
- Verify seller accept → packed → in transit → delivered and shopper cancellation. Verify rejection is separately recorded and visible to the shopper.
- Verify each account can list/read only its own notifications. Send shopper-targeted, seller-targeted, and all-account admin announcements; verify the audit record and audience.
- Verify administrators can set each announcement expiry, inspect delivery/read counts, and disable an active campaign; confirm disabled/expired notices disappear from recipients' list and unread count.
- Submit a delivery-partner and a packaging application with a test member; verify admin receipt notifications, review permissions, approval/dismissal feedback, applicant decision notifications, and encrypted contact storage. Confirm application approval does not create a marketplace account role.
- Confirm only a superadmin can read Cloudflare D1/R2 usage; check D1 size, R2 object count/bytes, and that an admin/shopper receives an authorization failure.
- Check that account email is not exposed in public seller/profile APIs. Confirm new and backfilled account emails are encrypted in D1, and keyed lookup continues to support signup, password login/recovery, email OTP, and admin account search.
- Confirm seller contact data protections, password recovery, logout/session revocation, and role-based access.
- Inspect Cloudflare Pages function logs for errors and verify checkout still works after deployment.

The automated tests and schema verifier are not substitutes for these production checks. Real seller fulfillment, SMS delivery, and QR scanning require a real operator-controlled end-to-end check.

## 8. Rollback and operational boundaries

- The two new migrations are additive. Rolling back a Pages deployment does not roll back the D1 schema and should not remove encrypted values or notification history.
- Do not disable or lose `PERSONAL_DATA_KEY` after encrypted records exist; authorized order and seller views will no longer be able to decrypt those fields.
- Do not rotate `PHONE_DATA_KEY` or `PERSONAL_DATA_KEY` without a planned, tested re-encryption procedure and verified backups.
- The superadmin Cloudflare panel is read-only. Application limits remain protected deployment configuration; resource readings are not billing values.
- Last-four phone digits are not a secure account-recovery factor. Do not enable such a flow.
