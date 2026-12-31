"""Discovery uses only public source assets, with explicit release boundaries."""
import json
import unittest
from urllib.parse import urlsplit
from scripts.build_cloudflare_site import source_files
from scripts.component_discovery import Anchors


class PublicAssetDiscovery(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.site = source_files()

    def test_registry_covers_existing_public_assets_and_real_anchors(self):
        registry = json.loads(self.site['metadata/public-asset-index.v1.json'])
        entries = registry['entries']
        self.assertEqual(len(entries), len({(r['kind'], r['href'], r['title']) for r in entries}))
        self.assertGreater(len(entries), 320)
        self.assertEqual({r['kind'] for r in entries}, {'component', 'block', 'class', 'token', 'motion', 'trust'})
        anchors = {}
        for item in entries:
            url = urlsplit(item['href'])
            self.assertFalse(url.netloc or url.scheme)
            path = url.path.lstrip('/')
            self.assertIn(path, self.site)
            if url.fragment:
                if path not in anchors:
                    anchors[path] = Anchors(self.site[path].decode()).ids
                self.assertIn(url.fragment, anchors[path])
        self.assertEqual(sum(r['kind'] == 'trust' for r in entries), len(json.loads(self.site['assets/trust/manifest.json'])['assets']))
        self.assertTrue(any(r['title'] == 'Ring spinner' for r in entries))
        self.assertTrue(all(r['availability'] == 'standalone-mit-svg' for r in entries if r['kind'] == 'trust'))
        self.assertEqual(registry['published_release'], '0.3.0-alpha.4')

    def test_existing_localized_search_exposes_new_asset_entries(self):
        for prefix in ('', 'pt-br/', 'es/', 'ar/'):
            page = self.site[prefix + 'search/index.html'].decode()
            self.assertIn('href="/docs/trust-assets.html#trust-credit-card"', page)
            self.assertIn('href="/examples/animation-gallery.html#loading-ring"', page)
            self.assertIn('metadata/public-asset-index.v1.json', page)

    def test_shared_discovery_navigation_and_published_install_action(self):
        for path in ('index.html', 'docs/index.html', 'docs/catalog.html', 'docs/blocks.html', 'docs/trust-assets.html', 'examples/animation-gallery.html'):
            page = self.site[path].decode()
            self.assertEqual(page.count('data-public-library-nav'), 1, path)
            self.assertIn('href="/search/#site-search-input"', page)
        home = self.site['index.html'].decode()
        self.assertLess(home.index('data-public-library-nav'), home.index('id="hero-title"'))
        catalog = self.site['docs/catalog.html'].decode()
        self.assertLess(catalog.index('data-public-library-nav'), catalog.index('catalog-layout'))
        self.assertLess(catalog.index('id="catalog-controls"'), catalog.index('id="catalog-ssr-title"'))
        self.assertIn('Beautiful UI.<br><em>Native HTML.</em>', home)
        self.assertIn('Explore the library', home)
        self.assertIn('Download published alpha.4 CSS', home)

    def test_consistent_detail_views_keep_preview_and_export_boundaries(self):
        registry = json.loads(self.site['metadata/public-asset-index.v1.json'])
        assets = [r for r in registry['entries'] if r['kind'] in {'component', 'block', 'motion', 'trust'}]
        self.assertEqual(len(assets), len({r['detail_href'] for r in assets}))
        for row in assets:
            page = self.site[row['detail_href'].lstrip('/') + 'index.html'].decode()
            self.assertIn('data-public-asset-detail', page)
            if row['kind'] == 'motion':
                self.assertIn('content="noindex,follow"', page)
                self.assertNotIn('rel="canonical"', page)
            else:
                self.assertIn('rel="canonical"', page)
            self.assertIn('View original preview and source', page)
            self.assertIn('data-public-library-nav', page)
            self.assertNotIn('Buy now', page)
        trust = self.site['library/trust/trust-credit-card/index.html'].decode()
        self.assertIn('/assets/trust/credit-card-badge.svg', trust)
        self.assertIn('Only where credit cards are accepted.', trust)
        component = self.site['library/component/catalog-buttons-title/index.html'].decode()
        self.assertIn('Published CSS coverage only', component)
        self.assertIn('alpha.4/syntyr.core.css', component)
        self.assertIn('&lt;button', component)
        source_preview = next(r for r in assets if r['kind']=='block')
        page = self.site[source_preview['detail_href'].lstrip('/')+'index.html'].decode()
        self.assertIn('Unreleased source preview', page)
        self.assertNotIn('Download published alpha.4 CSS', page)
