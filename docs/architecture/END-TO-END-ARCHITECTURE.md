# Product Store end-to-end architecture

Product behavior and acceptance criteria are cataloged in [Product features and user stories](../product/PRODUCT-FEATURES-AND-USER-STORIES.md); the system's UML use-case, component, domain, sequence, and state models are in [UML system models](UML-SYSTEM-MODELS.md).

## Production request and data flow

```mermaid
flowchart LR
    Shopper[Shopper or seller browser]
    Static[Cloudflare Pages static frontend]
    Runtime[Generated public runtime config]
    Functions[Cloudflare Pages Functions<br/>/api/v1/*]
    D1[(Cloudflare D1<br/>accounts, catalog, orders,<br/>roles, community, readable chat)]
    R2[(Cloudflare R2<br/>managed media objects)]
    Resend[Resend email API]
    Twilio[Twilio Verify]
    Delivery[Seller delivery<br/>cash on delivery]

    Shopper --> Static
    Static --> Runtime
    Static -->|same-origin API calls| Functions
    Functions --> D1
    Functions -->|upload/read/delete managed objects| R2
    Functions -->|email verification and sign-in codes| Resend
    Functions -->|phone verification codes| Twilio
    Functions -->|order record and stock operations| D1
    Shopper -->|pays seller at delivery| Delivery
```

## Components

| Component | Responsibility |
|---|---|
| Browser frontend (`index.html`, `app.js`, CSS and static assets) | Product discovery, profiles, community, seller workflows, and checkout UI |
| `build-pages.mjs` | Copies the frontend into `dist/` and generates `runtime-config.js` from build settings |
| Cloudflare Pages | Serves static assets and routes same-origin `/api/v1/*` requests to Pages Functions |
| Pages Functions (`functions/api/v1/[[path]].js`) | Authentication and authorization, validation, quotas, order/catalog logic, file handling, and API responses |
| D1 | Persistent production relational data; schema changes are in `migrations/` |
| R2 | Managed seller, community, profile, and shop image objects; the application stores object keys/metadata in D1 |
| Authentication | Application username/password and email OTP. Google sign-in is disabled in the current release candidate UI and API by default; the API can be re-enabled only by an explicit server-side `GOOGLE_SIGN_IN_ENABLED=true` setting. |
| Resend | Email verification, sign-in, and recovery messages |
| Twilio Verify | Phone verification provider integration. Phone sign-in UI is currently disabled; do not advertise SMS/WhatsApp authentication until real delivery has been tested. WhatsApp is disabled. |
| Phone data protection | A dedicated Cloudflare secret derives separate AES-GCM encryption and HMAC lookup keys. Phone identities and seller application contact numbers are encrypted before D1 writes; account lookups use a unique keyed HMAC index. |
| Personal-data protection | `PERSONAL_DATA_KEY` derives separate AES-GCM keys for account emails, order delivery details, and seller business addresses. Account email lookup uses a keyed HMAC fingerprint; seller application phone contacts use the separate `PHONE_DATA_KEY`. New writes store ciphertext; legacy values require the superadmin backfill after migration `0026` is applied. |
| Notifications | Persistent D1 notifications are scoped to each recipient. Order lifecycle events notify shoppers and seller members; admins can send audited in-app announcement campaigns with expiry and disable controls. Campaign delivery/read counts are available to administrators. |
| Delivery applications | D1 stores delivery-partner and packaging applications, with the phone encrypted at rest. Administrators can review and decide; applicants and administrators receive in-app status notices. Applications do not create a delivery account role or fulfillment workspace. |
| Superadmin resource view | A superadmin-only endpoint reads D1 database size using a read-only Cloudflare API token and totals R2 object sizes through the configured bucket binding. It is on-demand and does not automatically raise application caps. |
| Seller delivery/payment | The current checkout records an order for cash on delivery. The platform has no online payment processor configured. |

Chat messages in the current release are stored as readable text by the service. They are not end-to-end encrypted, and no administrator-set or user-recovery chat key is used.

The project also contains a FastAPI/PostgreSQL backend scaffold under `backend/`. It is not the deployed storefront API and does not currently implement the full production feature set.

