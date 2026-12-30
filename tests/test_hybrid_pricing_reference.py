"""Original native commercial pricing example; no checkout authority."""
from html.parser import HTMLParser
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class Elements(HTMLParser):
    def __init__(self):
        super().__init__()
        self.elements = []
    def handle_starttag(self, tag, attrs):
        self.elements.append((tag, dict(attrs)))

class HybridPricingTests(unittest.TestCase):
    def setUp(self):
        self.html = (ROOT / "examples/pricing.html").read_text()
        p = Elements()
        p.feed(self.html)
        self.elements = p.elements

    def test_native_controls_and_fallbacks(self):
        for name, options in (("offer-mode", ["subscription", "credits"]),
                              ("billing-period", ["month", "year"]),
                              ("estimate-preset", ["small", "medium", "large"])):
            radios = [a for t, a in self.elements if t == "input" and a.get("name") == name]
            self.assertEqual([a["value"] for a in radios], options)
            self.assertEqual(sum("checked" in a for a in radios), 1)
        self.assertIn("@supports selector(:has(*))", self.html)
        self.assertIn("All options remain visible", self.html)
        self.assertNotIn("<script", self.html)
        self.assertFalse(any(t == "form" for t, _ in self.elements))

    def test_annual_totals_and_prepaid_unit_prices(self):
        rates = [a for _, a in self.elements if "data-monthly-minor" in a]
        self.assertEqual(len(rates), 3)
        for a in rates:
            self.assertEqual(int(a["data-annual-minor"]), 10 * int(a["data-monthly-minor"]))
        packs = [a for _, a in self.elements if "data-pack-units" in a]
        self.assertEqual(len(packs), 3)
        unit_prices = [int(a["data-pack-minor"]) / int(a["data-pack-units"]) for a in packs]
        self.assertEqual(unit_prices, sorted(unit_prices, reverse=True))

    def test_estimates_are_reconcilable_and_nonbinding(self):
        scenarios = [a for _, a in self.elements if "data-estimate-basic" in a]
        self.assertEqual(len(scenarios), 3)
        for a in scenarios:
            self.assertEqual(int(a["data-estimate-minor"]), 25 * int(a["data-estimate-basic"]) + 50 * int(a["data-estimate-standard"]))
        self.assertIn("Estimate, not an invoice", self.html)
        self.assertIn("No checkout or data collection", self.html)

if __name__ == "__main__":
    unittest.main()
