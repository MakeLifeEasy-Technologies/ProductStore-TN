# Product Store Launch, Marketing, Reliability, and Collaboration Guide

This guide describes how to introduce Product Store TN to customers and sellers without promising capabilities the application does not yet provide. Treat the launch plan as a sequence of product, operational, and marketing gates—not as a one-day advertising event.

## 1. Product and launch position

Product Store TN is intended to help people discover products from Tamil Nadu sellers. The Pages/D1 application includes accounts, catalog, seller approval, product and order flows, saved/followed products, and encrypted-message scaffolding. Checkout is intentionally disabled for all users; no payment provider is connected and delivery is seller-managed. Seller application forms, managed photo/video uploads, and superadmin employee-access management require the latest code, migrations, R2 buckets, and deployment before they are available in production. Paid marketing packages are not offered; the free seller package is the only launch package.

Until the remaining deployment and operational gates are completed:

- Market the live service as a **catalog/discovery and seller onboarding experience**, not a complete online shopping or delivery service.
- Do not claim secure checkout, payment protection, guaranteed delivery, verified products, returns, or buyer protection unless the relevant policies and working product capabilities have been implemented and operationally tested.
- Do not spend heavily to acquire buyers before sellers have accurate listings, available inventory, clear contact/fulfillment expectations, and a supported way to complete a transaction.
- Keep calls to action aligned with the available experience (for example, discover products or apply as a seller). If transactions are handled outside the application during a pilot, explain that plainly and define how complaints, cancellations, and refunds are handled.

## 2. Launch in stages

### Stage A — readiness and positioning

1. Choose the first audience, launch geography, product category, and seller criteria. Start narrow enough to build a useful catalog and support sellers well.
2. Interview a small group of intended buyers and sellers. Validate what they need to trust a listing and what action they expect after viewing a product.
3. Prepare truthful descriptions of the service, seller onboarding steps, product listing standards, contact/support route, and current limitations.
4. Set launch goals and a stop condition before spending on promotion. Choose outcomes tied to the current product, such as qualified seller applications, complete active listings, and product detail engagement.

### Stage B — invite-only pilot

Invite a small cohort of sellers and buyers. Review listing quality, category coverage, seller onboarding friction, mobile usability, support workload, and whether the catalog creates useful discovery. Get permission to use seller names, logos, photographs, testimonials, and customer feedback in promotions. Keep pilot data synthetic in staging and real-user data in production only with an appropriate privacy notice and access controls.

### Stage C — controlled public launch

Promote only after the production checklist in this guide passes. Increase campaigns in steps. Review seller/listing quality, support requests, and application health after each step before raising spend or expanding geography.

### Stage D — expand after evidence

Expand categories and regions when supply is current, the team can support sellers, and measured traffic leads to the next real product action. Add checkout, payments, media, or logistics only after those domains have written product rules, implemented flows, security tests, and operational ownership.

## 3. Marketing system and measurement

### Campaign setup

- Maintain one source of truth for campaign name, owner, audience, channel, dates, landing URL, creative version, spend, and intended outcome.
- Use consistent UTM parameters, such as `utm_source`, `utm_medium`, and `utm_campaign`. Use lowercase stable names; do not put names, emails, phone numbers, or other personal data in URLs.
- Test every campaign link on mobile and desktop, while logged out and logged in where applicable. Confirm the landing page, product, seller, language, and call to action match the advertisement.
- Keep a pause switch: identify who can pause a campaign, remove a misleading creative, and update the landing page if the catalog or service is unavailable.

### Product analytics

Define a small event taxonomy before adding analytics. Candidate events for the current product include `landing_view`, `catalog_view`, `search_used`, `product_view`, `seller_application_started`, and `seller_application_completed`. Record only the fields needed to evaluate the funnel, such as campaign attribution and page/category identifiers. Never include passwords, session/account tokens, email addresses, phone numbers, message contents, or payment information in analytics events or URLs.

Choose a privacy-conscious analytics approach, document retention and access, and show any required notice/choice before collection. Verify current legal and platform requirements for the intended markets with qualified counsel; this guide is not legal advice. Keep aggregate campaign reporting separate from operational logs.

