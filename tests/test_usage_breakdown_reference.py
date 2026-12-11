"""Static reference contracts; no billing authority or client-side accounting."""
from html.parser import HTMLParser
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class UsageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.elements = []
    def handle_starttag(self, tag, attrs):
        self.elements.append((tag, dict(attrs)))

class UsageBreakdownTests(unittest.TestCase):
    def setUp(self):
        self.html = (ROOT / "examples/settings-billing.html").read_text()
        self.usage = self.html.split('id="usage"', 1)[1].split('id="invoices"', 1)[0]
        p = UsageParser()
        p.feed(self.usage)
        self.elements = p.elements

    def test_summary_exposes_distinct_budget_consumption_remaining_and_forecast(self):
        for text in ("Budget", "Consumed", "Remaining", "Projected period total", "Estimate, not an invoice"):
            self.assertIn(text, self.usage)
        self.assertIn('datetime="2027-01-01"', self.usage)

    def test_resource_details_are_native_and_accessible(self):
        self.assertEqual(sum(tag == "details" for tag, _ in self.elements), 3)
        self.assertEqual(sum(tag == "summary" for tag, _ in self.elements), 3)
        for name in ("AI processing", "Website scans", "Storage and data"):
            self.assertIn(name, self.usage)
        self.assertIn("No measured price", self.usage)

    def test_no_runtime_or_submission(self):
        for tag, attrs in self.elements:
            self.assertNotIn(tag, ("script", "form"))
            self.assertFalse(any(k.startswith("on") for k in attrs))

if __name__ == "__main__":
    unittest.main()
