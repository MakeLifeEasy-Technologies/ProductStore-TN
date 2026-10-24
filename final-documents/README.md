# ProductStore TN 1.0.0 release documents

This folder is the single release-document set for the planned 1.0.0 Tamil Nadu launch. The site has an earlier pre-release deployment, but version 1.0.0 has **not** been released. These are internal engineering and operating references, not legal advice, a security certification, or a claim of worldwide production readiness.

## Recommended reading order

1. [Operator FAQ and release handover](./ProductStore-TN-Operator-FAQ-and-Release-Handover.md) — current deployment, settings, and common operating questions.
2. [Feature, testing, and security report](./ProductStore-TN-1.0.0-Release-Feature-Security-Testing-Report.md) — shipped behavior, verification evidence, and known limits.
3. [End-to-end architecture](./END-TO-END-ARCHITECTURE.md) — request flow, integrations, and implementation boundaries.
4. [Zero Trust and security posture](./ZERO-TRUST-AND-SECURITY.md) — implemented controls, limitations, and operational responsibilities.
5. [Pilot capacity](./PILOT-CAPACITY.md) — enforced quotas, historical usage baseline, and storage caveats.
6. [Worldwide release checklist](./WORLDWIDE-RELEASE-CHECKLIST.md) — future expansion checks; it is not a sign-off for the current pilot.
7. [1.0.0 deployment and secrets guide](./RELEASE-DEPLOYMENT-GUIDE.md) — secure Cloudflare setup, migrations, backfill, deployment, and live acceptance checks.

## Earlier pre-release deployment snapshot

- Custom storefront: <https://store.makelifeeasy.co.in>
- Recorded Pages deployment: <https://e89cb713.productstoretn-mvp.pages.dev>
- The recorded deployment is not the 1.0.0 release.
- Checkout is enabled for cash on delivery only; the platform does not process online payments.
- Community features and seller video uploads are enabled.
- The production catalog was empty at the latest documented check. A real production seller page and QR scan have not been validated.
- Current service-stored chat messages are readable by the service and are not end-to-end encrypted.

Recheck the live deployment and configuration before relying on this snapshot for operational decisions. Do not place provider secrets, personal account credentials, or private customer data in these documents.

## Planned 1.0.0 release — not yet deployed

The 1.0.0 release adds persistent notifications, order state alerts, admin announcements, superadmin Cloudflare D1/R2 usage reporting, disables Google sign-in in both the application UI and API by default, and encrypts account emails, checkout delivery details, seller application contact details, and seller business addresses. Email lookup uses a keyed HMAC fingerprint; stored email content is AES-GCM encrypted. Verified Google-only members can set an application password through the existing email password-reset flow.

Production code is deployed, migrations `0024`–`0026` are applied, the legacy personal-data backfill is complete, and count-only verification returned zero plaintext legacy account emails, order fields, and seller addresses. Production secrets `PERSONAL_DATA_KEY` and `CLOUDFLARE_API_TOKEN` are configured; values remain encrypted and were not read. Seller phone-based account recovery is not enabled; last-four-digit verification must not be used as account recovery. The preview Pages environment currently has no secrets configured.
