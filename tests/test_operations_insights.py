"""Shared operations example: evidence, navigation and accessible trends."""
from html.parser import HTMLParser
from pathlib import Path
import unittest

PAGE = Path(__file__).resolve().parents[1] / 'examples/operations-console.html'

class OperationsInsights(unittest.TestCase):
    def setUp(self):
        self.source = PAGE.read_text()
    def test_trend_has_text_equivalent_and_uses_existing_viz_module(self):
        self.assertIn('../dist/syntyr.viz.css', self.source)
        self.assertIn('class="syn-viz-sparkline"', self.source)
        self.assertIn('aria-hidden="true" focusable="false"', self.source)
        self.assertIn('Up 8% from the previous hour', self.source)
    def test_action_center_points_to_real_sample_evidence(self):
        self.assertIn('id="action-center"', self.source)
        self.assertIn('href="#action-center"', self.source)
        self.assertIn('href="#metrics-store"', self.source)
        self.assertIn('id="metrics-store"', self.source)
        self.assertIn('href="#region-south"', self.source)
        self.assertIn('No live recommendations', self.source)
    def test_filter_contract_does_not_claim_static_backend_behavior(self):
        self.assertIn('GET query parameters', self.source)
        self.assertIn('server-side authorization', self.source)
        self.assertIn('URL filter state is not an authorization boundary', self.source)
        self.assertNotIn('<script', self.source.lower())

if __name__ == '__main__':
    unittest.main()
