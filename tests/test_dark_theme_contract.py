"""Consolidated theme registry, scoped CSS and visualization coverage."""
from pathlib import Path
import re
import unittest
from scripts.design_conformance import audit
from scripts.export_ecosystem_adapters import read_palettes

ROOT = Path(__file__).resolve().parents[1]
NEW = {"carbon": "#83B6FF", "midnight": "#89B4FF", "dim": "#B3A5FF",
       "obsidian": "#A1C9FF", "amethyst": "#C4A4FF"}

class DarkThemeContract(unittest.TestCase):
    def test_distinct_dark_palettes_preserve_graphite_and_accessible_colors(self):
        css = (ROOT / "src/tokens.css").read_text()
        palettes = read_palettes(css)
        self.assertEqual(palettes["graphite"]["--syn-accent"].lower(), "#c7d0db")
        for name, accent in NEW.items():
            self.assertIn(name, palettes)
            self.assertEqual(palettes[name]["--syn-accent"].lower(), accent.lower())
            self.assertIn(f'.syn-root [data-syn-theme="{name}"]', css)
        self.assertTrue(audit(css)["ok"])

    def test_all_named_palettes_are_discoverable_without_runtime_dependencies(self):
        css = (ROOT / "src/tokens.css").read_text()
        names = set(read_palettes(css))
        self.assertTrue(set(NEW) <= names)
        for file in ("docs/theme-editor.html", "docs/catalog.html", "docs/page-builder.html",
                     "docs/form-builder.html", "docs/playground.html", "docs/blocks.html"):
            options = set(re.findall(r'<option value="([a-z]+)"', (ROOT / file).read_text()))
            self.assertTrue(names <= options, (file, names - options))
        for file, cls in (("examples/themes.html", "theme-tile"), ("examples/viz.html", "viz-card")):
            html = (ROOT / file).read_text()
            for name in names:
                self.assertRegex(html, rf'class="[^"]*{cls}[^"]*" data-syn-theme="{name}"')
            ids = re.findall(r'\bid="([^"]+)"', html)
            self.assertEqual(len(ids), len(set(ids)), file)
