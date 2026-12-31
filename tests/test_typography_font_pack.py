"""Optional font packs are pinned, explicit, offline and separate from core."""
from pathlib import Path
import unittest
ROOT=Path(__file__).resolve().parents[1]
class FontPackContract(unittest.TestCase):
    def test_two_pinned_ofl_sources_and_fail_closed_hash(self):
        from scripts.build_typography_font_pack import SOURCES, verify_archive
        self.assertEqual(set(SOURCES),{'inter','manrope'})
        for source in SOURCES.values():
            self.assertEqual(source['license'],'OFL-1.1')
            self.assertEqual(source['version'],'5.2.8')
            self.assertTrue(source['integrity'].startswith('sha512-'))
        with self.assertRaises(ValueError):
            verify_archive(b'not an upstream archive',SOURCES['inter'])
    def test_core_never_loads_optional_fonts(self):
        css=(ROOT/'src/tokens.css').read_text()
        self.assertNotIn('@font-face',css)
        self.assertNotIn('url(',css)
        self.assertIn('"Inter Variable"',css)
        self.assertIn('"Manrope Variable"',css)
    def test_glyph_parser_uses_real_cmap_ranges(self):
        from scripts.build_typography_font_pack import charset_points
        self.assertEqual(charset_points('20-22 e9\n20-22'),{32,33,34,233})
