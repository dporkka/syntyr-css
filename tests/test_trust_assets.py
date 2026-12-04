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
        self.assertEqual(count, 165)
        self.assertEqual(len(list((ROOT / 'assets/trust').glob('*.svg'))), 237)
    def test_brand_resources_are_metadata_only_and_separately_licensed(self):
        registry = json.loads(outputs()["assets/trust/provider-rights.json"])
        self.assertEqual(registry["schema_version"], 1)
        self.assertEqual(len(registry["resources"]), 12)
        for r in registry["resources"]:
            self.assertTrue(r["source"].startswith("https://"))
            self.assertFalse(r["redistribution_verified"])
            self.assertEqual(r["delivery"], "guidance-only" if r["id"] == "pci-ssc" else "official-source-only")
            self.assertNotIn("asset", r)
            self.assertNotEqual(r["license"], "MIT")
            self.assertTrue(r["condition"])
        reviewed = [r for r in registry["resources"] if r["reviewed_on"]]
        self.assertEqual(len(reviewed), 12)
        for r in reviewed:
            self.assertTrue(r["guidance_source"].startswith("https://"))
            self.assertFalse(r["redistribution_verified"])
        pci = next(r for r in reviewed if r["id"] == "pci-ssc")
        self.assertEqual(pci["delivery"], "guidance-only")
        self.assertIn("does not issue", pci["condition"])
        self.assertEqual(next(r for r in reviewed if r["id"] == "google-play")["source"],
                         "https://google.play/business/brand-and-marketing/")
        page = outputs()["docs/trust-assets.html"]
        self.assertIn("../assets/trust/provider-rights.json", page)
        self.assertIn("Redistribution not verified", page)
        self.assertNotIn("provider-rights.json", outputs()["assets/trust/manifest.json"])
    def test_commercial_claims_are_conditional(self):
        manifest = json.loads((ROOT / 'assets/trust/manifest.json').read_text())
        by_id = {a['id']: a for a in manifest['assets']}
        expected = {
            'verified-purchase', 'seller-verification', 'buyer-protection', 'customer-reviews',
            'api-available', 'sso-available', 'data-export', 'webhooks-available',
            'dpa-available', 'subprocessor-list', 'data-deletion', 'security-documentation',
        }
        self.assertEqual(len(by_id), 36)
        self.assertTrue(expected <= by_id.keys())
        for ident in expected:
            self.assertTrue(by_id[ident]['condition'])
            self.assertNotIn('certified', by_id[ident]['label'].lower())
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
