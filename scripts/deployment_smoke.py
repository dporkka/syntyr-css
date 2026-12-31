"""Read-only HTTP qualification of a reviewed static website export.

Checks exact HTML/CSS/image bytes, MIME types and missing-route behavior.
Use a dedicated preview origin. No credentials or publishing are supported.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlsplit
from urllib.request import HTTPRedirectHandler, ProxyHandler, build_opener, Request
from uuid import uuid4

from static_deploy import DeploymentError, StaticSite, validate_site_url


class SmokeError(ValueError):
    pass


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


MIME = {".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml",
        ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
        ".webp": "image/webp", ".gif": "image/gif", ".ico": "image/x-icon"}
MAX_BODY = 32 * 1024 * 1024


def origin_url(value: str) -> str:
    try:
        parsed = urlsplit(value)
        if (parsed.scheme == "http" and parsed.hostname in ("127.0.0.1", "::1")
                and parsed.username is None and parsed.password is None
                and parsed.path in ("", "/") and not parsed.query and not parsed.fragment
                and parsed.port is not None and not any(c.isspace() for c in value)
                and "?" not in value and "#" not in value
                and not any(ord(c) < 32 or ord(c) == 127 for c in value)):
            return value.rstrip("/")
        return validate_site_url(value)
    except (ValueError, DeploymentError) as exc:
        raise SmokeError("Use a bare HTTPS origin or explicit loopback HTTP port") from exc


def check_site(directory: Path, origin: str) -> dict:
    base = origin_url(origin)
    try:
        site = StaticSite.load(directory)
    except (DeploymentError, OSError) as exc:
        raise SmokeError(str(exc)) from exc
    targets = []
    error_document = None
    for name, data in site.files:
        suffix = Path(name).suffix.lower()
        if suffix not in MIME:
            continue
        if len(data) > MAX_BODY:
            raise SmokeError(f"Asset exceeds smoke-test size limit: {name}")
        if name == "404.html":
            error_document = data
            continue
        path = "/" + quote(name, safe="/")
        if name == "index.html" or name.endswith("/index.html"):
            path = path.removesuffix("index.html")
        targets.append((path, data, MIME[suffix]))
    # No redirect or proxy traversal for explicit qualification requests.
    opener = build_opener(ProxyHandler({}), NoRedirect())
    checked = []
    for path, expected, mime in targets:
        try:
            with opener.open(Request(base + path, headers={"Accept-Encoding": "identity"}), timeout=10) as response:
                if response.status != 200:
                    raise SmokeError(f"{path}: expected HTTP 200, got {response.status}")
                if response.headers.get_content_type() != mime:
                    raise SmokeError(f"{path}: expected {mime}, got {response.headers.get_content_type()}")
                if response.read(len(expected) + 1) != expected:
                    raise SmokeError(f"{path}: deployed bytes differ from reviewed export")
        except (HTTPError, URLError, OSError) as exc:
            if isinstance(exc, HTTPError):
                exc.close()
            raise SmokeError(f"{path}: request failed: {exc}") from exc
        checked.append(path)
    missing = "/syntyr-smoke-missing-" + uuid4().hex
    try:
        with opener.open(base + missing, timeout=10) as response:
            raise SmokeError(f"Missing route: expected HTTP 404, got {response.status}")
    except HTTPError as exc:
        try:
            if exc.code != 404:
                raise SmokeError(f"Missing route: expected HTTP 404, got {exc.code}") from exc
            if error_document is not None:
                if exc.headers.get_content_type() != "text/html" or exc.read(len(error_document) + 1) != error_document:
                    raise SmokeError("Missing route: deployed 404.html differs from reviewed error document")
        finally:
            exc.close()
    except (URLError, OSError) as exc:
        raise SmokeError(f"Missing route request failed: {exc}") from exc
    return {"status": "passed", "origin": base, "checked": len(checked) + 1,
            "paths": checked + ["<missing-route>"]}


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="Reviewed extracted public directory")
    parser.add_argument("--origin", required=True, help="Preview HTTPS origin or loopback HTTP port")
    args = parser.parse_args(argv)
    try:
        print(json.dumps(check_site(args.directory, args.origin), indent=2))
        return 0
    except SmokeError as exc:
        print(f"FAIL: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
