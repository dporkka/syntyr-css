"""Usage chart fixtures reconcile to sample totals without executable code."""
from html.parser import HTMLParser
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class ChartParser(HTMLParser):
    def __init__(self):
        super().__init__(); self.rows = {}; self.window = None; self.radio = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'section' and 'data-usage-window' in a:
            self.window = a['data-usage-window']; self.rows[self.window] = []
        if tag == 'li' and self.window and 'data-cents' in a:
            self.rows[self.window].append((a['data-date'], int(a['data-cents'])))
        if tag == 'input' and a.get('name') == 'usage-window':
            self.radio.append(a)
    def handle_endtag(self, tag):
        if tag == 'section': self.window = None

class DailyUsageTests(unittest.TestCase):
    def setUp(self):
        self.html = (ROOT / 'examples/settings-billing.html').read_text()
        self.p = ChartParser(); self.p.feed(self.html)
    def test_sample_daily_amounts_reconcile_and_recent_window_is_subset(self):
        whole = self.p.rows['period']; recent = self.p.rows['recent']
        self.assertEqual(len(whole), 12)
        self.assertEqual(len(set(d for d, _ in whole)), 12)
        self.assertEqual(sum(c for _, c in whole), 3200)
        self.assertEqual(recent, whole[-7:])
        self.assertEqual(sum(c for _, c in recent), 2000)
    def test_native_window_selection_and_forecast_basis_are_explicit(self):
        self.assertEqual([x['value'] for x in self.p.radio], ['period', 'recent'])
        self.assertEqual(sum('checked' in x for x in self.p.radio), 1)
        self.assertIn('12 of 30 completed days', self.html)
        self.assertIn('Estimate, not an invoice', self.html)
        self.assertIn('December 13', self.html)
        self.assertIn('not zero', self.html)

if __name__ == '__main__': unittest.main()
