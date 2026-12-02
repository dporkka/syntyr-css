"""Portable form state, without a Syntyr behavior runtime."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class HypermediaStateTests(unittest.TestCase):
    def test_native_form_state_is_available_without_vendor_classes(self):
        css = (ROOT / "src/server.css").read_text()
        self.assertIn('@layer syn.semantic {', css)
        self.assertIn('form[aria-busy="true"]', css.split('@layer syn.semantic {', 1)[1])
        self.assertIn('form[data-syn-state="loading"]', css)
        self.assertIn('button:not([type="button" i]):not([type="reset" i])', css)
        self.assertIn(':not([command]):not([commandfor])', css)
        self.assertIn('input:is([type="submit" i], [type="image" i])', css)
        self.assertIn('):not(select > button):not([form])', css)
        self.assertNotIn('form[aria-busy="true"]', (ROOT / "dist/syntyr.core.css").read_text())

    def test_datastar_documentation_serializes_aria_values(self):
        docs = (ROOT / "docs/framework-integrations.md").read_text()
        self.assertNotIn('data-attr:aria-busy="$_fetching"', docs)
        self.assertIn('data-attr:aria-busy="String($_fetching)"', docs)

    def test_htmx_indicator_does_not_override_native_hidden(self):
        css = (ROOT / "integrations/htmx/syntyr.htmx.css").read_text()
        self.assertIn(':not([hidden]:not([hidden="until-found" i]))', css)
        self.assertIn('.syn-root.htmx-request', css)

if __name__ == "__main__":
    unittest.main()