## Important flows

### Signup and sign-in

1. The browser submits a signup request to same-origin Pages Functions.
2. The API validates input, checks existing identities and username uniqueness, and enforces configured account quotas.
3. D1 conditional inserts enforce the total and account-type caps at write time.
4. Email verification and sign-in codes are delivered by Resend. Phone OTP UI is disabled pending delivery validation.
5. Successful authentication creates a server-side D1 session and returns an `HttpOnly`, `Secure`, `SameSite=Lax` cookie with a CSRF token for mutations.
6. Google sign-in is disabled in the application UI and API by default. Verified Google-only members can request a password-reset link to establish an application password; email/password and email OTP remain the supported customer-facing paths.

Phone numbers are never used as plaintext D1 account identifiers after migration `0017_phone_data_protection.sql`. Existing plaintext rows require the idempotent superadmin backfill after the key is configured. Keep that key stable and backed up; key loss prevents account lookup and recovery of encrypted seller contact numbers.

### Seller catalog and media

1. An approved seller submits product details to the API.
2. The API checks seller membership/status, validates product details, and performs a conditional D1 insert subject to the per-shop product cap.
3. Uploads are checked for declared type, size, and supported file signature.
4. Managed objects are written to R2 and tracked in D1. If the conditional D1 registration fails, the API attempts to delete the newly written object.
5. Media reads pass through API routes that check the associated record and access policy.

### Checkout and order fulfillment

1. The browser submits the shipping/contact and payment-at-delivery choice.
2. The API encrypts delivery name, phone, address, district, and postal code with `PERSONAL_DATA_KEY`, then records the order and order items in D1 and notifies active seller members.
3. Seller order status transitions are server-validated: placed → accepted → packed → in transit → delivered. A seller rejection is separately recorded in the order event history and notifies the shopper.
4. The seller fulfills the order and collects cash at delivery. The platform does not collect, tokenize, or process the buyer's payment.

### Notifications and resource visibility

- Each signed-in account can read and mark only its own in-app notifications.
- Admin announcements support shopper, seller, or all-active-account audiences and create an audit record. They do not provide email or SMS delivery.
- Announcement campaigns may expire after one, seven, or thirty days, or remain active indefinitely. Administrators can disable a campaign; expired/disabled campaign notices are omitted from recipient lists and unread counts. The admin history reports recipient, delivered, and read counts.
- Delivery-work applications require a signed-in, verified account and collect role, contact, district, transport, availability, and optional experience/note. Contact phones are encrypted; one submitted application per member is allowed. Admin review decisions notify the applicant. Approval is only an application decision and does not create a new marketplace role or seller privileges.
- Saved picks are shopper-only in the API and UI. The account's saved list is loaded from the server so it can include saved products outside the currently loaded catalog page.
- Cloud resource usage is visible only to superadmins. It requires `CLOUDFLARE_API_TOKEN` with D1 Read permission, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_D1_DATABASE_ID`, and the `PRODUCT_MEDIA` binding. R2 bytes are summed from object listings; this is not a billing meter.

## Deployment environments

- **Production:** Cloudflare Pages project with production D1 and R2 bindings; checkout (cash on delivery only), community features, and seller product videos are enabled.
- **Preview:** Separate preview D1/R2 bindings; checkout and community features are disabled. Seller product video uploads are enabled by the current preview variable.
- Keep environment-specific values and secrets in Cloudflare settings; do not copy production credentials into preview.

## Boundaries and operational notes

- Quotas and role checks are API/D1 enforced; the frontend only reflects the public feature flags.
- D1 metadata counts are not the same as a full R2 bucket inventory or billed usage. The superadmin resource endpoint performs an on-demand listing with a safety cap; it is not a billing meter.
- Application capacity limits are configured through protected deployment variables. The superadmin usage panel is read-only and does not change Cloudflare quotas or application caps.
- The production database's single-superadmin unique index is provided by migration `0016_single_superadmin.sql`; it must be applied as part of a rehearsed release.
- The system diagram describes the current implementation, not a claim of independent certification, guaranteed availability, or complete protection against compromise.