### Useful measures

| Goal | Example measure | Interpretation |
|---|---|---|
| Seller supply | qualified seller applications; approved sellers with complete active listings | More signups alone do not mean the catalog is useful. |
| Buyer discovery | catalog-to-product-detail rate; searches with useful results; returning visitors | Segment by category, region, device, and campaign where privacy rules allow. |
| Listing quality | required-field completeness; stale/unavailable listing reports; moderation turnaround | Protect trust before increasing reach. |
| Campaign efficiency | cost per qualified seller; cost per engaged catalog visitor; attributable return visits | Do not optimize for impressions or clicks alone. |
| Reliability | availability, user-facing error rate, p95 latency, failed email jobs, support incidents | Pause promotion when the service or support capacity is degraded. |

Because checkout is disabled, do not label a product view, external contact, or signup as a purchase. Define funnel steps with their actual names and report their limitations.

## 4. Channels and partnership ideas

Start with channels where the team can create useful, authentic product stories and support responses:

- **Seller-led content:** seller introductions, production/process stories, product explainers, and catalog collections, published with permission.
- **Local communities and organizations:** artisan groups, business associations, district-level networks, colleges, and events. Agree on audience, responsibilities, promotion dates, and how leads are handled.
- **Creators and affiliates:** use a written brief, approved claims, disclosure of any paid or gifted relationship, unique campaign links/codes that do not expose personal data, and a simple method to report inaccurate claims.
- **Search and educational content:** publish original, accurate pages about sellers, products, and regional categories. Use canonical URLs, meaningful titles/descriptions, accessible images/alt text, sitemap/robots rules, and social preview metadata. Do not create thin duplicate pages or structured data that claims unavailable pricing, stock, reviews, shipping, or checkout behavior.
- **Paid social/search:** begin with capped experiments and one hypothesis per campaign. Confirm the destination and current platform policies before launch; stop spend when measurement, destination reliability, or support coverage is unclear.
- **Email and messaging:** use only contacts collected with the appropriate permission and an easy way to stop future marketing. Keep transactional account emails separate from promotional campaigns.

Potential collaborations include sellers, local producer groups, photographers, content creators, event organizers, logistics providers, payment providers, and technology vendors. A collaboration is useful when it improves a defined customer or seller outcome and has a clear owner, measurable result, and safe data boundary.

### Collaboration agreement checklist

Write down:

- purpose, audience, deliverables, dates, owner on each side, approval and escalation contacts;
- compensation, commissions, gifts, referral attribution, cancellation terms, and responsibility for taxes/invoices as reviewed by the parties' advisors;
- permitted use and duration of names, logos, photographs, testimonials, and campaign content;
- approved claims and required sponsorship/affiliate disclosures;
- whether any personal data is shared, the minimum required fields, permitted use, retention/deletion, access, and incident notification route;
- support ownership, seller/customer complaints, content moderation, and campaign pause/termination process;
- technical access needed, its expiry, and how it will be revoked.

Do not share production database access, cloud credentials, admin accounts, user exports, or session tokens with a collaborator. Use separate least-privilege accounts, expiring access, a sandbox or test data for integrations, and a named internal owner. Any future API/webhook integration should use authentication, request signing where appropriate, idempotency, input validation, bounded retries/timeouts, audit logs, and a revocation procedure.

### Reusable outreach drafts

**Seller invitation**

> Subject: Invitation to list with Product Store TN
>
> Hello [name],
>
> We are preparing a focused Product Store TN catalog for [category/region] and would like to learn whether it could help people discover your products. Seller applications and product listings are available after review; checkout is currently turned off, and the marketplace does not collect payments or provide managed delivery. Would you be open to a short conversation about your catalog, listing requirements, and how you currently serve customers?
>
> Thanks,\
> [owner / contact]

**Creator or community partner inquiry**

