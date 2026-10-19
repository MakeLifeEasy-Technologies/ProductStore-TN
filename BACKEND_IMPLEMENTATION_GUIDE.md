# Product Store Python Backend Implementation Guide

**Status:** implementation guide for the local MVP; deployment and unimplemented product domains remain planned work
**Backend:** Python + FastAPI + PostgreSQL
**Audience:** backend engineers building the API for the static Product Store UI

This guide describes a backend that is straightforward to run locally and can grow by adding API instances and database capacity without rewriting the application. Start with a modular monolith. Keep the first release small, stateless, observable, and easy to migrate; split services only when measured load or independent ownership requires it.

The companion [API handoff](./ProductStore_Backend_API_Handoff.md) defines the proposed endpoint families, request and response examples, roles, business rules, and milestones. The current UI is not the backend contract by itself: its five calls are placeholders and several payload names need to be aligned before integration.

---

## 1. Target architecture

```text
Browser (static UI)
   | HTTPS, JSON, HttpOnly session cookie
   v
Reverse proxy / TLS / load balancer
   | one or more identical stateless FastAPI instances
   +---- PostgreSQL primary (authoritative durable state)
   +---- Object storage (product images/videos; add when upload work starts)
   +---- Redis (optional cache, rate limit, and job broker when justified)
   +---- Worker process (optional; media, email, and other slow jobs)
```

### Defaults

- One Python API repository and one PostgreSQL database. Organize by business domain, not by technical microservice.
- FastAPI, Pydantic v2, SQLAlchemy 2, Alembic, and psycopg 3. Use synchronous SQLAlchemy sessions and normal `def` endpoints first; this is a predictable, well-supported baseline. If the team chooses async SQLAlchemy/asyncpg, use it end to end and do not mix sync database calls into async handlers.
- PostgreSQL is the source of truth. In-process memory is only for request-local work; never keep sessions, carts, locks, or queues in API process memory.
- Store money as integer paise and timestamps as `timestamptz` in UTC. Use UUID primary keys for externally visible records.
- Keep the API stateless so multiple instances can serve any request. Store login sessions/revocation in PostgreSQL or Redis, not in one process.
- Keep media bytes out of PostgreSQL and the VM filesystem. Use an object storage provider and persist metadata and object keys in PostgreSQL. Local development can use a compatible local object store later; first milestone may use seeded remote demo media.
- Deploy a single application release as a modular monolith. Add Redis, background workers, read replicas, or multiple VMs when there is a concrete need and metrics to guide sizing.

### Scaling model

**Vertical:** increase API VM CPU/RAM for more request concurrency; increase PostgreSQL CPU/RAM/IOPS and storage for larger data and query load. Tune connection count and query/index plans before increasing hardware blindly.

**Horizontal:** run multiple identical API instances behind a reverse proxy/load balancer. They must share configuration, database, session store, and object storage; do not depend on sticky sessions. Move slow work to workers and a shared queue when request latency or reliability requires it. Add a PostgreSQL read replica only for measured read pressure and route only safe, lag-tolerant reads to it. Writes and read-after-write flows stay on the primary.

The database remains a shared capacity limit. Use connection pooling, short transactions, indexes that match actual queries, bounded pagination, and load measurements. Horizontal API instances do not make a single PostgreSQL primary horizontally writable.

---

## 2. Proposed repository structure

Keep one deployable API package, domain-oriented modules, and migrations in version control. Names can change, but preserve the boundaries: HTTP route code validates and serializes; services enforce use cases and transaction rules; repositories isolate query composition; models map persistence; schemas define public DTOs.

