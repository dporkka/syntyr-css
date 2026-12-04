import json
import unittest
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]

class DiscoveryCodeKeyboard(unittest.TestCase):
    def test_scrollable_documentation_samples_are_keyboard_focusable(self):
        docs = (ROOT / "docs/index.html").read_text()
        self.assertNotIn('<pre class="docs-code">', docs)
        self.assertIn('<pre class="docs-code" tabindex="0">', docs)
        gallery = json.loads((ROOT / "metadata/component-gallery.v1.json").read_text())
        sample = next(x for x in gallery["examples"] if x["id"] == "catalog-code-and-keyboard-input-title")
        self.assertIn('<pre tabindex="0">', sample["html"])

    def test_generated_guide_scrollable_tables_are_keyboard_focusable(self):
        import re
        guide = (ROOT / "docs/dropdowns.html").read_text()
        tables = re.findall(r"<table(?:\s[^>]*)?>", guide)
        self.assertTrue(tables)
        self.assertTrue(all('tabindex="0"' in t for t in tables), tables)
