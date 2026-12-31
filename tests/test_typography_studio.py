"""Public opt-in typography profiles and deterministic inventory."""
import json
import re
import unittest
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]

def luminance(value):
    rgb = [int(value[i:i+2], 16)/255 for i in (1,3,5)]
    return sum(k*(v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4)
               for v,k in zip(rgb, (.2126,.7152,.0722)))

class TypographyStudio(unittest.TestCase):
    def test_inventory_counts_and_css_authority(self):
        from scripts.typography_registry import inventory, render
        data = inventory()
        for key, count in [('fonts',24),('palettes',10),('scales',7),('headings',30),('subheadings',15)]:
            self.assertEqual(len(data[key]), count, key)
        self.assertEqual((ROOT/'metadata/typography-registry.v1.json').read_text(),render())
        self.assertEqual(data['font_loading'],'local-installed-only')
    def test_every_palette_text_role_meets_aa(self):
        from scripts.typography_registry import inventory
        for name,tokens in inventory()['palettes'].items():
            bg = luminance(tokens['--syn-type-surface'])
            for role,value in tokens.items():
                if role == '--syn-type-surface':
                    continue
                l = luminance(value)
                self.assertGreaterEqual((max(l,bg)+.05)/(min(l,bg)+.05),4.5,(name,role))
    def test_no_external_font_loading(self):
        css = (ROOT/'src/tokens.css').read_text()
        self.assertNotIn('@font-face',css)
        self.assertNotIn('url(',css)
    def test_public_studio_is_allowlisted_and_discoverable(self):
        from scripts.build_cloudflare_site import PUBLIC_DOCS
        for name in ('typography-studio.html','typography-studio.js','typography-studio.css'):
            self.assertIn(name,PUBLIC_DOCS)
        self.assertIn('typography-studio.html',(ROOT/'docs/index.html').read_text())
        html=(ROOT/'docs/typography-studio.html').read_text()
        self.assertNotRegex(html,r'<script[^>]*src=["\']https?://')