```text
backend/
├── pyproject.toml
├── uv.lock
├── README.md
├── .env.example                 # names and safe local defaults only
├── .gitignore
├── Dockerfile
├── compose.yaml                 # local PostgreSQL; optional services by profile
├── alembic.ini
├── migrations/
│   ├── env.py
│   └── versions/
├── src/
│   └── product_store/
│       ├── __init__.py
│       ├── main.py              # app factory, lifespan, router registration
│       ├── api/
│       │   ├── deps.py          # DB session, current principal, authorization
│       │   ├── errors.py        # exception-to-HTTP mapping
│       │   └── v1/router.py
│       ├── core/
│       │   ├── config.py        # typed settings from environment
│       │   ├── logging.py       # JSON logs and request IDs
│       │   ├── security.py     # password/session/CSRF helpers
│       │   └── observability.py
│       ├── db/
│       │   ├── base.py
│       │   ├── session.py
│       │   └── types.py
│       ├── domains/
│       │   ├── auth/{models,schemas,repository,service,router}.py
│       │   ├── users/{models,schemas,repository,service,router}.py
│       │   ├── districts/{models,schemas,repository,service,router}.py
│       │   ├── sellers/{models,schemas,repository,service,router}.py
│       │   ├── catalog/{models,schemas,repository,service,router}.py
│       │   ├── social/{models,schemas,repository,service,router}.py
│       │   ├── messaging/{models,schemas,repository,service,router}.py
│       │   ├── orders/{models,schemas,repository,service,router}.py
│       │   ├── payments/{models,schemas,repository,service,router}.py
│       │   ├── delivery/{models,schemas,repository,service,router}.py
│       │   ├── media/{schemas,service,router,storage}.py
│       │   └── admin/{schemas,service,router}.py
│       ├── jobs/                # worker entry points, only when introduced
│       └── integrations/        # email, SMS, payment, object storage adapters
├── tests/
│   ├── conftest.py
│   ├── unit/
│   ├── integration/
│   └── contract/
└── scripts/
    ├── seed_dev.py
    └── check_migrations.py
```

Do not create every domain directory empty on day one. Start with `auth`, `users`, `districts`, `sellers`, and `catalog`; add the other modules as their milestone begins. Keep imports one-way: routers call services; services use repositories and domain types; integrations are called through adapters. Avoid a generic repository framework that hides SQL and transaction behavior.

---

## 3. Local development setup

Use the same PostgreSQL major version locally and in deployment. A Compose-managed database makes onboarding repeatable; engineers may also use a local PostgreSQL service if it matches the supported version. Only PostgreSQL is required for the first milestone.

### Suggested `compose.yaml`

```yaml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_DB: product_store
      POSTGRES_USER: product_store
      POSTGRES_PASSWORD: product_store_local
    ports:
      - "127.0.0.1:5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U product_store -d product_store"]
      interval: 5s
      timeout: 3s
      retries: 10

volumes:
  postgres_data:
```

The named volume is local development persistence, not an application upload or production storage strategy. Never commit database contents or real customer data. For a throwaway database, remove the volume deliberately with `docker compose down -v`.

### Python tooling and commands

Use `uv` to pin Python dependencies and commit `uv.lock`. Support the Python version selected by the deployment image; Python 3.12 is a reasonable initial target. Pin the PostgreSQL driver and framework dependencies in `pyproject.toml`.

Initial dependency groups can look like this; select exact versions and lock them with `uv lock`:

```toml
[project]
name = "product-store-backend"
version = "0.1.0"
requires-python = ">=3.12,<3.13"
dependencies = [
  "fastapi",
  "uvicorn[standard]",
  "pydantic-settings",
  "sqlalchemy>=2,<3",
  "psycopg[binary]>=3,<4",
  "alembic",
]

[dependency-groups]
dev = ["pytest", "httpx", "ruff", "mypy"]

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[tool.hatch.build.targets.wheel]
packages = ["src/product_store"]
```

```sh
uv sync --all-groups
cp .env.example .env
docker compose up -d postgres
uv run alembic upgrade head
uv run python scripts/seed_dev.py
uv run uvicorn product_store.main:app --reload --host 127.0.0.1 --port 8000
```

Keep the seed command idempotent. It should create only fake local data: initial districts, categories, plan examples, and demo catalog records. Never use production credentials or production customer rows in local seeds.

