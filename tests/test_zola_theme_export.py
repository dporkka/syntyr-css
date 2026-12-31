"""Standalone starter must be configurable and preserve exact export provenance."""
from pathlib import Path
import hashlib
import subprocess
import sys
import tempfile
import tomllib
import unittest

ROOT = Path(__file__).resolve().parents[1]
EXPORT = ROOT / "scripts/export_zola_starter.py"


class ZolaThemeExportTests(unittest.TestCase):
    def test_custom_theme_and_site_url_are_manifest_bound(self):
        with tempfile.TemporaryDirectory() as work:
            target = Path(work) / "site"
            result = subprocess.run([sys.executable, str(EXPORT), "--output", str(target),
                                     "--theme", "noir", "--base-url", "https://example.com/team/docs/"],
                                    capture_output=True, text=True)
            self.assertEqual(result.returncode, 0, result.stderr)
            config = tomllib.loads((target / "config.toml").read_text())
            self.assertEqual(config["base_url"], "https://example.com/team/docs/")
            self.assertEqual(config["extra"]["syntyr_theme"], "noir")
            self.assertTrue(config["extra"]["demo_noindex"])
            digest = hashlib.sha256((target / "config.toml").read_bytes()).hexdigest()
            self.assertIn(digest + "  config.toml", (target / "SHA256SUMS").read_text())

    def test_supplementary_unicode_url_is_preserved(self):
        with tempfile.TemporaryDirectory() as work:
            target = Path(work) / "site"
            url = "https://example.com/📚/"
            result = subprocess.run([sys.executable, str(EXPORT), "--output", str(target),
                                     "--base-url", url], capture_output=True, text=True)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertEqual(tomllib.loads((target / "config.toml").read_text())["base_url"], url)

    def test_invalid_configuration_never_publishes(self):
        for args in [
            ["--theme", 'noir"\n[extra]'],
            ["--base-url", "https://example.com/docs"],
            ["--base-url", "https://example.com/docs/../other/"],
            ["--base-url", "https://example.com/docs/%2e%2e/"],
            ["--base-url", "https://name:password@example.com/docs/"],
            ["--base-url", "https://example.com/docs/?"],
            ["--base-url", "https://example.com/docs/#"],
            ["--base-url", "https://example.com/docs/?q=1"],
            ["--base-url", "https://example.com/docs/#fragment"],
            ["--base-url", "javascript:alert(1)"],
        ]:
            with self.subTest(args=args), tempfile.TemporaryDirectory() as work:
                target = Path(work) / "site"
                result = subprocess.run([sys.executable, str(EXPORT), "--output", str(target), *args],
                                        capture_output=True)
                self.assertNotEqual(result.returncode, 0)
                self.assertFalse(target.exists())
