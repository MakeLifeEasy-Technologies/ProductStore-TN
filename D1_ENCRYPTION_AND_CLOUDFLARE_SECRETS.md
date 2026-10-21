# D1 encryption and Cloudflare secrets

This guide distinguishes Cloudflare D1's built-in database encryption from application-level encryption and end-to-end encryption (E2EE). They protect different things.

## What D1 already encrypts

Cloudflare D1 automatically encrypts stored database objects at rest with Cloudflare-managed AES-256-GCM keys. Data moving between a Worker or Pages Function and D1 is protected with TLS. No application key needs to be added to enable D1's built-in encryption. See [Cloudflare D1 data security](https://developers.cloudflare.com/d1/reference/data-security/).

Adding a Pages secret does **not** change D1's storage encryption keys or settings. A Pages secret is only an encrypted configuration value made available to Pages Functions at runtime.

## What the application currently does

The production app uses a Pages Function and D1. The current API supports Google sign-in, profiles, seller applications, product catalog operations, and a browser-side encrypted-chat flow. The encrypted-chat code stores public keys, passphrase-wrapped private-key backups, and message ciphertext. It does not use a Cloudflare master encryption key.

### Account names and passwords

In the current production D1 schema, an account uses an email address and display name; there is no separate username field or password column. Production sign-in is Google-only: the API stores the verified email, display name, and Google subject, but it does not receive or store the user's Google password. D1's automatic at-rest encryption covers those stored account fields, while the application can read them when it needs to authenticate or display an account.

The separate Python/PostgreSQL backend in `backend/` supports email/password accounts and stores an Argon2id password hash. Passwords must be hashed with a password-hashing algorithm, never stored as plaintext and never reversibly encrypted with a shared application key. If email/password sign-in is later added to the production D1 API, implement a vetted password-hashing library, rate limits, reset flow, and session controls before enabling it; do not add a password field that stores the original password.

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
3. Before deploying encrypted chat, apply `migrations/0005_e2ee_chat.sql`, test two real accounts and recovery on another device, and complete the security review listed in `MARKETPLACE_LAUNCH_STATUS.md`.
4. Use GitHub Actions secrets for CI/CD credentials only. Use Cloudflare runtime secrets for separate server-side needs, and document the exact binding, environment, rotation, and recovery process alongside the code that consumes it.
