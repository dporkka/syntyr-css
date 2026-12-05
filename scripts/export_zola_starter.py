#!/usr/bin/env python3
"""Export standalone Zola content, a local CSS snapshot and reproducible hashes."""
import argparse
import hashlib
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
    "content/_index.md", "content/guide/_index.md", "content/guide/getting-started.md",
)


def export(destination: Path) -> Path:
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
    args = parser.parse_args()
    try:
        print(f"Exported Zola source: {export(args.output)}")
    except (OSError, ValueError) as exc:
        parser.exit(1, f"Export failed: {exc}\n")