Expose local OpenAPI at `http://127.0.0.1:8000/docs`. Set the frontend build variable `API_BASE_URL=http://127.0.0.1:8000/api/v1` when building the UI. Since the UI and API use different local origins, configure local CORS for the exact static UI origin and credentials if cookie auth is selected. Use a local HTTPS proxy or a documented secure-cookie development setting for testing cookie behavior; production cookies must always be secure.

### Environment configuration

Parse environment variables with typed settings (for example Pydantic Settings). `.env.example` contains variable names and non-secret local values; real `.env` files stay ignored by Git. Production secrets come from the VM's secret mechanism or deployment environment and must not be embedded in the UI build, image, source, or logs.

Minimum configuration groups:

- `APP_ENV`, `APP_DEBUG`, `LOG_LEVEL`, `PUBLIC_API_ORIGIN`
- `DATABASE_URL`, pool size/overflow/timeouts, statement timeout
- session signing or session-store configuration, cookie domain/samesite/secure, CSRF settings
- allowed frontend origins (explicit list)
- SMTP host, port, credentials, sender address, and public app URL for password reset and email verification; supervise the PostgreSQL email-outbox worker alongside the API
- stable, strong `ACCOUNT_TOKEN_SECRET` and `SESSION_SECRET` values from the deployment secret store; rotating the account-token secret invalidates outstanding account links
- SMS/payment provider credentials only when those integrations are implemented
- object storage bucket, region/endpoint, and credentials only when media uploads are implemented

Fail startup on missing required production settings. Keep a separate local/test configuration and never use a permissive CORS wildcard with credentials.

---

## 4. Database design and migration rules

PostgreSQL is authoritative. Define an initial schema from the domain requirements in the API handoff; no database implementation is included in the UI branch. Use Alembic migrations as the only schema change mechanism.

### Required engineering rules

- Add foreign keys, `NOT NULL`, `CHECK`, and unique constraints for invariants the database can enforce. Application checks improve error messages but do not replace concurrency-safe database constraints.
- Use `timestamptz` for instants, integer minor units (`price_paise`, `total_paise`) for INR, and explicit currency codes for extensibility.
- Use UUID IDs for public entity identifiers; add indexes on foreign keys and on the actual filters/sorts used by endpoints. Add unique normalized email/phone constraints.
- Model status fields as documented enums or checked text values; define allowed transitions in service functions instead of accepting arbitrary client status updates.
- Add `created_at` and `updated_at` consistently. Add actor, reason, and request/correlation IDs to sensitive audit events. Avoid storing redundant PII in logs or audit payloads.
- Use soft deletion only where operational/legal requirements call for it. Every soft-delete query must consistently exclude deleted rows; otherwise prefer explicit statuses and retention jobs.
- Keep migrations forward-only in normal deployment. Review generated SQL. For large tables, use expand/migrate/contract: add nullable column, deploy compatible code, backfill in batches, enforce constraints, then remove old fields in a later release.
- Seed reference rows with stable codes and an idempotent upsert. Do not assume district numeric IDs are stable across environments; use stable `code` values and return actual IDs from the API.

### Transaction boundaries

Each write use case owns one explicit database transaction. Do not commit in repositories. A service should validate access, execute reads/writes, flush when IDs are needed, then commit once. Roll back on any exception. Keep network calls (payment, email, object storage) outside open DB transactions; use an outbox or retryable job for effects that must follow a committed transaction.

Inventory reservation and order placement must lock or atomically update stock and be idempotent. Never implement “read quantity, then write quantity” without a transaction and concurrency control. Add a unique idempotency key scoped to the actor/operation, store a request hash and result reference, and return the prior result for an exact retry; reject a reused key with a different payload.

### Example SQLAlchemy session shape

```python
# db/session.py
from collections.abc import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from product_store.core.config import settings

engine = create_engine(settings.database_url, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)

def get_db() -> Generator[Session, None, None]:
    with SessionLocal() as session:
        yield session
```

Configure pool sizes from the total connection budget across all API/worker instances, not per process in isolation. Use `pool_pre_ping`; use PgBouncer in transaction-pooling mode only after verifying driver and transaction behavior. Do not set `pool_size=100` on every instance by default.

