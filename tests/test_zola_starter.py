"""Standalone Zola source, local assets and strict generated output contract."""
import hashlib
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from scripts.verify_static_generators import verify_static_site

ROOT = Path(__file__).resolve().parents[1]


class ZolaStarterTests(unittest.TestCase):
    def test_export_contains_exact_local_css_and_reproducible_manifest(self):
        with tempfile.TemporaryDirectory() as work:
            root = Path(work)
            for name in ("a", "b"):
                output = root / name
                subprocess.run([sys.executable, str(ROOT / "scripts/export_zola_starter.py"),
                                "--output", str(output)], check=True, capture_output=True)
                self.assertEqual((output / "static/assets/syntyr.semantic-bundle.css").read_bytes(),
                                 (ROOT / "dist/syntyr.semantic-bundle.css").read_bytes())
                self.assertEqual((output / "LICENSE").read_bytes(), (ROOT / "LICENSE").read_bytes())
                for line in (output / "SHA256SUMS").read_text().splitlines():
                    digest, path = line.split("  ", 1)
                    self.assertEqual(hashlib.sha256((output / path).read_bytes()).hexdigest(), digest)
                self.assertTrue((output / "content/guide/getting-started.md").is_file())
                base = (output / "templates/base.html").read_text()
                self.assertIn("get_url", base)
                self.assertIn("syn-root", base)
                self.assertNotIn("<script", base)
                self.assertIn("syn-semantic syn-prose", (output / "templates/page.html").read_text())
            self.assertEqual((root / "a/SHA256SUMS").read_bytes(), (root / "b/SHA256SUMS").read_bytes())
            result = subprocess.run([sys.executable, str(ROOT / "scripts/export_zola_starter.py"),
                                     "--output", str(root / "a")], capture_output=True)
            self.assertNotEqual(result.returncode, 0)
            dangling = root / "dangling"
            dangling.symlink_to(root / "not-present")
            result = subprocess.run([sys.executable, str(ROOT / "scripts/export_zola_starter.py"),
                                     "--output", str(dangling)], capture_output=True)
            self.assertNotEqual(result.returncode, 0)
            self.assertTrue(dangling.is_symlink())

    def test_verifier_accepts_only_explicit_same_origin_absolute_stylesheet(self):
        with tempfile.TemporaryDirectory() as work:
            root = Path(work)
            (root / "assets").mkdir()
            (root / "assets/site.css").write_text(".syn-root { color: black }")
            page = root / "index.html"
            page.write_text('<link rel="stylesheet" href="https://example.com/project/assets/site.css">'
                            '<main class="syn-root">Example</main>')
            self.assertEqual(verify_static_site(root, base_path="/project/",
                                                site_origin="https://example.com"), 1)
            with self.assertRaisesRegex(AssertionError, "External stylesheet"):
                verify_static_site(root, base_path="/project/")
            original = page.read_text()
            page.write_text(original.replace("/project/assets", "/assets"))
            with self.assertRaisesRegex(AssertionError, "base path"):
                verify_static_site(root, base_path="/project/", site_origin="https://example.com")
            page.write_text(original.replace("https://", "http://"))
            with self.assertRaisesRegex(AssertionError, "External stylesheet"):
                verify_static_site(root, base_path="/project/", site_origin="https://example.com")
            page.write_text(original.replace("example.com", "cdn.example.com"))
            with self.assertRaisesRegex(AssertionError, "External stylesheet"):
                verify_static_site(root, base_path="/project/", site_origin="https://example.com")

    def test_astro_markdown_layout_and_hugo_article_use_semantic_prose(self):
        astro = ROOT / "examples/astro/src/layouts/Article.astro"
        self.assertIn("@syntyr/css/semantic-bundle.css", astro.read_text())
        self.assertIn("syn-semantic syn-prose", astro.read_text())
        self.assertIn("layout: ../../layouts/Article.astro",
                      (ROOT / "examples/astro/src/pages/guide/index.md").read_text())
        hugo = (ROOT / "examples/hugo-cms/layouts/single.html").read_text()
        self.assertIn("syn-semantic syn-prose", hugo)
