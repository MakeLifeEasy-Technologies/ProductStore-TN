# Product Store pilot capacity

## Current pilot defaults

The limits below are enforced by the Pages API, not just by disabled UI controls. D1 conditional writes protect the core account, seller, product, and media limits when requests race.

| Resource | Pilot limit | Enforcement |
|---|---:|---|
| Total accounts | 50 | Signup checks and conditional account inserts |
| Shopper accounts | 40 | Signup checks and conditional account inserts |
| Seller accounts / shops | 10 | Signup and seller creation checks |
| Admin accounts | 3 | Conditional role grants |
| Superadmin accounts | 1 | Database unique partial index in migration `0016_single_superadmin.sql` |
| Products per shop | 20 | Conditional product insert |
| Seller media assets per shop | 20 total photos/videos | Conditional R2 asset registration; photos up to 10 MiB and videos up to 40 MiB each |
| Community media per account | Up to 5 photos and 5 videos | Conditional R2 asset registration; photos up to 10 MiB and videos up to 40 MiB each |
| Account or shop avatar | One current avatar for each account and shop | Replaces the previous avatar; maximum 5 MiB per image |
| Product videos | Enabled in production and preview | `SELLER_VIDEO_UPLOADS_ENABLED = "true"` |
| Product image references | One media field per product | Current product data model |

The shop count is capped independently from account count. A seller account must also have an approved shop to publish products. The current pilot defaults are duplicated in `functions/api/v1/[[path]].js` and `wrangler.toml`; keep them aligned when changing them.

### Environment settings

Cloudflare Pages runtime variables:

- `SIGNUP_USER_LIMIT`
- `SIGNUP_SHOPPER_LIMIT`
- `SIGNUP_SELLER_LIMIT`
- `ADMIN_ROLE_LIMIT`
- `SELLER_PRODUCT_LIMIT`
- `SELLER_MEDIA_ASSET_LIMIT`
- `COMMUNITY_MEDIA_ASSET_LIMIT`
- `SELLER_VIDEO_UPLOADS_ENABLED`

`DISABLE_CHECKOUT` is a frontend build setting and is separate from these capacity limits. In the production Pages configuration it is currently `false`; the preview configuration sets it to `true`.

## Baseline usage

The preceding production D1 inspection reported:

- 6 accounts: 2 shoppers and 4 seller accounts
- 4 seller stores
- 1 active admin role and 1 active superadmin
- 0 products
- 0 tracked seller-media or profile-media objects

This is a historical baseline from the earlier production check, not a refreshed measurement made during this change. Check the superadmin-only `GET /api/v1/admin/pilot-usage` endpoint before making capacity decisions. It reports D1-tracked media and account usage; it is not a direct R2 bucket inventory or a billing report.

## Storage estimate and caveats

The still-image-only estimate below assumes every image slot is filled. It is not a full upper bound while video uploads are enabled:

- Seller images: 10 shops × 20 assets × 10 MiB = 2,000 MiB
- Community photos: 50 accounts × 5 photos × 10 MiB = 2,500 MiB
- Account and shop avatars: up to 60 avatars × 5 MiB = 300 MiB
- Still-image subtotal: about 4,800 MiB (4.69 GiB), before metadata and any untracked/orphaned objects

Videos can increase usage substantially: the seller limit permits up to 20 total media assets per shop, and the community limit permits up to 5 videos per account, at up to 40 MiB each. These per-file and per-account limits do not create a global R2 byte ceiling.

This is an estimate, not a hard R2 storage ceiling. The application has no global bucket-byte quota or automatic orphan-object reconciliation. Failed cleanup, legacy uploads, and manually uploaded objects can make actual bucket usage differ from the estimate. Product records can also accept an external HTTPS media URL; those files do not consume this project's R2 quota and are not covered by the managed-upload checks.

## Operating the limits

1. Observe usage with the admin pilot-usage endpoint and Cloudflare's R2 usage dashboard.
2. Treat reaching a limit as a planned pilot pause, not a reason to silently raise caps.
3. For a cap change, update production and preview variables, the API fallbacks, this document, capacity estimates, and relevant tests together.
4. Before increasing media caps, estimate worst-case bytes and check the actual R2 bucket usage and billing tier.
5. Videos are currently enabled. Monitor video storage, bandwidth, moderation, retention, and cost; disable uploads if the operational budget or review process is not ready.
6. Migration `0016_single_superadmin.sql` is part of the production migration chain; do not describe it as pending. Verify applied migration history before any schema change.
