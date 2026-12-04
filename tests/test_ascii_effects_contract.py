"""Optional ASCII effects are independently distributable and script-free."""
import json
from pathlib import Path
import unittest
from scripts.build import distributions

ROOT = Path(__file__).resolve().parents[1]


class AsciiEffectsContract(unittest.TestCase):
    def test_optional_distribution(self):
        modules = distributions()
        self.assertEqual(modules["syntyr.ascii.css"], ("ascii.css",))
        self.assertIn("ascii.css", modules["syntyr.all.css"])
        for name in ("syntyr.core.css", "syntyr.css", "syntyr.symbols.css"):
            self.assertNotIn("ascii.css", modules[name])
        self.assertEqual(json.loads((ROOT / "package.json").read_text())["exports"]["./ascii.css"],
                         "./dist/syntyr.ascii.css")

    def test_scoped_effects_and_accessibility_guards(self):
        css = (ROOT / "src/ascii.css").read_text()
        for name in ("gradient", "dither", "phosphor", "scan", "typewriter", "wave", "rain", "decode", "cursor", "loader"):
            self.assertIn(".syn-ascii--" + name, css)
        self.assertIn(":where(.syn-root, .syn-root *)", css)
        for preference in ("prefers-reduced-motion: reduce", "forced-colors: active", "prefers-contrast: more", "@media print"):
            self.assertIn(preference, css)
        self.assertNotIn("infinite", css)
        self.assertNotIn("url(", css)
        self.assertNotIn("@import", css)

    def test_gallery_is_static_and_discoverable(self):
        gallery = (ROOT / "examples/ascii.html").read_text()
        self.assertNotIn("<script", gallery.lower())
        self.assertGreaterEqual(gallery.count("<article"), 15)
        self.assertIn("syntyr.ascii.css", gallery)
        self.assertIn("aria-hidden=\"true\"", gallery)
        self.assertIn("../examples/ascii.html", (ROOT / "docs/index.html").read_text())

    def test_hero_gallery_copyable_and_script_free(self):
        from html.parser import HTMLParser
        class Inspect(HTMLParser):
            def __init__(self):
                super().__init__()
                self.snippets = []
                self.inside = False
            def handle_starttag(self, tag, attrs):
                if tag == "textarea":
                    self.inside = True
                    self.snippets.append("")
            def handle_endtag(self, tag):
                if tag == "textarea":
                    self.inside = False
            def handle_data(self, data):
                if self.inside:
                    self.snippets[-1] += data
        html = (ROOT / "examples/ascii-heroes.html").read_text()
        parser = Inspect()
        parser.feed(html)
        self.assertEqual(len(parser.snippets), 3)
        self.assertNotIn("<script", html)
        for snippet in parser.snippets:
            self.assertIn('class="syn-root syn-region"', snippet)
            self.assertIn('aria-hidden="true" tabindex="-1"', snippet)
            self.assertIn('href="/start"', snippet)
            self.assertIn("<h2", snippet)
    def test_decorative_scroll_art_is_not_in_sequential_tab_order(self):
        from html.parser import HTMLParser
        class Inspect(HTMLParser):
            def __init__(self):
                super().__init__()
                self.art = []
            def handle_starttag(self, tag, attrs):
                a = dict(attrs)
                if "syn-ascii" in a.get("class", "").split() and a.get("aria-hidden") == "true":
                    self.art.append(a)
        parser = Inspect()
        parser.feed((ROOT / "examples/ascii.html").read_text())
        self.assertTrue(parser.art)
        self.assertTrue(all(a.get("tabindex") == "-1" for a in parser.art))

    def test_glyph_sequences_are_optional_and_bounded(self):
        css = (ROOT / "src/ascii.css").read_text()
        self.assertIn('syn-glyph-cycle', css)
        self.assertIn('syn-glyph-cycle__strip', css)
        self.assertIn('syn-glyph-cycle__frame', css)
        self.assertIn('syn-glyph-frames', css)
        for bundle in ("syntyr.core.css", "syntyr.css", "syntyr.symbols.css"):
            self.assertNotIn("syn-glyph-cycle", (ROOT / "dist" / bundle).read_text())
        self.assertIn("syn-glyph-cycle", (ROOT / "dist/syntyr.ascii.css").read_text())

    def test_glyph_gallery_has_eighteen_original_sequences_per_family(self):
        from html.parser import HTMLParser
        from collections import Counter
        class Inspect(HTMLParser):
            def __init__(self):
                super().__init__()
                self.cards = []
                self.frame = False
            def handle_starttag(self, tag, attrs):
                a = dict(attrs)
                classes = a.get("class", "").split()
                if tag == "article" and "data-glyph-family" in a:
                    self.cards.append({"family": a["data-glyph-family"], "id": a["id"], "frames": []})
                elif "syn-glyph-cycle" in classes:
                    card = self.cards[-1]
                    card["attrs"] = a
                elif "syn-glyph-cycle__frame" in classes:
                    self.cards[-1]["frames"].append("")
                    self.frame = True
            def handle_endtag(self, tag):
                if tag == "span":
                    self.frame = False
            def handle_data(self, data):
                if self.frame:
                    self.cards[-1]["frames"][-1] += data
        parser = Inspect()
        parser.feed((ROOT / "examples/ascii.html").read_text())
        self.assertEqual(Counter(c["family"] for c in parser.cards),
                         {"braille": 18, "ascii": 18, "unicode": 18})
        self.assertEqual(len({c["id"] for c in parser.cards}), 54)
        for card in parser.cards:
            attrs, frames = card["attrs"], card["frames"]
            self.assertEqual(attrs.get("aria-hidden"), "true")
            self.assertEqual(attrs.get("tabindex"), "-1")
            self.assertIn(len(frames), (4, 8))
            self.assertEqual(int(attrs["data-syn-glyph-frames"]), len(frames))
            self.assertEqual(len(set(frames)), len(frames))
            self.assertTrue(all(frame.strip() and len(frame) <= 12 for frame in frames))
            if card["family"] == "ascii":
                self.assertTrue(all(frame.isascii() for frame in frames))
            if card["family"] == "braille":
                self.assertTrue(all(all(0x2800 <= ord(c) <= 0x28ff for c in frame) for frame in frames))


    def test_glyph_gallery_matches_canonical_catalog(self):
        from scripts.build_glyph_gallery import render
        self.assertIn(render(), (ROOT / "examples/ascii.html").read_text())