---

## 5. API implementation conventions

- Prefix all public routes with `/api/v1`. Set the frontend `API_BASE_URL` to include that prefix; route modules should not inconsistently repeat it.
- Keep Pydantic request/response schemas separate from SQLAlchemy models. Never return ORM objects directly as public responses.
- Validate user input at the edge, then enforce ownership, role, seller membership, lifecycle state, and business rules in services on every request.
- Return bounded cursor pagination for growing lists. Avoid unbounded `SELECT *`; select only needed columns and eager-load intentionally to prevent N+1 queries.
- Normalize the API to `snake_case`, UTC ISO timestamps, paise integers, and one error envelope with request ID. Keep field mapping in frontend adapter code rather than leaking UI-specific casing into storage.
- Give every request a generated or validated correlation ID and include it in structured logs and error responses. Do not log passwords, cookies, bearer tokens, OTPs, payment data, or full private messages.
- Provide `/health/live` (process is alive) and `/health/ready` (required dependencies are reachable/migrations compatible). Health endpoints must not disclose secrets or internal topology.
- Keep OpenAPI current and versioned. Document auth requirements and role access on each operation. Use contract examples from the companion handoff.
- Use explicit domain errors (`EmailAlreadyRegistered`, `InsufficientStock`, `SellerNotActive`) and map them centrally to stable API error codes/statuses.

### Example route/service boundary

```python
# domains/catalog/router.py
@router.post("/seller/products", response_model=ProductResponse, status_code=201)
def create_product(
    payload: ProductCreate,
    principal: Principal = Depends(require_role("seller")),
    db: Session = Depends(get_db),
) -> ProductResponse:
    return catalog_service.create_product(db, principal, payload)

# domains/catalog/service.py
def create_product(db: Session, principal: Principal, payload: ProductCreate):
    seller = seller_repository.require_manage_catalog_access(db, principal, payload.seller_id)
    product = product_repository.create(db, seller=seller, payload=payload)
    db.commit()
    db.refresh(product)
    return ProductResponse.model_validate(product)
```

The snippet is illustrative: use the final route and DTO contract agreed with the UI. Do not let a client-provided `seller_id`, role, status, price total, commission, or stock value bypass authorization and business rules.

---

## 6. Authentication, authorization, and privacy

Use Argon2id or another maintained password hashing library with safe defaults. Passwords are sent over HTTPS and hashed only by the backend; the UI must not hash or persist them. Apply rate limits to login, signup, reset, and OTP flows. Use generic reset/login error messages where account enumeration is a concern.

Prefer opaque server-side sessions in an `auth_sessions` table or shared Redis store for this browser UI. Set `HttpOnly`, `Secure`, and appropriate `SameSite` cookies; rotate session IDs after login/privilege changes; revoke on logout/password reset. Add CSRF defenses to cookie-authenticated writes. If bearer tokens are chosen, define short access expiry, refresh rotation/revocation, and safe browser storage before frontend implementation; do not put long-lived secrets in local storage.

Global role and seller-team membership are different authorization dimensions. Centralize checks in dependencies/services, and scope every seller query to an authorized membership. Hiding a UI button is never authorization. Admin grants must be manual/operational and audited.

Keep personal addresses, verification documents, contact details, messages, and order data private by default. Define retention/deletion/export requirements before collecting production data. Restrict document/media access with short-lived signed URLs and private buckets where appropriate.

---

## 7. Static UI to API connection

The static UI build helper injects `window.MLE_CONFIG.API_BASE_URL` into `runtime-config.js`. Set this at build time to the API origin plus `/api/v1`, for example `https://api.example.in/api/v1`; it is public configuration, never a secret. A build with the variable unset uses sample catalog data and makes no authenticated backend connection.

Current `app.js` sends:

