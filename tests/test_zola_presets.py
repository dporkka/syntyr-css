"""Zola presets are native, isolated, checksum-bound source exports."""
from pathlib import Path
import tempfile
import tomllib
import unittest

from scripts.export_zola_starter import export


class ZolaPresetTests(unittest.TestCase):
    def test_presets_have_distinct_navigation_and_content(self):
        cases = {
            "documentation": ("guide", "Guides", False),
            "blog": ("posts", "Posts", True),
            "portfolio": ("projects", "Projects", False),
            "business": ("services", "Services", False),
        }
        with tempfile.TemporaryDirectory() as work:
            for preset, (section, label, feed) in cases.items():
                with self.subTest(preset=preset):
                    site = Path(work) / preset
                    export(site, preset=preset, theme="noir")
                    config = tomllib.loads((site / "config.toml").read_text())
                    self.assertEqual(config["extra"]["section_path"], f"@/{section}/_index.md")
                    self.assertEqual(config["extra"]["section_label"], label)
                    self.assertEqual(config["extra"]["syntyr_theme"], "noir")
                    self.assertEqual(config["generate_feeds"], feed)
                    self.assertTrue(config["extra"]["demo_noindex"])
                    self.assertTrue((site / f"content/{section}/_index.md").is_file())
                    self.assertGreaterEqual(len(list((site / "content" / section).glob("*.md"))), 2)
                    self.assertEqual({p.name for p in (site / "content").iterdir() if p.is_dir()}, {section})
                    manifest = (site / "SHA256SUMS").read_text()
                    for page in (site / "content").rglob("*.md"):
                        self.assertIn(page.relative_to(site).as_posix(), manifest)

    def test_unknown_preset_does_not_publish(self):
        with tempfile.TemporaryDirectory() as work:
            target = Path(work) / "new"
            with self.assertRaises(ValueError):
                export(target, preset="../private")
            self.assertFalse(target.exists())
