from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = "local"
    database_url: str = (
        "postgresql+psycopg://product_store:product_store_local@127.0.0.1:5432/product_store"
    )
    cors_origins: str = ""
    allowed_hosts: str = "localhost,127.0.0.1,testserver"
    session_secret: str = "local-only-change-before-deploy-please-000000"
    account_token_secret: str = "local-account-token-secret-change-before-deploy"
    session_cookie_name: str = "mle_session"
    session_cookie_secure: bool | None = None
    session_cookie_samesite: str = "lax"
    session_cookie_domain: str | None = None
    session_ttl_hours: int = 720
    public_app_url: str = "http://localhost:5500"
    google_client_id: str | None = None
    email_backend: str = "console"
    smtp_host: str | None = None
    smtp_port: int = 587
    smtp_username: str | None = None
    smtp_password: str | None = None
    smtp_from_email: str | None = None
    db_pool_size: int = 5
    db_max_overflow: int = 5
    db_pool_timeout_seconds: int = 30

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def allowed_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def host_allowlist(self) -> list[str]:
        return [host.strip() for host in self.allowed_hosts.split(",") if host.strip()]

    @property
    def cookie_secure(self) -> bool:
        if self.session_cookie_secure is not None:
            return self.session_cookie_secure
        return self.app_env.lower() not in {"local", "development", "test"}

    def validate_runtime(self) -> None:
        if self.session_cookie_samesite.lower() not in {"lax", "strict", "none"}:
            raise ValueError("SESSION_COOKIE_SAMESITE must be Lax, Strict, or None")
        if self.session_cookie_samesite.lower() == "none" and not self.cookie_secure:
            raise ValueError("SameSite=None cookies require SESSION_COOKIE_SECURE=true")
        if self.app_env.lower() in {"production", "prod"}:
            if len(self.session_secret) < 32 or self.session_secret.startswith("local-only-"):
                raise ValueError("Set a strong SESSION_SECRET before production startup")
            if len(self.account_token_secret) < 32 or self.account_token_secret.startswith(
                "local-"
            ):
                raise ValueError("Set a strong ACCOUNT_TOKEN_SECRET before production startup")
            if not self.cookie_secure:
                raise ValueError("Production session cookies must be Secure")
        if self.session_ttl_hours < 1 or self.session_ttl_hours > 24 * 30:
            raise ValueError("SESSION_TTL_HOURS must be between 1 and 720")
        if self.db_pool_size < 1 or self.db_max_overflow < 0 or self.db_pool_timeout_seconds < 1:
            raise ValueError(
                "Database pool settings must be positive and overflow cannot be negative"
            )
        if not self.database_url.startswith(("postgresql+psycopg://", "postgresql://")):
            raise ValueError("DATABASE_URL must use PostgreSQL")
        if self.app_env.lower() in {"production", "prod"}:
            if not self.allowed_origins or any(
                not origin.startswith("https://") for origin in self.allowed_origins
            ):
                raise ValueError("Production CORS origins must be explicitly configured with HTTPS")
            if not self.host_allowlist or "*" in self.host_allowlist:
                raise ValueError("Production ALLOWED_HOSTS must list exact hostnames")
            if self.email_backend.lower() != "smtp":
                raise ValueError("Production EMAIL_BACKEND must be smtp")
            if not all((self.smtp_host, self.smtp_from_email)):
                raise ValueError("Configure SMTP_HOST and SMTP_FROM_EMAIL for production")
            if not self.public_app_url.startswith("https://"):
                raise ValueError("PUBLIC_APP_URL must use HTTPS in production")


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
