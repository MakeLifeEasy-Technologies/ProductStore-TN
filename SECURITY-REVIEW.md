# Security review: public profile post controls

**Reviewed:** 2026-10-27  
**Scope:** Public community profiles, Innovate feed, public seller shops, and the post edit/delete API paths. This was a focused review of the reported issue, not a full application security audit.

## Finding

| # | Severity | File | Lines | Finding | Confidence | Status |
|---|----------|------|-------|---------|------------|--------|
| 1 | ⚪ LOW | `app.js` | 1929-1930 | Guests could see “Edit caption” and “Delete post” on a public profile. The profile response omitted `author_id`, so comparing two missing values incorrectly treated the post as owned. The API still required an authenticated, verified session and CSRF token, and limited edits/deletes to the authenticated author; anonymous or non-owner mutations were rejected. | 10/10 | Fixed in `ac60d04` |

## Remediation

- The public profile response now includes each post's author ID.
- The client renders owner controls only when a signed-in user's ID and a present post author ID match.
- Seller-authored posts are filtered from the Innovate feed; seller posts on public seller profiles are labeled **Shop updates**.
- The existing API authentication, CSRF, and author-ownership checks remain in place.

## Verification

- Confirmed on the live public profile that guests see no edit/delete controls and seller posts appear under **Shop updates**.
- Confirmed the live Innovate feed does not display seller posts.
- Pages tests: 106 passed, 0 failed.
- Production build and live health/readiness checks passed.

No exploitable vulnerability was identified in the reviewed paths. This report does not certify the rest of the application or replace a comprehensive security audit.
