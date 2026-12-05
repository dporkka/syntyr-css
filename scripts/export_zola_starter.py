#!/usr/bin/env python3
"""Export standalone Zola content, a local CSS snapshot and reproducible hashes."""
import argparse
import hashlib
import json
import re
import tomllib
from urllib.parse import unquote, urlsplit
from pathlib import Path
import shutil
import tempfile

if __package__:
    from .export_site_starter import publish_new_directory
else:
    from export_site_starter import publish_new_directory

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "examples/zola"
FILES = (
    "README.md", "config.toml", "templates/base.html", "templates/index.html",
    "templates/section.html", "templates/page.html", "templates/404.html",
)


PRESETS = {
    "documentation": ("guide", "Guides", "Syntyr Field Notes", False,
                      ("getting-started.md",)),
    "blog": ("posts", "Posts", "Syntyr Journal", True,
             ("a-quiet-web.md", "designing-for-readers.md")),
    "portfolio": ("projects", "Projects", "Syntyr Portfolio", False,
                  ("editorial-site.md", "design-system.md")),
    "business": ("services", "Services", "Syntyr Studio Example", False,
                 ("content-websites.md", "design-systems.md")),
}

DEFAULT_BASE_URL = "https://example.com/syntyr-zola/"


def validate_base_url(value: str) -> None:
    if any(c.isspace() or ord(c) < 32 or c in ('"', "'", chr(92)) for c in value):
        raise ValueError("Unsafe site URL")
    uri = urlsplit(value)
    decoded = unquote(uri.path)
    if (uri.scheme not in {"http", "https"} or not uri.hostname
            or uri.username is not None or uri.password is not None
            or "?" in value or "#" in value or not uri.path.endswith("/")
            or "//" in decoded or chr(92) in decoded
            or any(c in (".", "..") for c in decoded.split("/"))):
        raise ValueError("Expected an absolute HTTP(S) URL with a trailing slash and no traversal")
    # Accessing port validates malformed and out-of-range ports.
    _ = uri.port


def export(destination: Path, *, theme: str = "studio", base_url: str = DEFAULT_BASE_URL,
           preset: str = "documentation") -> Path:
    if preset not in PRESETS:
        raise ValueError(f"Unknown Zola preset: {preset}")
    section, label, title, feed, pages = PRESETS[preset]
    content_source = SOURCE if preset == "documentation" else ROOT / "examples/zola-presets" / preset
    content_files = ("content/_index.md", f"content/{section}/_index.md",
                     *(f"content/{section}/{page}" for page in pages))
    validate_base_url(base_url)
    # The public CSS token file is authoritative for named themes. Accept only
    # exact, simple palette IDs, not arbitrary TOML or HTML fragments.
    themes = set(re.findall(r'data-syn-theme="([a-z][a-z0-9-]*)"', (ROOT / "src/tokens.css").read_text()))
    if theme not in themes:
        raise ValueError(f"Unknown Syntyr theme: {theme}")
    destination = destination.expanduser()
    destination = destination.parent.resolve() / destination.name
    if destination.exists() or destination.is_symlink():
        raise FileExistsError(f"Destination exists; refusing to overwrite: {destination}")
    with tempfile.TemporaryDirectory(prefix=".syntyr-zola-", dir=destination.parent) as work:
        staged = Path(work) / "site"
        for relative in FILES:
            target = staged / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(SOURCE / relative, target)
        for relative in content_files:
            target = staged / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(content_source / relative, target)
        config = staged / "config.toml"
        text = config.read_text(encoding="utf-8")
        text = text.replace(f'base_url = "{DEFAULT_BASE_URL}"', "base_url = " + json.dumps(base_url, ensure_ascii=False), 1)
        text = text.replace('syntyr_theme = "studio"', "syntyr_theme = " + json.dumps(theme), 1)
        text = text.replace('title = "Syntyr Field Notes"', "title = " + json.dumps(title), 1)
        text = text.replace('generate_feeds = false', "generate_feeds = " + str(feed).lower(), 1)
        text = text.replace('section_path = "@/guide/_index.md"', "section_path = " + json.dumps(f"@/{section}/_index.md"), 1)
        text = text.replace('section_label = "Guides"', "section_label = " + json.dumps(label), 1)
        parsed = tomllib.loads(text)
        if parsed["base_url"] != base_url or parsed["extra"]["syntyr_theme"] != theme:
            raise ValueError("Unexpected starter configuration")
        if (parsed["extra"]["section_path"] != f"@/{section}/_index.md"
                or parsed["extra"]["section_label"] != label
                or parsed["title"] != title or parsed["generate_feeds"] != feed):
            raise ValueError("Unexpected starter configuration")
        config.write_text(text, encoding="utf-8")
        css = staged / "static/assets/syntyr.semantic-bundle.css"
        css.parent.mkdir(parents=True)
        shutil.copyfile(ROOT / "dist/syntyr.semantic-bundle.css", css)
        shutil.copyfile(ROOT / "LICENSE", staged / "LICENSE")
        shutil.copyfile(ROOT / "VERSION", staged / "VERSION")
        lines = [f"{hashlib.sha256(path.read_bytes()).hexdigest()}  {path.relative_to(staged).as_posix()}"
                 for path in sorted(staged.rglob("*")) if path.is_file()]
        (staged / "SHA256SUMS").write_text("\n".join(lines) + "\n", encoding="utf-8")
        publish_new_directory(staged, destination)
    return destination


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--theme", default="studio", help="Named Syntyr theme from the CSS token contract")
    parser.add_argument("--base-url", default=DEFAULT_BASE_URL, help="Absolute site URL ending in /")
    parser.add_argument("--preset", choices=PRESETS, default="documentation")
    args = parser.parse_args()
    try:
        print(f"Exported Zola source: {export(args.output, theme=args.theme, base_url=args.base_url, preset=args.preset)}")
    except (OSError, ValueError) as exc:
        parser.exit(1, f"Export failed: {exc}\n")
