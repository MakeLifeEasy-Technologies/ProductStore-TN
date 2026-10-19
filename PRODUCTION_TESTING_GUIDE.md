# Product Store Production Testing Guide

Use this guide to decide whether a Product Store release is safe to deploy and to monitor it after release. Run destructive, load, and failure-injection checks in an isolated staging environment with production-like configuration and synthetic data. Production checks should be read-only or use explicitly designated test accounts and products.

## 1. Current application scope

The UI is a static site. The Python API currently provides authentication and sessions, account verification/recovery email, user and seller profile updates, district/category reference data, public product reads, seller product creation, and seller approval/rejection operations. PostgreSQL is the durable database; email delivery uses a PostgreSQL outbox and a separate worker.

Checkout, payments, media upload, persistent social features, messaging, and rider workflows are not implemented. Do not treat those UI surfaces as production-ready or enable real customer transactions until their backend, security rules, and tests exist.

## 2. Environments and release rules

- **Local:** fast developer feedback; fake data and local PostgreSQL. Never use production secrets or customer data.
- **CI:** repeatable lint, build, API, and migration checks on every change. Use a clean PostgreSQL service for backend integration tests.
- **Staging:** production-like domain/TLS/proxy, PostgreSQL version, cookie policy, SMTP configuration, and worker supervision; synthetic accounts/data only.
- **Production:** deploy only a release that passed CI and staging. Do not run load tests, destructive migration experiments, or fault injection against production.

Keep the tested artifact (Git commit, lockfiles, and preferably immutable image/build artifact) identical to the one promoted to production. Record the release ID, migration revision, test result, deploy time, and operator.

## 3. Pre-merge checks

Run from the repository root unless a command says otherwise.

### UI

```sh
npm run build:pages
```

Review the built site in a browser at desktop and mobile widths. Confirm the configured `API_BASE_URL` points to the intended API; do not put credentials or secrets in frontend build variables. With the API connected, check loading, empty, error, and success states rather than only the happy path.

### Backend

Run from `backend/`:

```sh
uv sync --locked --all-groups
uv run --locked ruff check app migrations scripts tests
uv run --locked python -m pytest -q
uv run --locked alembic upgrade head
uv run --locked alembic check
```

The pytest suite requires PostgreSQL as configured by `DATABASE_URL`. CI should create an isolated disposable database, apply migrations, run tests, and discard the database. Never point the test suite at production. `alembic check` checks model/migration drift against the configured database; also verify upgrades on a fresh database and a restored copy of the previous release schema before shipping migration changes.

### Review the change

