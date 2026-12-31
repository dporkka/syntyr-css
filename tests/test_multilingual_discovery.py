import re
import unittest
from xml.etree import ElementTree
from scripts.build_cloudflare_site import source_files, SITE_URL
from scripts.localized_site import LOCALES

class MultilingualDiscovery(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.files = source_files()

    def test_localized_homepages_have_reciprocal_alternates_and_canonicals(self):
        paths = {code: prefix + "index.html" for code, (prefix, _) in LOCALES.items()}
        locs = {code: "/" + prefix for code, (prefix, _) in LOCALES.items()}
        sitemap = ElementTree.fromstring(self.files["sitemap.xml"])
        indexed = {node.text for node in sitemap.findall("{*}url/{*}loc")}
        for language, path in paths.items():
            with self.subTest(language=language):
                page = self.files[path].decode()
                self.assertIn(f'<html lang="{language}"', page)
                self.assertIn(f'<link rel="canonical" href="{SITE_URL + locs[language]}">', page)
                self.assertIn(SITE_URL + locs[language], indexed)
                alternates = dict(re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">', page))
                self.assertEqual(alternates, {**{key: SITE_URL + value for key, value in locs.items()}, "x-default": SITE_URL + "/"})
                self.assertIn('hreflang="pt-BR"', page)
        self.assertIn("Componentes CSS", self.files["pt-br/index.html"].decode())
        self.assertIn("Componentes CSS", self.files["es/index.html"].decode())

    def test_localized_pages_link_to_actual_public_assets_and_label_english_guides(self):
        for path in ("pt-br/index.html", "es/index.html"):
            page = self.files[path].decode()
            self.assertIn('href="../docs/catalog.html" hreflang="en" lang="en"', page)
            self.assertIn('href="../tools/" hreflang="en" lang="en"', page)
            self.assertNotIn("<script src=", page.replace('<script src="/assets/search-shortcut.js" defer></script>', ""))

    def test_alternates_use_configured_portable_origin(self):
        files = source_files("https://example.test", include_cloudflare_headers=False)
        self.assertIn('hreflang="pt-BR" href="https://example.test/pt-br/"', files["es/index.html"].decode())
        self.assertNotIn(SITE_URL, files["es/index.html"].decode())
