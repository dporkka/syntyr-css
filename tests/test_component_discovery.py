import unittest
from html.parser import HTMLParser
from scripts.build_cloudflare_site import source_files

class ComponentDiscovery(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.site = source_files()

    def test_real_component_block_token_and_animation_entries(self):
        for prefix in ("", "pt-br/", "es/"):
            page = self.site[prefix + "search/index.html"].decode()
            for target in ('/docs/catalog.html#catalog-buttons-title',
                           '/docs/blocks.html#block-title-hero-product',
                           '/docs/theme-customization.html',
                           '/docs/animation.html#website-animation-presets-css-only',
                           '/docs/symbols.html#1-svg-icons-no-mandatory-icon-pack'):
                self.assertIn('href="' + target + '"', page)
            self.assertIn('syn-button--primary', page)
            self.assertIn('--syn-accent', page)
            self.assertIn('data-search-kind="component"', page)
            self.assertIn('data-search-kind="token"', page)

    def test_localized_catalog_index_and_stable_english_fallback(self):
        for prefix, heading in (("pt-br/", "Componentes e blocos"), ("es/", "Componentes y bloques")):
            page = self.site[prefix + "search/index.html"].decode()
            self.assertIn(heading, page)
            self.assertIn('href="/docs/catalog.html#catalog-buttons-title" lang="en"', page)
            self.assertIn('href="/docs/blocks.html#block-title-hero-product" lang="en"', page)

    def test_shortcut_is_opt_in_on_public_home_and_docs(self):
        for path in ("index.html", "docs/index.html"):
            page = self.site[path].decode()
            self.assertIn('src="/assets/search-shortcut.js" defer', page)
            self.assertIn('aria-keyshortcuts="Control+k Meta+k"', page)
        self.assertNotIn('search-shortcut.js', self.site["examples/saas.html"].decode())
