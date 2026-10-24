# ProductStore TN 1.0.0 release documents

This folder is the single release-document set for the current Tamil Nadu pilot. These are internal engineering and operating references, not legal advice, a security certification, or a claim of worldwide production readiness.

## Recommended reading order

1. [Operator FAQ and release handover](./ProductStore-TN-Operator-FAQ-and-Release-Handover.md) — current deployment, settings, and common operating questions.
2. [Feature, testing, and security report](./ProductStore-TN-1.0.0-Release-Feature-Security-Testing-Report.md) — shipped behavior, verification evidence, and known limits.
3. [End-to-end architecture](./END-TO-END-ARCHITECTURE.md) — request flow, integrations, and implementation boundaries.
4. [Zero Trust and security posture](./ZERO-TRUST-AND-SECURITY.md) — implemented controls, limitations, and operational responsibilities.
5. [Pilot capacity](./PILOT-CAPACITY.md) — enforced quotas, historical usage baseline, and storage caveats.
6. [Worldwide release checklist](./WORLDWIDE-RELEASE-CHECKLIST.md) — future expansion checks; it is not a sign-off for the current pilot.

## Current release snapshot

- Custom storefront: <https://store.makelifeeasy.co.in>
- Recorded Pages deployment: <https://e89cb713.productstoretn-mvp.pages.dev>
- Application-code reference: `b9de764`
- Checkout is enabled for cash on delivery only; the platform does not process online payments.
- Community features and seller video uploads are enabled.
- The production catalog was empty at the latest documented check. A real production seller page and QR scan have not been validated.
- Current service-stored chat messages are readable by the service and are not end-to-end encrypted.

Recheck the live deployment and configuration before relying on this snapshot for operational decisions. Do not place provider secrets, personal account credentials, or private customer data in these documents.
