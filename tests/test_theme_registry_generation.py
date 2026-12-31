"""One source of truth for palette selector inventories."""
import json
from pathlib import Path
import re
import unittest
from scripts.theme_registry import named_palettes, outputs
ROOT = Path(__file__).resolve().parents[1]

class ThemeRegistryContract(unittest.TestCase):
    def test_registry_comes_from_scoped_css_not_a_handwritten_name_list(self):
        css = (ROOT / "src/tokens.css").read_text()
        names = named_palettes(css)
        self.assertEqual(len(names), 15)
        self.assertEqual(names[0], "studio")
        self.assertNotIn("auto", names)
        self.assertIn("amethyst", names)
        self.assertIn("hypothetical", named_palettes(css.replace('data-syn-theme="amethyst"', 'data-syn-theme="hypothetical"')))
        with self.assertRaises(ValueError):
            named_palettes(css.replace('data-syn-theme="amethyst"', 'data-syn-theme="sage"'))

    def test_generated_outputs_are_current_and_cover_public_selectors(self):
        for path, content in outputs().items():
            self.assertEqual(path.read_text(), content, path.name)
        registry = json.loads((ROOT / "metadata/theme-registry.v1.json").read_text())
        self.assertEqual(registry["named"], list(named_palettes((ROOT / "src/tokens.css").read_text())))
        self.assertEqual(registry["published_alpha4"], ["studio", "grid", "noir"])
        self.assertEqual(registry["system"], ["auto"])

    def test_neutral_system_mode_uses_graphite_and_preserves_default_auto(self):
        from scripts.export_ecosystem_adapters import read_palettes
        css = (ROOT / "src/tokens.css").read_text()
        palettes = read_palettes(css)
        rule = re.search(r':where\(\.syn-root\[data-syn-theme="auto"\]\[data-syn-auto-dark="neutral"\].*?\) \{([^}]+)\}', css, re.S)
        self.assertIsNotNone(rule)
        for name in ("bg","surface","surface-hi","text","muted","accent","accent-2","on-accent","frame","frame-strong","danger","success","warning"):
            token = "--syn-" + name
            self.assertIn(f"{token}: light-dark({palettes['studio'][token]}, {palettes['graphite'][token]});", rule.group(1))
        self.assertIn('color-scheme: light dark;',rule.group(1))
