# D1 encryption and Cloudflare secrets

This guide distinguishes Cloudflare D1's built-in database encryption from application-level encryption and end-to-end encryption (E2EE). They protect different things.

## What D1 already encrypts

Cloudflare D1 automatically encrypts stored database objects at rest with Cloudflare-managed AES-256-GCM keys. Data moving between a Worker or Pages Function and D1 is protected with TLS. No application key needs to be added to enable D1's built-in encryption. See [Cloudflare D1 data security](https://developers.cloudflare.com/d1/reference/data-security/).

Adding a Pages secret does **not** change D1's storage encryption keys or settings. A Pages secret is only an encrypted configuration value made available to Pages Functions at runtime.

## What the application currently does

The production app uses Cloudflare Pages Functions and D1. The 1.0.0 release handover records username/password, email verification, email OTP sign-in, and password recovery as deployed; Google sign-in is disabled. Chat remains governed by the current feature flags and release handover. See [SECURITY_IMPLEMENTATION_DETAILS.md](./SECURITY_IMPLEMENTATION_DETAILS.md) for environment status and technical controls.

### Account names and passwords

The current D1 schema includes unique usernames, password hashes, and encrypted account-email fields. Password sign-in looks up the username and verifies a PBKDF2-SHA-256 password hash. Email supports signup verification, password recovery, and one-time-code sign-in. The API never stores a readable password. D1's automatic at-rest encryption and the application's account-email encryption protect stored fields, while authorized application routes can read them as needed.

Password signup, email verification, password recovery, rate limits, Secure/HttpOnly sessions, and PBKDF2-SHA-256 password hashes (100,000 rounds) are part of the Pages API. The limit matches Cloudflare Workers WebCrypto, which rejects larger PBKDF2 iteration counts. Email one-time-code sign-in is separate from username/password login. A password is processed transiently by the authentication API to derive the hash; the database does not store the readable password. Production migration state is recorded through `0026_account_email_encryption.sql`. The separate Python/PostgreSQL backend uses Argon2id but is not the API serving the Pages site.

Email verification, password recovery, and OTP sign-in use Resend. The Pages Function requires `RESEND_API_KEY` as an encrypted runtime secret and `AUTH_EMAIL_FROM` as a non-secret runtime variable whose sender domain has been verified with Resend. Configure separate values for Preview and Production. Never put the Resend API key in source code or a Pages build variable. If the secret or sender is unavailable, email-dependent account operations fail closed. The release handover records the secret name as configured, but live delivery still requires a real mailbox check.

Do not add a key just to enable D1 encryption; it is already enabled by Cloudflare. Do not place a key in `index.html`, `app.js`, `runtime-config.js`, a build variable, or a JSON response. Anything delivered to browser JavaScript is public to users of the site.

## E2EE is different

E2EE means data is encrypted on the sender's device and decrypted only on an intended recipient's device. The server and database store ciphertext and do not hold the private keys needed to decrypt it. A single key stored in Cloudflare and used by the API is server-side encryption: the API can access that key and decrypt the data, so it is not E2EE.

**Do not put an E2EE private key in the `production` branch, even if the GitHub repository is private.** Repository collaborators with write access can access repository secrets, and a key committed to Git can remain in its history after deletion. A GitHub Actions secret is suitable for a deployment credential, but if a workflow sends an encryption key to a Pages Function, the server can use that key and the result is not E2EE. GitHub documents [who can access Actions secrets](https://docs.github.com/en/actions/reference/security/secure-use) and Cloudflare documents [runtime Pages secrets](https://developers.cloudflare.com/pages/functions/bindings/).

For a marketplace, public product listings and operational data such as stock and orders must remain readable by the service so it can search, authorize, and process them. Private buyer-seller messages can be encrypted on sender devices and decrypted on recipient devices.

For encrypted chat, each user's device generates a P-256 private key. The database stores the public key, a private-key backup encrypted with a key derived from the user's recovery phrase, and ciphertext-only messages. The private key is decrypted in browser memory when the user unlocks chat. Losing the recovery phrase means the backup cannot be unlocked. The current protocol uses long-lived ECDH keys and does not provide forward secrecy, key verification, multi-device sync, or protection against a compromised app delivery pipeline; it needs a focused security review before being marketed as production-grade E2EE.

## When a Pages secret is appropriate

Use a Cloudflare secret only when server-side code has a defined need for a secret, such as a third-party API credential or an application-level encryption key for data that the server itself must decrypt. This does not replace D1's built-in encryption and does not provide E2EE.

The app currently has no code that reads an application encryption secret. Setting one now would have no effect. Chat private keys are wrapped client-side and must not be replaced with a server master key.

If a future server-side feature requires a 256-bit key, generate a fresh random value locally, for example with `openssl rand -base64 32`. Keep the output private; do not paste it into chat, source control, issue trackers, or build logs. Do not reuse any key value previously shared in chat; treat it as exposed and rotate it if it is a real credential.

### Add a runtime secret after the code is ready

In the Cloudflare dashboard:

1. Open **Workers & Pages** and select the `productstoretn-mvp` Pages project.
2. Open **Settings → Variables and Secrets** for the **Production** environment.
3. Select **Add**, enter the exact secret name required by the implementation, paste the locally generated value, and select **Encrypt**.
4. Save the secret, then deploy the code version that reads it. Pages Functions access it through the runtime `env` binding; static browser code must never receive it.
5. If Preview deployments need the feature, configure a separate Preview secret. Keep production and preview keys separate.

Cloudflare's [Pages bindings guide](https://developers.cloudflare.com/pages/functions/bindings/) documents dashboard secret setup and runtime access. The secret name must match the code exactly. Do not add a guessed name such as `E2EE_KEY`; unused secrets provide no protection.

Before rotating an application-level encryption key, deploy code that can read the new key and, if existing records use an older key, identify which version encrypts each record. Replacing a key without a migration can make previously encrypted data unreadable.

## Recommended path for this project

1. Keep D1's automatic encryption at rest and HTTPS/TLS in transit enabled.
2. Do not store an E2EE private key in GitHub or add a Cloudflare master key for E2EE.
3. Before enabling email/password accounts, configure the verified Resend sender and runtime secret in Preview and Production, test signup/verification/login/reset/revocation and Google account linking, and measure password-hash performance against the deployed Workers CPU limit. The required D1 migration is already applied.
4. Before deploying encrypted chat, test two real accounts and recovery on another device, and complete the security review listed in `MARKETPLACE_LAUNCH_STATUS.md`. The D1 chat migration is already applied; chat code is still Preview-only.
5. Use GitHub Actions secrets for CI/CD credentials only. Use Cloudflare runtime secrets for provider credentials and document their environment and rotation process alongside the code that consumes them.
