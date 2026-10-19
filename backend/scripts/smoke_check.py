"""Run bounded, read-only health and public API checks against one deployment."""

from __future__ import annotations

import argparse
import json
import os
import sys
from collections.abc import Callable
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

TIMEOUT_SECONDS = 8


class SmokeCheckError(Exception):
    """A target endpoint returned an unexpected result."""


def request_json(url: str) -> object:
    request = Request(
        url, headers={"Accept": "application/json", "User-Agent": "ProductStore-SmokeCheck/1"}
    )
    try:
        with urlopen(request, timeout=TIMEOUT_SECONDS) as response:
            if response.status != 200:
                raise SmokeCheckError(f"HTTP {response.status}")
            return json.loads(response.read(2_000_001))
    except HTTPError as exc:
        raise SmokeCheckError(f"HTTP {exc.code}") from exc
    except URLError as exc:
        raise SmokeCheckError(f"connection failed ({type(exc.reason).__name__})") from exc
    except TimeoutError as exc:
        raise SmokeCheckError("request timed out") from exc
    except (json.JSONDecodeError, UnicodeDecodeError) as exc:
        raise SmokeCheckError("response was not valid JSON") from exc


def get_health_root(api_base_url: str) -> str:
    parsed = urlsplit(api_base_url)
    path = parsed.path.rstrip("/").removesuffix("/api/v1")
    return f"{parsed.scheme}://{parsed.netloc}{path}"


def check_object(url: str, expected: dict[str, object]) -> None:
    result = request_json(url)
    if not isinstance(result, dict):
        raise SmokeCheckError("expected a JSON object")
    for key, value in expected.items():
        if result.get(key) != value:
            raise SmokeCheckError(f"unexpected {key!r} value")


def check_list(url: str, required_fields: tuple[str, ...]) -> None:
    result = request_json(url)
    if not isinstance(result, list):
        raise SmokeCheckError("expected a JSON list")
    if not result:
        raise SmokeCheckError("expected at least one reference-data item")
    if not isinstance(result[0], dict) or any(field not in result[0] for field in required_fields):
        raise SmokeCheckError("first item does not match the expected response shape")


def check_products(url: str) -> None:
    result = request_json(url)
    if not isinstance(result, dict) or not isinstance(result.get("items"), list):
        raise SmokeCheckError("expected a paginated product object with an items list")
    if result.get("next_cursor") is not None and not isinstance(result["next_cursor"], str):
        raise SmokeCheckError("next_cursor must be a string or null")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Check health and public read endpoints without changing application data."
    )
    parser.add_argument(
        "--api-base-url",
        default=os.environ.get("SMOKE_API_BASE_URL"),
        help="API base URL, such as https://store.example/api/v1 (or set SMOKE_API_BASE_URL)",
    )
    parser.add_argument(
        "--allow-http",
        action="store_true",
        help="Allow plain HTTP for local development only",
    )
    args = parser.parse_args()
    if not args.api_base_url:
        parser.error("provide --api-base-url or set SMOKE_API_BASE_URL")

    parsed = urlsplit(args.api_base_url)
    if parsed.scheme not in ({"https", "http"} if args.allow_http else {"https"}):
        parser.error("API base URL must use HTTPS (use --allow-http only for local development)")
    if not parsed.hostname or parsed.username or parsed.password or parsed.query or parsed.fragment:
        parser.error(
            "API base URL must include a hostname and must not include credentials, query, or fragment data"
        )

    base = args.api_base_url.rstrip("/")
    health_root = get_health_root(base)
    checks: tuple[tuple[str, str, Callable[[], None]], ...] = (
        (
            "health live",
            f"{health_root}/health/live",
            lambda: check_object(f"{health_root}/health/live", {"status": "ok"}),
        ),
        (
            "health ready",
            f"{health_root}/health/ready",
            lambda: check_object(
                f"{health_root}/health/ready", {"status": "ready", "database": "ok"}
            ),
        ),
        (
            "districts",
            f"{base}/districts",
            lambda: check_list(f"{base}/districts", ("id", "code", "name_en")),
        ),
        (
            "categories",
            f"{base}/categories",
            lambda: check_list(f"{base}/categories", ("id", "code", "name")),
        ),
        (
            "products",
            f"{base}/products?limit=1",
            lambda: check_products(f"{base}/products?limit=1"),
        ),
    )
    failed = 0
    for label, _, check in checks:
        try:
            check()
        except SmokeCheckError as exc:
            failed += 1
            print(f"FAIL {label}: {exc}")
        else:
            print(f"PASS {label}")

    print(f"Smoke checks: {len(checks) - failed}/{len(checks)} passed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
