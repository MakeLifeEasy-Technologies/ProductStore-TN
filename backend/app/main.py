import logging
import re
from contextlib import asynccontextmanager
from uuid import uuid4

from alembic.config import Config
from alembic.script import ScriptDirectory
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from starlette.middleware.trustedhost import TrustedHostMiddleware

from app.api.errors import register_error_handlers
from app.api.v1.router import router as v1_router
from app.core.config import settings
from app.db.session import engine

logger = logging.getLogger(__name__)
_REQUEST_ID = re.compile(r"^[A-Za-z0-9._-]{1,100}$")


@asynccontextmanager
async def lifespan(_: FastAPI):
    settings.validate_runtime()
    yield


is_local = settings.app_env.lower() in {"local", "development", "test"}
app = FastAPI(
    title="Product Store API",
    version="0.1.0",
    docs_url="/docs" if is_local else None,
    redoc_url=None,
    openapi_url="/openapi.json" if is_local else None,
    lifespan=lifespan,
)
register_error_handlers(app)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=settings.host_allowlist)

if settings.allowed_origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "X-Request-ID", "X-CSRF-Token"],
    )

app.include_router(v1_router, prefix="/api/v1")


@app.middleware("http")
async def add_request_context(request: Request, call_next):
    requested_id = request.headers.get("X-Request-ID", "")
    request_id = requested_id if _REQUEST_ID.fullmatch(requested_id) else str(uuid4())
    request.state.request_id = request_id
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["X-Frame-Options"] = "DENY"
    if request.url.path.startswith("/api/v1/auth/"):
        response.headers["Cache-Control"] = "no-store"
    if settings.cookie_secure:
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response


@app.get("/health/live", tags=["health"])
def liveness() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/health/ready", tags=["health"])
def readiness() -> dict[str, str]:
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
            versions = set(
                connection.scalars(text("SELECT version_num FROM alembic_version")).all()
            )
        script = ScriptDirectory.from_config(Config("alembic.ini"))
        if versions != set(script.get_heads()):
            raise HTTPException(status_code=503, detail="Database migrations are not current.")
    except SQLAlchemyError as exc:
        logger.warning("Database readiness check failed: %s", type(exc).__name__)
        raise HTTPException(status_code=503, detail="Database is not ready") from exc
    return {"status": "ready", "database": "ok"}
