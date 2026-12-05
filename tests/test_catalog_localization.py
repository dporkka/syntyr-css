import unittest
from scripts.build_cloudflare_site import source_files

class CatalogLocalization(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.site = source_files()
    def test_real_catalogs_have_opt_in_locale_selector(self):
        for path in ("docs/catalog.html", "docs/blocks.html"):
            page = self.site[path].decode()
            self.assertIn('id="catalog-language"', page)
            self.assertIn('value="pt-BR"', page)
            self.assertIn('value="es"', page)
            self.assertIn('src="/assets/catalog-locale.js" defer', page)
        self.assertIn("assets/catalog-locale.js", self.site)
    def test_localized_navigation_and_doc_shortcuts(self):
        for path, target in (("pt-br/index.html", "/pt-br/search/#site-search-input"),
                             ("ar/start/index.html", "/ar/search/#site-search-input"),
                             ("docs/components.html", "/search/#site-search-input")):
            page = self.site[path].decode()
            self.assertIn('href="' + target + '" data-global-search', page)
        self.assertNotIn("search-shortcut.js", self.site["docs/playground.html"].decode())
    def test_motion_and_trust_successors_are_searchable(self):
        page = self.site["pt-br/search/index.html"].decode()
        self.assertIn('href="/docs/trust-assets.html"', page)
        self.assertIn('href="/examples/animation-gallery.html"', page)
        self.assertIn('href="/examples/animation-timeline.html"', page)
        self.assertIn('selos', page)
