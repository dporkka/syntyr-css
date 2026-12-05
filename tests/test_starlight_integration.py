"""Opt-in Starlight CSS bridge: canonical palette values and isolated fixture."""
import json
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "examples/astro-starlight"


class StarlightIntegrationTests(unittest.TestCase):
    def test_native_fixture_has_pinned_dependencies_and_deployment_prefix(self):
        package = json.loads((FIXTURE / "package.json").read_text())
        for dependency in ("astro", "@astrojs/starlight", "@astrojs/markdown-remark"):
            self.assertRegex(package["dependencies"][dependency], r"^\d+\.\d+\.\d+$")
        config = (FIXTURE / "astro.config.mjs").read_text()
        self.assertIn("customCss:", config)
        self.assertIn("base: '/syntyr-starlight/'", config)
        self.assertIn("output: 'static'", config)
        self.assertNotIn("dependencies", json.loads((ROOT / "package.json").read_text()))
        lock = json.loads((FIXTURE / "package-lock.json").read_text())
        self.assertEqual(lock["packages"][""]["dependencies"], package["dependencies"])
        self.assertEqual((FIXTURE / "public/favicon.svg").read_bytes(),
                         (ROOT / "assets/syntyr-mark.svg").read_bytes())

    def test_palette_bridge_matches_canonical_tokens(self):
        source = (ROOT / "src/tokens.css").read_text()
        css = (FIXTURE / "src/styles/syntyr.css").read_text()
        for theme, selector in (("studio", ':root[data-theme="light"]'),
                                ("noir", ':root[data-theme="dark"]')):
            match = re.search(r':where\([^\n]*data-syn-theme="' + theme + r'"[^\n]*\) \{([^}]+)\}', source)
            self.assertIsNotNone(match)
            palette = dict(re.findall(r"(--syn-[\w-]+):\s*([^;]+);", match.group(1)))
            block = css.split(selector + " {", 1)[1].split("}", 1)[0]
            for target, token in {
                "--sl-color-bg": "--syn-bg",
                "--sl-color-bg-nav": "--syn-surface",
                "--sl-color-bg-sidebar": "--syn-surface",
                "--sl-color-text": "--syn-text",
                "--sl-color-text-accent": "--syn-accent",
                "--sl-color-accent": "--syn-accent",
                "--sl-color-text-invert": "--syn-on-accent",
                "--sl-color-bg-inline-code": "--syn-surface-hi",
                "--sl-color-hairline": "--syn-frame",
            }.items():
                self.assertIn(f"{target}: {palette[token]};", block)
        self.assertNotIn("!important", css)
