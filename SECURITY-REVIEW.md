# ProductStore TN security review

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

## Repository-wide follow-up review

**Reviewed:** 2026-10-27
**Scope:** Repository-level review of authentication and sessions, authorization, input/output handling, API protections, configuration, dependencies, and tracked/reachable repository history. This was not a penetration test or a certification of production security.

### Summary

No confirmed exploitable security vulnerabilities were identified in this follow-up review. This does not establish that the application is secure in every respect: production configuration, platform controls, and current third-party vulnerability advisories were not fully verifiable from the repository.

### Controls observed

- The application uses server-side sessions. The browser receives a `Secure`, `HttpOnly`, `SameSite=Lax` cookie; the database stores a hash of the session token, with session expiry and revocation.
- Mutating authenticated requests check the request origin and a CSRF token.
- The reviewed administrative operations require administrator authorization. Reviewed order operations scope access to the relevant owner.
- The reviewed database queries use parameter binding, and inspected data-driven UI paths escape HTML output.
- Passwords use a password-hashing flow. This review did not independently benchmark its parameters or assess resistance to offline cracking.

These are observations about inspected code paths, not a guarantee that every endpoint or rendering path has equivalent protections.

### Findings

No confirmed vulnerabilities to report from this follow-up review.

### Known product limitation

Marketplace messages are stored in readable form by the service and are not end-to-end encrypted. Users should not send passwords, payment details, or other sensitive information in messages. The application displays a warning about this.

### Not verified

- Deployed Cloudflare secret values, their strength or rotation, and Cloudflare account access policies. Secret names are present in the production Pages environment; values were not accessed.
- Database permissions and backup/recovery configuration.
- Whether any infrastructure outside the repository separately deploys or exposes the Python backend. Repository architecture documentation identifies it as an undeployed scaffold.
- A complete live test of every endpoint, role boundary, and browser-rendering path.

Tracked-file and reachable-history checks did not identify committed environment files or credential-shaped secrets. Secret values were not printed or inspected. Wrangler identified the latest production Pages deployment as commit `f41214a`, reported no D1 migrations to apply, and confirmed the production R2 bucket's public `r2.dev` access is disabled with no custom domain attached.

### Validation and recommended follow-up

The review reported that `npm run test:pages` passed. `npm audit --omit=dev` reported no production npm advisories; `uv audit --locked` reported no known vulnerabilities in 51 backend packages. Before treating the service as production-assured, verify Cloudflare secret rotation and account access policies, database permissions and backups, and run an authorized deployment-level security assessment.

## CVE and runtime follow-up

**Reviewed:** 2026-10-27

- `npm audit --omit=dev` completed with **0 reported production dependency vulnerabilities**. `uv audit --locked` reported no known vulnerabilities in 51 backend packages. Advisory checks reflect the data available at review time and are not a guarantee against newly published or unindexed vulnerabilities.
- The repository configures Node.js 22 for build tooling. The Pages Functions deployment is not configured as a Node.js server runtime; production runtime behavior still depends on the deployed Cloudflare configuration.
- The repository architecture documentation identifies the separate Python backend as an undeployed scaffold. Infrastructure outside the repository was not independently inventoried.
- No PHP source or Composer manifest, `php2shell` reference, or eMudhra/emSigner integration was identified in the repository. The term “php2shell” did not identify a specific CVE in the checks performed. eMudhra emSigner advisories are product/version-specific; repository inspection alone cannot establish exposure to those advisories.

No confirmed Node.js RCE or dependency CVE affecting the reviewed repository was identified. A live storefront response check found `X-Content-Type-Options` and `Referrer-Policy`, but no CSP, HSTS, or frame protection. The changes now add those headers to static Pages assets and API responses; they are deployed to Preview, not Production. This is a limited assessment, not a declaration that the production service is immune to CVEs. To assess a particular “php2shell” issue, provide its exact CVE or advisory identifier. If the deployed service uses emSigner outside this repository, verify its product version and vendor patches separately.

## Follow-up hardening in this checkout

- Pages static assets now receive a Content Security Policy, HSTS, frame protection, MIME-sniffing protection, a referrer policy, and a restrictive Permissions Policy. API responses receive HSTS on HTTPS and the applicable response headers.
- CI now audits production npm dependencies and runs the locked Python backend tests, Ruff, and `uv audit`.
- Preview deployment: `face544` at `https://feature-security-hardening.productstoretn-mvp.pages.dev/`. After the approved Preview-only D1 migrations, readiness and public catalog/reference APIs returned HTTP 200; the guest Discover flow loaded with no CSP violations, console errors, or failed requests. Production remains on `f41214a` and has not received the header changes.
- Comprehensive operational audit logging, external alert delivery, database/backup access policy, secret rotation review, a full authorized live security assessment, and an accessible successful GitHub Actions run remain open.
- Verification in this checkout: Pages tests **108 passed, 0 failed**; production npm audit **0 reported vulnerabilities**; `uv audit --locked` **no known vulnerabilities in 51 packages**; backend Ruff passed. The backend test suite could not be completed locally because no PostgreSQL server is available; CI now provisions PostgreSQL and runs migrations and seed data before those tests. The local Pages preview parsed the header rule and rendered the guest flow without CSP violations.
