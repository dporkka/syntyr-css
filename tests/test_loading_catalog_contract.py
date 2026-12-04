from pathlib import Path
import unittest
from html.parser import HTMLParser

ROOT = Path(__file__).resolve().parents[1]
class Cards(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "article" and "data-loading-id" in a:
            self.ids.add(a["data-loading-id"])

class LoadingCatalogContract(unittest.TestCase):
    def test_discoverable_indicators_and_layout_kits(self):
        parser = Cards()
        parser.feed((ROOT / "examples/animation-gallery.html").read_text())
        self.assertEqual(parser.ids, set("ring dashed dots bars arc refresh ticks orbital dual-ring ripple hourglass progress shimmer pulse page dashboard table search-results product crm map ai-thinking ai-streaming".split()))
    def test_extended_indicators_stay_optional(self):
        css = (ROOT / "dist/syntyr.motion.css").read_text()
        core = (ROOT / "dist/syntyr.core.css").read_text()
        for name in ("orbital", "dual-ring", "ripple", "hourglass", "progress"):
            self.assertIn(".syn-loader--" + name, css)
            self.assertNotIn(".syn-loader--" + name, core)
