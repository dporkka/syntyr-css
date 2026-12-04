import json
import unittest
from pathlib import Path
from xml.etree import ElementTree as ET
from scripts.build_trust_assets import outputs

ROOT = Path(__file__).resolve().parents[1]
NS = '{http://www.w3.org/2000/svg}'

class TrustAssetsTests(unittest.TestCase):
    def test_generated_assets_are_current_and_safe(self):
        for name, content in outputs().items():
            self.assertEqual((ROOT / name).read_text(), content, name)
            if name.endswith('.svg'):
                root = ET.fromstring(content)
                self.assertEqual(root.tag, NS + 'svg')
                self.assertTrue(root.find(NS + 'title').text)
                for element in root.iter():
                    self.assertIn(element.tag.removeprefix(NS), {'svg','title','g','path','rect','circle','text'})
                    for attribute in element.attrib:
                        self.assertFalse(attribute.lower().startswith('on'))
                        self.assertNotIn('href', attribute.lower())
    def test_catalog_has_both_formats_and_claim_conditions(self):
        manifest = json.loads((ROOT / 'assets/trust/manifest.json').read_text())
        self.assertGreaterEqual(len(manifest['assets']), 20)
        self.assertEqual(manifest['license'], 'MIT')
        self.assertEqual(len({a['id'] for a in manifest['assets']}), len(manifest['assets']))
        page = (ROOT / 'docs/trust-assets.html').read_text()
        for asset in manifest['assets']:
            self.assertTrue(asset['condition'])
            for key in ('icon', 'badge'):
                self.assertTrue((ROOT / 'assets/trust' / asset[key]).is_file())
                self.assertIn('../assets/trust/' + asset[key], page)
        self.assertIn('No official certification', page)
        self.assertIn('PCI', page)
    def test_all_variants_are_downloadable_and_preserve_originals(self):
        manifest = json.loads((ROOT / 'assets/trust/manifest.json').read_text())
        page = (ROOT / 'docs/trust-assets.html').read_text()
        count = 0
        for a in manifest['assets']:
            expected = {'icon-dark', 'icon-mono', 'badge-dark', 'badge-mono'}
            if a['category'] == 'Refunds and guarantees':
                expected |= {'circle', 'shield', 'ribbon'}
            self.assertEqual(set(a['variants']), expected)
            for name in a['variants'].values():
                count += 1
                self.assertIn('../assets/trust/' + name, page)
                self.assertTrue((ROOT / 'assets/trust' / name).exists())
        self.assertEqual(count, 117)
        self.assertEqual(len(list((ROOT / 'assets/trust').glob('*.svg'))), 165)
    def test_discovery_and_distribution(self):
        from scripts.build_cloudflare_site import source_files
        from scripts.package_release import FILES
        public = source_files()
        for name in outputs():
            self.assertIn(name, public)
            if name.startswith('assets/trust/'):
                self.assertIn(name, FILES)
        self.assertIn('docs/trust-assets.html', (ROOT / 'index.html').read_text())
        self.assertIn('trust-assets.html', (ROOT / 'llms.txt').read_text())