| UI action | Current request | Integration note |
| --- | --- | --- |
| Sign up | `POST /auth/signup` with `name`, `email`, `password`, `role`, optional `storeName`, `location` | Map UI fields to canonical API DTO (`display_name`, `account_type`, seller application). Do not accept admin/status fields. |
| Sign in | `POST /auth/login` with `email`, `password` | UI expects `response.user` or a user-shaped response. Return the agreed minimal summary and session cookie. |
| Add seller product | `POST /products` with UI product fields including `price` in rupees and media URL | Replace with canonical `/seller/products`; convert price to paise in an adapter or change UI DTO before launch. Never trust client seller identity/price/status. |
| Send message | `POST /messages` with `{sellerId, text}` | Replace with conversation/message endpoints and verify both participants. |
| Edit profile | `PATCH /profile` | Replace with `/users/me` and `/seller/me` according to the data being changed. |

These calls are placeholders and currently coexist with in-memory UI state. Before production integration, update frontend and backend together to the canonical routes in the API handoff. Add `/auth/me` bootstrap on page load so cookie sessions restore correctly, and make mutation UI wait for API success before presenting durable success. Do not make server-owned plans, products, districts, feeds, cart, or profile state appear persistent based only on browser memory.

For local cross-origin development, allow only the exact frontend origin (including port), enable credentials when using cookies, and return `Vary: Origin`. For production, deploy UI and API over HTTPS and explicitly configure the UI origin. Use a same-site subdomain arrangement where practical, while still applying CSRF controls.

---

## 8. Background work, files, caching, and growth

Do not add Redis or a task queue before there is work that should leave the request path. When introduced, use a maintained queue (for example Celery/RQ/ARQ selected by team preference), make jobs idempotent, persist retry state, cap retries, and send exhausted jobs to a reviewable dead-letter path. Store durable “must happen after commit” events in a PostgreSQL outbox written in the same transaction; a worker publishes/processes them later.

For media, API creates a short-lived upload authorization for a specific owner, size, MIME type, and object key. Browser uploads directly to object storage; API finalizes and records metadata; background jobs scan/transform media and transition its status. Never accept arbitrary public URL strings as proof of ownership. The UI's current URL field is a prototype and should be replaced by this flow.

Add caching only to safe public, read-heavy data (districts, categories, active plans, public catalog) with explicit invalidation/short TTL. Keep private user/cart/order responses out of shared caches. Redis can later support shared cache/rate limits/session storage, but PostgreSQL remains the source of truth.

Use object storage and a CDN for public catalog media. Do not put user uploads on a VM's local disk; local disk is not shared across horizontal instances and is lost on replacement. Database backups, object versioning/retention, and restore drills are part of operations, not optional scaling details.

---

## 9. Deployment to a cloud VM

### Target environment: Google Compute Engine and `productstoretn-dev01.makelifeeasy.co.in`