> Subject: Possible Product Store TN collaboration about [topic]
>
> Hello [name],
>
> We are exploring a small collaboration about [specific Tamil Nadu seller/category story]. Your work on [specific relevant topic] may be a good fit. The product currently provides seller onboarding and catalog discovery; it does not yet process checkout or delivery. If you are interested, could you share your audience fit, proposed format, rates/terms, and content usage expectations? Any paid, gifted, or affiliate relationship would be agreed and disclosed clearly.
>
> Regards,\
> [owner / contact]

Do not imply the recipient has agreed to participate. Verify all facts, terms, and claims with the partner before publishing.

## 5. First 30-day pilot worksheet

This is a sequencing template, not a promise of results. Complete the release gate before paying to drive broad consumer traffic.

| Period | Work | Exit evidence |
|---|---|---|
| Days 1–7: prepare | Select one initial category/area; talk to sellers and intended buyers; define listing standards, audience, support contact, and the product's current limits. | A reviewed landing page, accurate listings, named campaign owner, and agreed support/stop criteria. |
| Days 8–14: seed and validate | Onboard a small seller cohort; review listing accuracy and availability; test mobile pages, search/discovery, application flow, analytics, and production smoke checks. | Sellers approve the public content; broken or misleading paths are fixed; the operator can see errors and pause traffic. |
| Days 15–21: controlled pilot | Invite a limited audience through seller/community channels; use unique campaign links; collect structured feedback; review service health and support requests daily. | A short report of qualified visits, useful product discovery, seller feedback, incidents, and unresolved blockers. |
| Days 22–30: decide | Fix the highest-impact issue; repeat the best-performing truthful content in a small controlled run; compare results by channel and listing quality. | Written proceed/pause decision, next experiment, owner, spending cap, and reliability review date. |

### One-page campaign brief

```text
Campaign and owner:
Audience / region / category:
Hypothesis to learn:
One intended action supported by the current product:
Creative claim and evidence that it is accurate:
Landing page (must match the creative):
Channel / start and end date:
UTM source / medium / campaign:
Success event and measurement window:
Spend or effort cap:
Pause rule (service issue, inaccurate listing, or support overload):
Partner permissions / disclosures:
Result, learnings, next decision:
```

