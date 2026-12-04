"""The authored homepage uses one consistent native navigation inventory."""
from html.parser import HTMLParser
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class Header(HTMLParser):
    def __init__(self):
        super().__init__()
        self.active = None
        self.links = {"Main navigation": [], "Mobile navigation": []}
        self.groups = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "nav" and attrs.get("aria-label") in self.links:
            self.active = attrs["aria-label"]
        if tag == "a" and self.active:
            self.links[self.active].append(attrs["href"])
        if tag == "details" and self.active == "Main navigation":
            self.groups.append(attrs.get("name"))
    def handle_endtag(self, tag):
        if tag == "nav":
            self.active = None

class NavigationGroups(unittest.TestCase):
    def test_homepage_desktop_and_mobile_have_equal_unique_routes(self):
        p = Header()
        p.feed((ROOT / "index.html").read_text())
        desktop, mobile = p.links.values()
        self.assertEqual(set(desktop), set(mobile))
        self.assertEqual(len(desktop), len(set(desktop)))
        self.assertEqual(len(mobile), len(set(mobile)))
        self.assertEqual(p.groups, ["site-category"] * 4)
        self.assertIn("examples/animation-gallery.html", desktop)
        self.assertIn("docs/console-kit.html", desktop)

    def test_homepage_matches_generated_navigation(self):
        from scripts.site_navigation import render_header_navigation
        html = (ROOT / "index.html").read_text()
        self.assertIn(render_header_navigation(), html)
