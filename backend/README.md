# Product Store API

FastAPI + PostgreSQL modular monolith for the Product Store. The local MVP includes cookie sessions, Argon2id password hashing, buyer/seller/rider signup, Google sign-in, email verification, password recovery, shared auth rate limits, seller application review, district/category seed data, public catalog reads, and seller product creation. Payments, checkout, media uploads, social persistence, messaging, and rider workflows are not implemented yet. See the [implementation guide](../docs/development/BACKEND_IMPLEMENTATION_GUIDE.md), [API handoff](../docs/api/ProductStore_Backend_API_Handoff.md), [production testing guide](../docs/testing/PRODUCTION_TESTING_GUIDE.md), and [launch/marketing/reliability guide](../docs/product/PRODUCT_LAUNCH_MARKETING_RELIABILITY_GUIDE.md).

## Local development

Requires Python 3.12 or 3.13 and `uv`. Use Docker Compose for PostgreSQL, or configure `.env` to point at a local PostgreSQL 16 service.

```sh
uv sync --locked --all-groups
cp .env.example .env
docker compose up -d postgres
uv run alembic upgrade head
uv run python scripts/seed_dev.py
uv run uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Run the local API checks with `uv run --locked python -m pytest -q`; use `uv run --locked ruff check app migrations scripts tests` for linting. Keep `uv.lock` committed and use `--locked` so installs do not silently change dependency resolution.

OpenAPI is at `http://127.0.0.1:8000/docs`. Liveness is `/health/live`; readiness is `/health/ready` and checks PostgreSQL connectivity plus applied migrations. Local seed data includes all 38 districts, the UI's categories, and one fake public seller/product; it creates no account or password.

For a bounded, read-only deployment check, run `uv run --no-sync python scripts/smoke_check.py --api-base-url https://your-host/api/v1` from this directory. It checks liveness, readiness, reference data, and the public product-list response; see the [production testing guide](../docs/testing/PRODUCTION_TESTING_GUIDE.md) for authenticated/UI/worker checks.

Create a local administrator interactively with `uv run python scripts/create_admin.py`; admin roles cannot be assigned through public signup. Sign up a seller through the API, review it with that admin account, then publish products from the seller account.

Public signup is limited to 5 requests per client IP per minute, login to 10 per minute, password reset requests to 3 per 10 minutes, and reset confirmation/email verification to 10 per 10 minutes. Fixed-window counters live in PostgreSQL so local API workers share them; run `uv run python scripts/cleanup_sessions.py` periodically to remove expired buckets and session rows. Keep edge or load-balancer rate limits in front of the API as well, since database-backed limits are an application safeguard rather than a DDoS control. When deployed behind a proxy, set Uvicorn's `FORWARDED_ALLOW_IPS` to the exact trusted proxy addresses/networks; do not trust forwarded client headers from arbitrary sources.

Account email delivery uses a PostgreSQL outbox. Signup, reset, and resend requests commit their email job with the account-token record; a separate worker claims jobs with `SKIP LOCKED`, sends them, and retries transient errors with capped backoff (up to 10 attempts). Start it locally in a second terminal with `uv run --no-sync python -m app.workers.email_worker`. For a single batch, add `--once`. After installing the project package, the equivalent command is `product-store-email-worker`. With `EMAIL_BACKEND=console`, message links are logged by the worker. Failed jobs remain inspectable in `email_outbox` with a short error type.

Outbox rows reference account-token IDs; they do not store raw links. The token value is derived using `ACCOUNT_TOKEN_SECRET`, while only its hash is stored in `account_tokens`. Keep the secret stable: rotating it invalidates outstanding reset and verification links. Password reset links expire after 30 minutes and verification links after 24 hours. Delivery is at-least-once: if a worker exits after the mail server accepts a message but before it deletes the outbox row, a retry may send a duplicate.

For production, run the API and at least one worker as separate supervised processes. Configure `EMAIL_BACKEND=smtp`, `SMTP_HOST`, `SMTP_FROM_EMAIL`, SMTP credentials through the deployment secret store, a strong `ACCOUNT_TOKEN_SECRET` and `SESSION_SECRET`, and an HTTPS `PUBLIC_APP_URL`.

Google sign-in uses Google Identity Services in the browser and verifies the ID token against `GOOGLE_CLIENT_ID` in the API before creating a normal database-backed session. Set the same OAuth web client ID in the backend environment and the frontend build environment. Register each production frontend origin in Google Cloud's OAuth client configuration. The client ID is public; never put a client secret in the static frontend. Existing password accounts must first verify their email before Google sign-in can link to that account.

When building the UI locally, set `API_BASE_URL=http://127.0.0.1:8000/api/v1` and optionally `GOOGLE_CLIENT_ID` to a configured OAuth web client ID. The Pages build defaults to production-safe mode; set `APP_MODE=preview` only when you explicitly want demo listings and simulated interactions. Configure `CORS_ORIGINS` for the exact origin serving the UI. For production, set `APP_ENV=production`, a generated `SESSION_SECRET`, secure cookie settings, HTTPS origins/hosts, and use real secret management. For cookie-based authentication, use related custom domains for the frontend and API (for example `mvp.makelifeeasy.co.in` and `api.makelifeeasy.co.in`); separate `pages.dev` and `workers.dev` sites can be treated as third-party contexts by browsers. The values in `.env.example` are development-only. Never use the Compose database password outside local development.