Change one main variable per small experiment when practical. Review whether traffic was relevant and the destination delivered what the message promised before increasing spend. Google Ads guidance specifically emphasizes relevance between the ad and destination, useful landing-page content, and mobile usability; Google Search Central likewise recommends making pages useful to people and understandable to search engines ([Google Ads landing-page guidance](https://support.google.com/google-ads/answer/6238826), [Google Search developer guide](https://developers.google.com/search/docs/fundamentals/get-started-developers)).

## 6. Technical standards before advertising

### Web experience

- Serve the site and API through HTTPS; use the production UI origin and API base consistently.
- Check small-screen layout, keyboard navigation, focus visibility, form labels/errors, contrast, and screen-reader names on critical pages.
- Use compressed, rights-cleared media with useful alt text/captions. Before advertising uploads, verify the production R2 buckets, migrations, supported media limits, playback on mobile, and moderation/support procedures.
- Set page titles, descriptions, canonical URLs, favicon, Open Graph/social preview image, and a working not-found page. Keep metadata and search snippets accurate as features change. Search visibility is not guaranteed; prioritize useful, indexable pages over keyword repetition.
- Make loading, no-results, offline/API-error, and stale-listing states clear. Avoid rendering a success message before the backend confirms a write.
- Test production API configuration and cookie/CSRF behavior from the actual public origin. Never include secrets in frontend build output.

### Analytics and campaign links

- Validate analytics events in browser dev tools or a test property before launch; confirm they do not contain direct identifiers or credentials.
- Confirm UTM values survive redirects and are not accidentally copied into sensitive routes or support screenshots.
- Use a separate analytics dashboard/account with minimal staff access. Set retention and export rules; review access periodically.
- Do not put personal data or authentication tokens in QR codes, referral codes, URLs, or campaign spreadsheets.

### Search and accessibility

- Make public product and seller pages crawlable only when they are meant to be public and contain enough accurate information.
- Provide stable canonical links, sitemap, robots rules, meaningful headings, language metadata, and text alternatives for meaningful images.
- Check social previews in target platforms and use content that has permission for commercial use.
- Avoid misleading ratings, scarcity, stock counts, discounts, or seller-verification badges unless their meanings are defined, backed by data, and explainable to users.

## 7. Reliability standards for launch

Reliability is part of marketing: promotion can turn a small defect into many failed visits quickly. Before a campaign, define numerical objectives based on business impact and current capacity; do not claim a target is met until it has been measured over a defined window.

### Release gate

- UI build and backend automated checks pass; migration is tested on an empty DB and a previous-release copy.
- Staging smoke flow passes for catalog, signup/login, session/CSRF, email worker, and seller access boundaries.
- Production read-only smoke check passes from the public host; manual browser checks pass at mobile and desktop sizes.
- Database backup exists and a restore has been rehearsed. A single VM plus local PostgreSQL is a single failure domain; document this limitation and recovery owner.
- API and email worker restart under supervision. Readiness, errors, latency, database disk/connections, and outbox age/retries are visible to the operator.
- Rollback artifact, decision owner, contact route, and stop/rollback thresholds are known before campaign spend is raised.

### During campaigns

- Start with a small traffic increment and watch health, response errors, p95 latency, database CPU/connections/disk, worker backlog, email failures, and support volume.
- Stop or throttle promotion if readiness degrades, login/catalog pages fail, customer-facing errors rise above the agreed threshold, listings are materially inaccurate, or support cannot respond.
- Keep an incident note with impact, timestamps, release/campaign IDs, decisions, and recovery. Communicate plainly if customers were affected; do not speculate or hide known impact.
- After recovery, verify critical user paths and data integrity before restarting campaigns. Review the incident and update tests, alerts, and the release checklist.

### Resilience and scale

- Keep PostgreSQL private, secrets outside source/build artifacts, and backups off the VM. Test restoration, not only backup creation.
- Keep session/rate-limit/durable state in shared services such as PostgreSQL; do not rely on one process's memory or VM-local user-upload storage.
- Use bounded database connections and pagination. Benchmark representative catalog queries before increasing workers, adding caches, or scaling VM size.
- Keep media in object storage when uploads are implemented; deliver public media through a CDN where appropriate.
- Load test staging with realistic data before a large campaign. Avoid production load testing unless it is explicitly planned, bounded, and approved by the service owner.

## 8. Suggested 90-day operating rhythm

| Period | Product/operations | Marketing/collaboration |
|---|---|---|
| Weeks 1–2 | Confirm launch scope, product limitations, support owner, analytics/privacy design, production runbook, reliability thresholds. | Interview buyers/sellers; agree on positioning and initial region/category; recruit a small seller cohort. |
| Weeks 3–4 | Complete launch gate, listing moderation process, smoke checks, backups/restore rehearsal, support/incident drill. | Prepare permitted seller stories, campaign links, landing page, content calendar, and partnership briefs. |
| Weeks 5–6 | Run pilot; track errors and support load; fix onboarding/catalog issues before expanding. | Invite-only campaign; weekly review of qualified sellers, listing quality, catalog engagement, and feedback. |
| Weeks 7–10 | Improve reliability and product fit; hold feature work that does not resolve a proven blocker. | Run small channel experiments with caps; stop low-quality traffic and repeat effective, truthful content. |
| Weeks 11–13 | Review capacity, restore test, incidents, and next product-domain readiness. | Decide whether to expand region/category, deepen seller partnerships, or pause for checkout/fulfillment work. |

The schedule is a planning template; use evidence and support capacity to decide when to expand.

## 9. Launch record

```text
Launch/campaign name and owner:
Audience, geography, category:
Product capabilities advertised:
Explicit exclusions/limitations disclosed:
Landing URL and UTM campaign:
Seller/content permissions confirmed:
Analytics/privacy review owner:
CI/staging/production smoke results:
Reliability targets and observation window:
Support and incident contacts:
Spend cap and pause authority:
Collaboration agreements/access expiry:
Launch decision and review date:
```

Review this document as capabilities, policies, vendors, and launch markets change. Verify current advertising, privacy, consumer, tax, and platform obligations with qualified advisors before public campaigns or commercial collaborations.
