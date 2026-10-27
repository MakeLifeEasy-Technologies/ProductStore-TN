# Start a new Cloudflare D1 database and bootstrap the first superadmin

This guide creates a clean Product Store database without deleting the current production data. The current D1 remains available as a rollback copy until the replacement is verified. D1 is SQLite and has no `TRUNCATE` command; do not delete production rows or the `d1_migrations` table to simulate a reset.

The companion file [superadmin_creation_sql_query.sql](../../superadmin_creation_sql_query.sql) contains the verification query, first-superadmin grant, role-score cleanup, and an optional administrator list query. Run it only after the new database has all migrations and the owner account has verified their email.

## 1. Keep a rollback copy

In the Cloudflare dashboard, confirm the existing production D1 database is healthy and keep it unchanged. If your release policy requires a point-in-time export, make and verify that backup before proceeding. Changing the Pages D1 binding does not delete the old database. Product images and videos are stored separately in R2 and remain in the existing bucket.

## 2. Create the new D1 database

From the repository root, authenticate Wrangler if needed and create a uniquely named database:

```sh
npx wrangler login
npx wrangler d1 create productstoretn-production-new
```

Copy the `database_id` Wrangler returns. Do not paste credentials or secret values into source control.

Alternatively, create the database under **Cloudflare Dashboard → Storage & databases → D1 SQL Database → Create** and copy its exact name and ID.

## 3. Point the production environment at the new database

Edit `wrangler.toml` under `[env.production.d1_databases]`:

```toml
[[env.production.d1_databases]]
database_id = "PASTE_THE_NEW_DATABASE_ID"
binding = "DB"
database_name = "productstoretn-production-new"
migrations_dir = "migrations"
```

Keep the old database ID/name in your secure change record so a rollback can restore the old binding. Do not change the production R2 binding as part of a D1 reset.

## 4. Apply and inspect every repository migration

List the migration state, then apply the checked-in migrations to the new remote database:

```sh
npx wrangler d1 migrations list productstoretn-production-new --remote --env production
npx wrangler d1 migrations apply productstoretn-production-new --remote --env production
npx wrangler d1 migrations list productstoretn-production-new --remote --env production
```

Review the output and confirm all migrations under `migrations/` are applied. If Wrangler reports an error, stop and fix the database/configuration issue before deploying. Never edit `d1_migrations` manually.

## 5. Check production runtime configuration

The new database is empty, so account verification email must work before creating the owner. In **Workers & Pages → productstoretn-mvp → Settings → Variables and Secrets → Production**, confirm:

- `RESEND_API_KEY` exists as an encrypted secret.
- `AUTH_EMAIL_FROM` is set to the verified sender used by the application.
- `PERSONAL_DATA_KEY` exists as an encrypted secret. Preserve a secure backup; do not expose it in a SQL query or commit it to Git.
- The production D1 binding is updated to the new database. If the dashboard has a binding override, update it there as well as in `wrangler.toml`.

Keep all current secrets and the previous database available for rollback. If generating a new encryption key for the replacement database, record it securely and pair it with this new D1 binding; restoring the old database requires restoring its matching old key.

## 6. Build, commit, and deploy the new binding

After reviewing the `wrangler.toml` diff, build and deploy the Pages project using the standard [release deployment guide](RELEASE-DEPLOYMENT-GUIDE.md). The production deployment command is:

```sh
npm run build:pages
npx wrangler pages deploy dist --project-name productstoretn-mvp --branch production
```

Check the public readiness endpoint and Cloudflare Pages function logs. Confirm the app is using the new empty database before creating the owner. Do not run the bootstrap SQL against the previous database by mistake.

## 7. Create and verify the owner account

1. Open `https://store.makelifeeasy.co.in` after the new binding is live.
2. Create the owner account with a unique username and an email address you control.
3. Open the verification email and complete email verification.
4. Confirm you can use **Forgot password** if needed, then sign in to the owner account.
5. Copy the exact username; the SQL bootstrap matches the username case-insensitively.

If account creation or verification email fails, stop here. Check the Pages function logs and email settings; do not weaken verification requirements.

## 8. Grant the first superadmin role in D1 SQL Console

In **Cloudflare Dashboard → Storage & databases → D1 → `productstoretn-production-new` → Console**, verify the selected database name before running any SQL. Open `superadmin_creation_sql_query.sql`, replace every `YOUR_UNIQUE_USERNAME` placeholder with the owner username, and run the owner verification query first.

Proceed only if that query returns exactly the intended owner with `status = 'active'` and a non-null `email_verified_at`. Then run the superadmin `INSERT` and `innovate_score` `UPDATE`. The `INSERT` will do nothing if the account is not verified or an active superadmin already exists. Run the final role verification query; expect the owner's active role to be `superadmin`. The query also clears the owner's shopper-only Innovate Score.

The SQL console returns encrypted email ciphertext, not plaintext. Do not try to decrypt account data in SQL.

## 9. Sign in and verify access

Sign out and sign in again so the session refreshes its role claims. Confirm the **Platform operations** superadmin profile appears and that the **Create administrator** form and **Active administrators** panel load. Invite a second operator only when needed; their email verification and password setup happen through the invitation flow.

## Rollback

If acceptance checks fail, restore the old D1 database binding in `wrangler.toml` and the Pages dashboard, and restore the encryption key that belongs with that database. Redeploy the last known good Pages version. Keep the new database for investigation; do not merge data by directly copying rows between databases.