- Check the diff for secrets, `.env` files, personal data, local database files, and generated artifacts.
- Check that endpoint paths, request/response fields, auth requirements, and error responses agree between OpenAPI, `ProductStore_Backend_API_Handoff.md`, and `app.js`.
- Require tests for new authorization rules, state transitions, validation, migrations, and bug fixes. Include negative tests (wrong role, another user's resource, invalid/expired token, invalid CSRF token) where relevant.
- Confirm database changes have constraints/indexes where needed, bounded pagination, and no accidental unbounded scans or N+1 reads on hot paths.

## 4. Staging release gate

Use a fresh staging snapshot or synthetic dataset. Record the exact release commit and config revision. Before testing, check that secrets are injected at runtime, HTTPS and host allowlists are correct, PostgreSQL is private, backups are enabled, and both API and email worker have health/restart supervision.

### Migration and startup

1. Restore a recent production-like backup into isolated staging, or build a fresh staging database.
2. Apply the release migration once. Confirm no migration errors, unexpected data loss, or long locks; inspect query plans for new indexes on realistic data sizes.
3. Start the API and worker. Confirm `/health/live` succeeds and `/health/ready` reports ready only after PostgreSQL/migration checks pass.
4. Restart both processes and confirm they recover cleanly. Confirm no credentials or token values appear in logs.

### Browser and API smoke flow

Run with dedicated synthetic buyer, seller, and admin accounts. Keep a record of expected and actual results.

Run the bounded, read-only endpoint check from `backend/` after deployment; the URL should be the public API base ending in `/api/v1`:

```sh
uv run --no-sync python scripts/smoke_check.py --api-base-url https://productstoretn-dev01.makelifeeasy.co.in/api/v1
```

It checks liveness, readiness, districts, categories, and one product-list response. It makes five GET requests, does not authenticate or write data, and does not replace the browser/auth/worker checks below. For local HTTP only, pass `--allow-http` with the local API URL.

- Load districts, categories, product list, product detail, and seller-facing pages; verify pagination, filters, empty states, and API errors render correctly.
- Sign up a buyer and seller; confirm session cookie is HttpOnly/Secure in staging, session bootstrap works, and CSRF-protected writes reject missing/invalid CSRF tokens.
- Confirm verification mail is queued and delivered; verify the link once, then confirm reuse/expiry is rejected. Confirm password reset sends a generic response for both known and unknown addresses, resets the password once, and revokes previous sessions.
- Sign in/out and verify an old session cannot access protected endpoints after logout or reset.
- Confirm unapproved sellers cannot publish. Approve a synthetic seller as admin, publish a test product, and verify it appears publicly. Confirm a different seller cannot edit or publish another seller's product.
- Exercise validation failures and rate limits with low-volume, bounded requests; verify stable client-facing errors and `Retry-After` where applicable.
- Check browser console/network output for CORS, cookie, mixed-content, and JavaScript errors using the production UI origin.

Delete or deactivate staging test records after the run if they are not part of a reusable fixture.

### Email worker and background processing

- Confirm a queued message is sent and its successful outbox row is removed.
- In staging only, simulate a transient SMTP failure and verify retry/backoff, then restore mail delivery and verify recovery.
- Confirm expired/consumed tokens do not produce usable links; inspect failed rows and alerting behavior.
- Verify worker restart/reclaim behavior and remember delivery is at-least-once: one duplicate is possible if SMTP accepts mail but the worker exits before acknowledging the outbox row.

### Capacity and resilience

Before a load test, agree on expected peak requests/concurrency and service objectives. Run a stepped load test against staging with realistic product counts, query mix, and payloads. Measure p50/p95/p99 latency, error rate, CPU/memory, DB connection usage/pool waits, slow queries/locks, and outbox queue depth/age. Confirm the system returns to baseline after load stops. Do not choose caches, worker counts, or database pool size from guesses; tune using these measurements and database connection limits.

Test backup restoration in staging, not only backup creation. Verify restore time and application compatibility. Exercise API restart and worker restart; any database failover or network fault injection must remain isolated to staging.

## 5. Production deploy and smoke check

Use a maintenance/release window appropriate to the impact. Apply only reviewed, backward-compatible migrations as a release step. Prefer expand/deploy/backfill/contract across releases for schema changes. Keep the last known-good app artifact available; do not automatically run destructive downgrade migrations during rollback.

After deploy:

1. Run the read-only smoke command above, then check API process restarts, worker status, and migration revision.
2. From the public UI origin, check the home page, product list/detail, and a safe authenticated `/auth/me` flow using a designated production smoke account. Do not create real orders or modify customer/seller data for smoke tests.
3. Confirm one designated test email traverses the outbox/SMTP path if the release changes email behavior. Do not request resets for real users.
4. Watch request/error rates, p95/p99 latency, database connections/CPU/disk, slow queries, worker queue age/retries, and logs for at least the agreed observation window.
5. Record the result and release identifier. Continue monitoring after the observation window.

## 6. Rollback and stop criteria

Set numeric service objectives and alert thresholds before the first public release. Pause rollout or roll back the app when any of these occurs:

- readiness fails repeatedly, unexpected process restarts occur, or a critical user flow fails;
- elevated 5xx/error rates or latency exceed the agreed release thresholds;
- database connections, CPU, locks, disk, or queue age approach unsafe limits;
- authentication/authorization defects, data corruption, secret exposure, or unexpected data loss is detected.

For an app-only rollback, redeploy the previous immutable artifact if it remains compatible with the current schema. For database changes, follow the reviewed forward-fix/restore plan; preserve evidence and avoid improvised destructive downgrades. After rollback, repeat health and critical smoke checks and communicate impact to operators/support.

## 7. Ongoing test cadence

| When | Minimum checks |
|---|---|
| Every change / pull request | UI build, backend lint and API tests, migration review, contract review |
| Before each release | Clean and previous-schema migration checks, full staging smoke flow, security/config review, backup availability |
| After each release | Health/readiness, critical UI/API smoke flows, error/latency/DB/worker observation |
| Weekly | Review failed jobs, error logs, DB growth, slow queries, capacity trends, dependency/security updates |
| Monthly or after major DB/infra changes | Restore a backup in isolation; run representative capacity test and review SLOs |
| Before enabling a new domain (payments, uploads, chat, etc.) | Threat model, domain/API contract, authorization and abuse tests, integration tests, load/failure tests, operational runbook |

## 8. Release record template

```text
Release / commit:
Migration revision:
Environment and config revision:
CI result and test report:
Staging smoke result / operator / time:
Capacity and restore test reference:
Production deploy time:
Post-deploy health and metrics:
Known issues / rollback artifact:
Decision: proceed / pause / rollback
```

This guide describes a test process, not a claim that every listed test is already automated or that the application is fully production-ready. Update it as routes, background jobs, infrastructure, and release automation change.
