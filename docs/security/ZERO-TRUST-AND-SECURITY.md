# Zero Trust and security posture

## What to tell pilot users

Product Store uses a Zero Trust-oriented approach: account access is checked for each protected action, and access is limited to the user's role and the information needed for that action. This is a security approach, not a guarantee that an application can never be compromised or that data loss is impossible.

Suggested user-facing wording:

> We take account and data protection seriously. Product Store checks access to protected features and limits what each account can do. No online service can promise zero risk; please use a unique password, keep verification codes private, and contact us if something looks unusual.

Do not advertise the service as “hack-proof,” “unhackable,” or guaranteed leak-free. Do not promise a security audit, certification, uptime SLA, or end-to-end encryption beyond what has actually been independently verified.

## Controls currently implemented

- API routes authenticate protected requests using server-checked sessions. Session cookies are `HttpOnly`, `Secure`, and `SameSite=Lax`; state-changing requests also require same-origin checks and a CSRF token.
- Administrative and seller operations use server-side role and status checks. Elevated roles are assigned by an existing superadmin, not selected at signup.
- Signup, login, OTP, profile-image, and community actions have rate limits. Account signup is gated by server-side pilot quotas.
- Passwords are hashed with PBKDF2-HMAC-SHA-256 using a random salt and 600,000 iterations. Email and phone verification are separate flows.
- Username uniqueness is enforced in D1. The API does not rely on client-side availability checks as the final authority.
- Account phone numbers and seller application contact numbers are AES-GCM encrypted before D1 storage. Account lookup uses a dedicated HMAC key derived from `PHONE_DATA_KEY`; the key remains in Cloudflare secrets, not in D1 or build assets. Legacy plaintext records require the documented superadmin backfill.
- Account email addresses are AES-GCM encrypted before D1 storage using a per-field key derived from `PERSONAL_DATA_KEY`; normalized lookup uses a distinct keyed HMAC fingerprint and unique index. Authentication and account email delivery decrypt only server-side when required. New account email writes fail closed if the key is missing.
- The release encrypts order delivery name, phone, street address, district, postal code, and seller business addresses using per-field AES-GCM keys derived from `PERSONAL_DATA_KEY`. New writes fail closed if the key is not configured. Run the superadmin backfill after migration `0026` is applied to encrypt existing account emails, orders, and seller addresses.
- Approved shop owners can page through their own order/product records and generate CSV files in the browser. Order exports include delivery contact and address fields needed for fulfillment; CSV formula-leading values are neutralized, but downloaded files are outside application access controls and must be stored and shared securely.
- Persistent notifications are recipient-scoped in the API. Admin broadcast campaigns are role-checked and audited, with expiry and disable controls. Delivery application contact numbers are encrypted at rest and exposed only to authorized administrators for review. Superadmin Cloudflare resource reads are server-side, on demand, rate-limited, and use a read-only D1 API token.
- Upload endpoints enforce file size and supported media types and compare file signatures before storing managed media. R2 media reads are served through API checks rather than exposing bucket credentials.
- Seller and community media counts use conditional D1 inserts. Failed asset registration triggers a best-effort R2 deletion and logs a cleanup failure.
- Migration `0031` adds seller-owned shop/product gallery mappings and ordered multi-photo post mappings without changing existing posts. Gallery upload, ordering, replacement, editing, and deletion are approved-seller/owner checked server-side; product gallery attachments are limited to that seller's active products. Content hashes are used to warn about exact duplicate uploads; duplicate detection is a user confirmation, not a hard deduplication rule.
- Community post deletion checks author ownership and removes attached media only after the post is removed and only when no remaining post references the asset. Seller gallery deletion preserves an asset if it is still used as a product cover. Seller media URLs remain public API routes, consistent with the existing public product media behavior; do not upload private content.
- Shop galleries reuse the configured seller media file cap. Each upload is validated independently by type, byte limit, and file signature; batch UI limits are not relied on as the security boundary. Stored media is not automatically scanned for malware or inappropriate content, and gallery items do not wait for admin approval. Exact-file duplicate warnings are not a security scanner. Until a scan/quarantine workflow is selected, keep uploads limited to approved sellers, have owners review their public pages after upload, and direct suspicious gallery items to the operator; the [seller media guide](../product/SELLER-SHOP-MEDIA-GUIDE.md) documents this procedure and the decision needed before scaling uploads.
- Admin and superadmin actions are checked server-side and administrative changes have an audit record.
- Current chat messages are stored as readable text by the service; messages are not end-to-end encrypted. No user-managed recovery key or administrator-set message key is used.

## Important limitations and outstanding work

- These controls have not been independently audited or penetration-tested. They do not prove resistance to data leaks, account takeover, infrastructure compromise, or software defects.
- Cloudflare D1 and R2 data is accessible to authorized service code and platform administrators. The application does not make all stored data unreadable to its own backend.
- The authorized application backend can decrypt account email, contact, and delivery fields when needed to provide authentication, messaging, order fulfillment, or seller review. Encryption at rest does not protect data from a compromised application runtime or authorized service operator.
- Production migrations through `0031_seller_shop_media_galleries.sql` are applied, and the latest production pilot is deployed from commit `2be2982`. Earlier operational records note that the encryption-key backup and legacy personal-data backfill were completed; operators should re-verify key backup and migration/backfill state during future releases. These controls do not constitute formal 1.0.0 sign-off or an independent security audit.
- Do not describe current messages as encrypted end-to-end or confidential from the service. Authorized service personnel may be able to access stored message content.
- There is no application-enforced global R2 byte ceiling. Per-account/per-shop file limits are not a complete bucket quota, and R2 may contain untracked or orphaned objects.
- The superadmin R2 usage view totals listed object sizes on demand, and D1 size is read from Cloudflare's API. Neither is a billing meter or a guarantee that all service usage is shown. The UI does not automatically change quotas; application caps remain protected deployment settings.
- Checkout currently creates an order for cash-on-delivery payment only. UPI and online payments are not accepted. The application does not collect or process online payments. This is not a payment-provider security assessment.
- Phone sign-in UI is disabled. SMS delivery failed in the prior live delivery check. Email OTP requests were accepted by the API, but actual delivery must be confirmed with a real test inbox. Do not treat a provider/API success response as proof of delivery.
- No claim is made here about a configured WAF policy, SIEM export, log-retention period, formal incident response SLA, disaster-recovery RTO/RPO, or independent penetration test.

## Operational responsibilities

- Store provider credentials as Cloudflare secrets; never put secret values in source, build output, issue comments, or these documents.
- Limit Cloudflare account and production project access to named operators using least privilege and MFA.
- Review provider account access, deployment history, configured secrets, D1 backups, R2 usage, and authentication delivery periodically.
- Maintain a documented process for reporting suspected account compromise, data exposure, abusive listings, and service interruption.
- Test migrations and restore procedures in a non-production environment before applying changes to production.
- Review privacy notices, retention periods, deletion behavior, and applicable legal requirements before broadening the pilot.

## Incident response minimum

1. Triage and contain the affected account, credential, or deployment; rotate the relevant secret if exposure is suspected.
2. Preserve relevant sanitized logs and timestamps without copying OTPs, passwords, full payment details, or unnecessary personal data.
3. Determine affected users and data with the appropriate platform and legal support.
4. Notify affected users and authorities when required by applicable law and policy.
5. Record remediation and verify that the original exposure path is closed before restoring affected functionality.
