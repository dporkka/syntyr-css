"""Native operational board: original, script-free composition."""
from html.parser import HTMLParser
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class BoardParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.groups = []
        self.group = None
        self.tags = []
        self.ids = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append((tag, a))
        if "id" in a:
            self.ids.append(a["id"])
        if tag == "details":
            self.group = []
            self.groups.append((a, self.group))
        if self.group is not None:
            self.group.append((tag, a))
    def handle_endtag(self, tag):
        if tag == "details":
            self.group = None

class OperationalBoard(unittest.TestCase):
    def setUp(self):
        self.html = (ROOT / "examples/operational-board.html").read_text()
        self.board = BoardParser()
        self.board.feed(self.html)

    def test_groups_use_independent_native_disclosures_and_named_tables(self):
        self.assertEqual(len(self.board.groups), 2)
        self.assertEqual(len(self.board.ids), len(set(self.board.ids)))
        for attrs, tags in self.board.groups:
            self.assertIn("open", attrs)
            self.assertEqual(tags[1][0], "summary")
            for required in ("table", "caption", "thead", "tbody", "tfoot"):
                self.assertEqual(sum(t == required for t, _ in tags), 1)
            self.assertEqual(sum(t == "th" and a.get("scope") == "col" for t, a in tags), 4)
            self.assertEqual(sum(t == "th" and a.get("scope") == "row" for t, a in tags), 3)
            region = next(a for t, a in tags if a.get("role") == "region")
            self.assertEqual(region.get("tabindex"), "0")
            self.assertTrue(region.get("aria-label"))

    def test_static_snapshot_does_not_pretend_to_mutate_or_filter_records(self):
        self.assertFalse(any(t in ("script", "form", "button", "input", "select") for t, _ in self.board.tags))
        self.assertFalse(any(a.get("role") in ("grid", "treegrid") or "aria-selected" in a for _, a in self.board.tags))
        self.assertIn("fictional", self.html.lower())
        self.assertIn("read-only", self.html.lower())

    def test_existing_status_and_numeric_primitives_are_reused(self):
        for _, tags in self.board.groups:
            self.assertEqual(sum(t == "span" and "syn-status" in a.get("class", "").split() for t, a in tags), 2)
            self.assertEqual(sum(t == "td" and "syn-cell--numeric" in a.get("class", "").split() for t, a in tags), 3)
        self.assertIn("../dist/syntyr.core.css", self.html)

    def test_docs_explain_server_boundary(self):
        guide = (ROOT / "docs/data-tables.md").read_text()
        self.assertIn("../examples/operational-board.html", guide)
        self.assertIn("group totals", guide)
        self.assertIn("authorized domain commands", guide)

if __name__ == "__main__":
    unittest.main()
