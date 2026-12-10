"""Cloudflare publish contract: allowlist, intact paths, and immutable releases."""
from html.parser import HTMLParser
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import unquote, urlsplit
import json
import re
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = []

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if tag in {"a", "link", "script", "img"}:
            self.urls.append(fields.get("href") or fields.get("src") or "")


class CloudflareSiteTests(unittest.TestCase):
    def build(self, output):
        result = subprocess.run(
            [sys.executable, str(ROOT / "scripts/build_cloudflare_site.py"),
             "--output", str(output)], cwd=ROOT, capture_output=True, text=True
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_operational_board_is_publicly_linkable_but_not_indexed(self):
        from scripts.build_cloudflare_site import source_files
        files = source_files()
        path = "examples/operational-board.html"
        self.assertTrue(path in files, "Operational board missing from public site allowlist")
        self.assertIn(b'content="noindex,follow"', files[path])
        self.assertNotIn(b"/examples/operational-board", files["sitemap.xml"])

    def test_public_allowlist_and_relative_links(self):
        with TemporaryDirectory() as temp:
            out = Path(temp) / "public"
            self.build(out)
            self.assertTrue((out / "index.html").is_file())
            self.assertTrue((out / "404.html").is_file())
            self.assertTrue((out / "docs/index.html").is_file())
            self.assertTrue((out / "docs/framework-integrations.md").is_file())
            self.assertTrue((out / "docs/mobile-frameworks.md").is_file())
            self.assertTrue((out / "metadata/mobile/syntyr.tokens.json").is_file())
            self.assertTrue((out / "integrations/react-native/styles.ts").is_file())
            self.assertTrue((out / "examples/react-native/App.tsx").is_file())
            self.assertTrue((out / "docs/performance-validation.md").is_file())
            self.assertTrue((out / "docs/performance-and-polish.md").is_file())
            self.assertTrue((out / "dist/syntyr.core.css").is_file())
            self.assertTrue((out / "examples/operations-console.html").is_file())
            self.assertTrue((out / "examples/themes.html").is_file())
            self.assertTrue((out / "docs/native-browser-apis.md").is_file())
            self.assertTrue((out / "examples/native-apis.html").is_file())
            self.assertTrue((out / "examples/dropdowns.html").is_file())
            self.assertTrue((out / "docs/dropdowns.md").is_file())
            self.assertTrue((out / "docs/dropdowns.html").is_file())
            self.assertTrue((out / "dist/syntyr.utilities.css").is_file())
            contract = json.loads((out / "metadata/syntyr-contract.json").read_text())
            self.assertEqual(contract["schema_version"], 1)
            self.assertTrue(any(c["name"] == "syn-button" for c in contract["classes"]))
            self.assertTrue((out / "terminal/palettes.json").is_file())
            self.assertFalse((out / "business").exists())
            self.assertFalse((out / "tests").exists())
            self.assertFalse((out / "scripts").exists())
            self.assertFalse((out / ".git").exists())
            self.assertFalse((out / "experiments").exists())
            self.assertFalse((out / "docs/brand-migration.md").exists())
            self.assertFalse([p for p in out.rglob("*")
                              if p.name.startswith("cy" + "berline")])
            self.assertFalse(list(out.rglob("*.env")))
            for page in out.rglob("*.html"):
                parser = Links()
                parser.feed(page.read_text(encoding="utf-8"))
                for url in parser.urls:
                    parsed = urlsplit(url)
                    if parsed.scheme or parsed.netloc or not parsed.path or parsed.path.startswith("/"):
                        continue
                    target = (page.parent / unquote(parsed.path)).resolve()
                    self.assertTrue(target.is_relative_to(out.resolve()), (page, url))
                    resolved = target / 'index.html' if target.is_dir() else target
                    self.assertTrue(resolved.is_file(), (page, url))
            self.assertTrue((out / "docs/theme-editor.js").is_file())
            for name in ("page-builder.html", "page-builder.css", "page-builder.js", "page-builder-model.mjs", "site-builder-model.mjs", "page-builder-site-kits.mjs", "page-builder-guide.md", "page-builder-guide.html"):
                self.assertTrue((out / "docs" / name).is_file(), name)
            for name in ("form-builder.html", "form-builder.css", "form-builder.js", "form-builder-model.mjs"):
                self.assertTrue((out / "docs" / name).is_file(), name)
            # JSON-LD is inert data. For reviewed motion and trust tools, permit
            # only the exact first-party script tags, not arbitrary scripts.
            exact_scripts = {
                "examples/application-controls.html": ('<script type="module" src="application-controls-demo.mjs"></script>',),
                "docs/reference.html": ('<script src="reference-search.js" defer></script>',),
                "docs/typography-studio.html": ('<script src="typography-studio.js" defer></script>',),
                "examples/animation-editor.html": ('<script type="module" src="animation-editor.mjs"></script>', '<script type="module" src="glyph-editor.mjs"></script>'),
                "examples/animation-gallery.html": ('<script type="module" src="animation-gallery.mjs"></script>',),
                "examples/animation-timeline.html": ('<script type="module" src="animation-timeline.mjs"></script>',),
                "docs/trust-assets.html": ('<script src="trust-assets.js" defer></script>',
                                           '<script type="module" src="trust-asset-editor.mjs"></script>',
                                           '<script type="module" src="trust-collection-editor.mjs"></script>'),
            }
            existing_interactive_pages = {
                "docs/form-builder.html", "docs/theme-editor.html", "docs/catalog.html",
                "tools/color-contrast-checker.html", "tools/css-theme-generator.html",
                "tools/css-clamp-generator.html", "tools/responsive-design-tester.html",
                "tools/ascii-playground.html",
                "docs/playground.html", "docs/page-builder.html", "docs/blocks.html",
                "docs/htmx-playground.html", "docs/how-to.html", "docs/starter-wizard.html",
                "examples/animation.html", "examples/copy.html",
                "examples/resizable-workspace.html", "examples/command-launcher.html",
            }
            from scripts.localized_site import LOCALES
            from scripts.component_discovery import shortcut_pages
            published = {p.relative_to(out).as_posix() for p in out.rglob("*") if p.is_file()}
            shortcut_targets = shortcut_pages(dict.fromkeys(published))
            for page in out.rglob("*.html"):
                name = page.relative_to(out).as_posix()
                if name in existing_interactive_pages:
                    continue
                html = page.read_text(encoding="utf-8")
                approved_scripts = exact_scripts.get(name, ())
                if name in shortcut_targets:
                    approved_scripts += ('<script src="/assets/search-shortcut.js" defer></script>',)
                if name in {prefix + "search/index.html" for prefix, _ in LOCALES.values()}:
                    approved_scripts += ('<script src="/assets/localized-search.js" defer></script>', '<script src="/assets/search-shortcut.js" defer></script>')
                for approved in approved_scripts:
                    self.assertEqual(html.count(approved), 1, name)
                    html = html.replace(approved, "", 1)
                html = re.sub(r'<script type="application/ld\+json">.*?</script>',
                              "", html, flags=re.I | re.S)
                self.assertNotIn("<script", html.lower(), name)

    def test_cache_contract_and_version_snapshot(self):
        with TemporaryDirectory() as temp:
            out = Path(temp) / "public"
            self.build(out)
            headers = (out / "_headers").read_text(encoding="utf-8")
            self.assertIn("immutable", headers)
            self.assertIn("must-revalidate", headers)
            version = (ROOT / "VERSION").read_text().strip()
            manifest = json.loads((ROOT / "site-releases/manifest.json").read_text())
            published = "0.3.0-alpha.4"
            self.assertIn(published, manifest, "published alpha.4 immutable snapshot must remain")
            if version != published:
                self.assertNotIn(version, manifest, "unreleased candidates must not appear as immutable releases")
            for filename in manifest[published]:
                self.assertEqual(
                    (out / "v" / published / filename).read_bytes(),
                    (ROOT / "site-releases" / published / filename).read_bytes(),
                )

    def test_reproducible_no_stale_extras_and_check_mode(self):
        with TemporaryDirectory() as temp:
            out = Path(temp) / "public"
            self.build(out)
            (out / "unexpected-secret.txt").write_text("must not ship")
            self.build(out)
            self.assertFalse((out / "unexpected-secret.txt").exists())
            result = subprocess.run(
                [sys.executable, "scripts/build_cloudflare_site.py", "--output",
                 str(out), "--check"], cwd=ROOT, capture_output=True, text=True
            )
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            (out / "index.html").write_text("stale")
            result = subprocess.run(
                [sys.executable, "scripts/build_cloudflare_site.py", "--output",
                 str(out), "--check"], cwd=ROOT, capture_output=True, text=True
            )
            self.assertNotEqual(result.returncode, 0)


if __name__ == "__main__":
    unittest.main()
