"""Dependency-free checks for the optional workspace recipes."""
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]


class WorkspaceFoundations(unittest.TestCase):
    def test_bundle_boundaries_and_demo(self):
        core, recipes, motion = [
            (ROOT / f"dist/syntyr.{name}.css").read_text()
            for name in ("core", "recipes", "motion")
        ]
        html = (ROOT / "examples/foundations.html").read_text()
        self.assertNotIn("<script", html)
        for role in ("base", "sheet", "raised", "recessed", "floating"):
            self.assertIn(f"syn-surface--{role}", html)
        for name in set(re.findall(r'\bsyn-[\w-]+', ' '.join(re.findall(r'class="([^"]+)"', html)))):
            self.assertRegex(core + recipes, rf'\.{name}(?![\w-])')
        for name in ("syn-form-grid", "syn-form-section", "syn-scroll--inline", "syn-surface--sheet"):
            self.assertIn("." + name, recipes)
            self.assertNotIn("." + name, core)
        self.assertIn("@keyframes syn-scroll-fade", motion)
        self.assertNotIn("syn-scroll-fade", core + recipes)
        self.assertEqual(html.count('role="region" tabindex="0" aria-labelledby='), 2)

    def test_categories_are_independent_of_status(self):
        tokens = (ROOT / "src/tokens.css").read_text()
        for hue in ("blue", "violet", "teal", "orange"):
            value = re.search(rf"--syn-category-{hue}: ([^;]+);", tokens).group(1)
            self.assertIn("var(--syn-text)", value)
            self.assertNotRegex(value, r"--syn-(success|warning|danger)")