Treat this as a Google Compute Engine VM deployment unless the team chooses a different Google Cloud product. Reserve a **static external IPv4 address**, assign it to the VM, then create an `A` record for `productstoretn-dev01.makelifeeasy.co.in` at the DNS provider that manages `makelifeeasy.co.in`. The static address keeps DNS stable if the VM is stopped or recreated. Google documents reserving and assigning static external addresses in its [Compute Engine guide](https://docs.cloud.google.com/compute/docs/ip-addresses/configure-static-external-ip-address?hl=en).

For this dev/staging hostname, the simplest topology is one HTTPS origin serving both the UI and API:

```text
https://productstoretn-dev01.makelifeeasy.co.in/          -> static UI files
https://productstoretn-dev01.makelifeeasy.co.in/api/v1/*  -> reverse proxy to FastAPI
FastAPI                                                   -> PostgreSQL on private interface
```

This same-origin setup avoids browser CORS configuration in the deployed UI and lets the UI build use `API_BASE_URL=https://productstoretn-dev01.makelifeeasy.co.in/api/v1`. Keep PostgreSQL bound to loopback/private networking; never add a public firewall rule for port `5432`. Allow public inbound `80` only for redirect/ACME validation as required by the chosen proxy and `443` for HTTPS. Restrict SSH to the operators' access path, and do not expose Uvicorn's application port publicly.

A single VM with local PostgreSQL is a reasonable low-cost **dev01** starting point, but it is one failure domain and one CPU/memory/disk budget. Set up automated off-VM backups and verify restore. Before this becomes a production service or needs multiple API VMs, move PostgreSQL to a private managed service such as [Cloud SQL for PostgreSQL](https://docs.cloud.google.com/sql/docs/postgres/introduction), then run stateless API instances behind a load balancer. Cloud SQL is Google's managed PostgreSQL option and supports backup, high availability, and read-replica configurations; select the required edition and availability only after budget and recovery objectives are agreed.

Keep the static UI deployable independently: the same files can later move to a CDN/static hosting service while `/api/v1` routes to the API. Avoid changing the public API URL contract when that happens; only the frontend origin and allowed origins should change.

### Initial solid setup

1. Build a reproducible, non-root Python container from the lockfile; use a multi-stage image and pin a supported base image.
2. Run migrations once as a release step with a dedicated deployment command, not simultaneously from every API worker at startup.
3. Run Uvicorn with a production process manager/configuration behind Nginx or the VM provider's load balancer. Terminate TLS at the proxy/load balancer; redirect HTTP to HTTPS and forward the correct scheme/client headers.
4. Run the API as a systemd-managed container/service with restart policy, graceful shutdown, bounded worker count, and logs to stdout/stderr.
5. Keep PostgreSQL off the public internet. Restrict inbound DB access to the API network/security group; use TLS for remote DB connections.
6. Inject secrets at deploy time. Use a least-privilege runtime database user; use a separate migration role if operationally feasible.
7. Add liveness/readiness probes, structured logs, CPU/memory/disk and database monitoring, alerting, and a documented rollback procedure.
8. Back up PostgreSQL with point-in-time recovery if available, encrypt backups at rest, and run restore drills. Back up object storage metadata/content according to retention policy.

### Horizontal deployment

When one VM no longer meets measured availability or capacity needs, run the same image on multiple VMs behind a load balancer. Deploy immutable image tags, externalize sessions and assets, and use rolling/blue-green deployment with readiness checks. Ensure database connection capacity can accommodate `instance_count × worker_count × pool_limit` plus workers, admin tools, and migration connections. Set graceful termination so in-flight requests finish.

Do not use one VM's local files as shared state, do not rely on sticky sessions, and do not use an unbounded number of Uvicorn workers. A simple starting point is one container per VM with a small measured worker count; benchmark representative queries and payloads before tuning. Keep PostgreSQL on a separate managed service or dedicated private host when production reliability matters; co-locating API and database on one small VM creates a shared failure and resource bottleneck.

### Release and rollback

- Make each image traceable to a Git commit and dependency lockfile.
- Run migration compatibility checks and API contract checks before rollout.
- Apply backward-compatible expand migrations first; deploy code; backfill; contract/remove old schema in a later release.
- Keep the previous image available. Roll application code back without attempting to reverse destructive migrations automatically.
- Smoke-check readiness, login/session, public products, and one authorized seller operation after deploy. Monitor errors and latency before shifting all traffic.

---

## 10. Quality, observability, and operational acceptance

The backend repository should add automated checks as part of implementation:

- Unit tests for business rules and state transitions.
- Integration tests against a real disposable PostgreSQL instance for constraints, transactions, migrations, and race-sensitive inventory behavior.
- API tests for auth, role/membership access, error envelopes, pagination, and CORS/cookie behavior.
- Contract checks against example payloads in the API handoff and the actual UI adapter.
- Migration checks from an empty database and from the previous release schema.
- Load tests for catalog search/listing, auth, and order creation before meaningful traffic or scaling decisions.

Track request rate, p50/p95/p99 latency, error rate, DB pool saturation, slow queries, lock waits, queue depth/retries, and VM CPU/memory/disk. Alert on user-impacting symptoms and backup failures. Logs should be structured and searchable, correlated by request ID, and redacted. Keep metrics labels bounded; never use user IDs or arbitrary URLs as metric labels.

Minimum release acceptance:

- A new engineer can start PostgreSQL, migrate, seed fake data, run the API, and connect the UI by following the README.
- An empty database upgrades to head; the prior release database upgrades without data loss.
- OpenAPI and route DTOs match the frontend's agreed contract.
- No request depends on process-local durable state or VM-local uploaded files.
- Authorization is enforced on backend services and tested for cross-user/cross-seller access.
- Health checks, request IDs, structured logs, backup/restore procedure, and rollback steps are documented.
- The first release does not expose checkout/payment flows as operational until inventory locking, idempotency, payment verification, and delivery rules are implemented.

---

## 11. Next steps, in order

### Step 1 — confirm contract decisions

Backend and frontend owners agree on `/api/v1`, exact dev and production origins, cookie session and CSRF behavior, signup roles/status flow, field naming, and canonical DTOs. Decide the first milestone scope; recommended scope is auth/session, district catalogue, public sellers/products, seller application/profile, and seller product CRUD. Defer payment, live chat, rider dispatch, and complex social features until their rules are signed off.

### Step 2 — create the Python service skeleton

Create the repository using the structure above, add `uv`/lockfile, settings, FastAPI app factory, versioned router, request ID/error handling, health/readiness endpoints, Compose PostgreSQL, and a documented local run command. Confirm local UI-to-API CORS/cookie behavior with a small `/auth/me` or health request.

### Step 3 — define and migrate the first schema

Agree entities, constraints, status transitions, indexes, and deletion/privacy behavior for users, auth sessions, districts, seller applications/memberships, categories, products, variants, and media metadata. Write Alembic migration 001 and idempotent fake seed data. Validate both empty-database migration and repeatable seeding.

### Step 4 — implement the foundation endpoints

Implement signup/login/logout/me and district/catalog read APIs. Add password hashing, session rotation/revocation, role and seller membership enforcement, consistent errors, cursor pagination, and OpenAPI examples. Add integration coverage against PostgreSQL.

### Step 5 — connect the UI incrementally

Set the UI build-time `API_BASE_URL`; align the current placeholder payloads with canonical DTOs; add `/auth/me` bootstrapping; connect districts and public catalog first; then seller profile and product operations. Verify failure/loading/empty states and never show durable success until the API confirms it.

### Step 6 — deploy one private, observable VM service

Build the container, set up TLS proxy, private PostgreSQL reachability, environment secrets, migrations as a release step, health checks, logs/metrics, backups, and a rollback. Smoke test from the deployed static UI origin.

### Step 7 — measure before scaling

Collect baseline latency, error rate, DB connection use, slow queries, and resource utilization. Improve indexes/queries and pool configuration first. Add API instances behind a load balancer when CPU/availability demands it; add shared session/cache/queue components only for defined needs. Re-test and document capacity after each change.

### Step 8 — add transactional and asynchronous features

Implement follows/saved/messages and seller operations according to agreed scope. Before checkout, implement stock reservation, order snapshots, idempotency, payment provider verification/webhooks, refunds, delivery transitions, audit records, and recovery jobs. Add object storage media upload and processing before accepting seller uploads.

---

## 12. Decisions to record before production

Record these in an architecture decision log (short dated records in `docs/decisions/` are sufficient):

1. FastAPI sync SQLAlchemy/psycopg or fully async stack.
2. Session store and cookie domain/SameSite/CSRF strategy for the chosen frontend/API domains.
3. Production PostgreSQL hosting, version, connection pooler, backup/PITR, RPO/RTO, and restore owner.
4. Object storage provider, private/public media policy, upload limits, moderation/scanning, and retention.
5. Email/SMS and payment providers, webhook authentication/idempotency, and refund reconciliation.
6. Initial release feature scope and seller/rider approval rules.
7. Expected launch traffic and service objectives that will drive VM/database sizing.

Do not block local skeleton work on decisions that are not needed by the first API milestone. Do block production checkout, identity verification, and real uploads until their associated providers, security, and operational rules are agreed.
