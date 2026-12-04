import re
import unittest
from xml.etree import ElementTree
from html.parser import HTMLParser
from urllib.parse import urlsplit
from scripts.build_cloudflare_site import SITE_URL, source_files
from scripts.localized_site import LOCALES

class LocalizedSearchTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.site = source_files()
        cls.sitemap = {n.text for n in ElementTree.fromstring(cls.site["sitemap.xml"]).findall("{*}url/{*}loc")}

    def test_quickstart_equivalents_are_indexed_with_reciprocal_alternates(self):
        routes = {code: prefix + "start/" for code, (prefix, _) in LOCALES.items()}
        for code, route in routes.items():
            page = self.site[route + "index.html"].decode()
            self.assertIn(f'<html lang="{code}"', page)
            self.assertIn(SITE_URL + "/" + route, self.sitemap)
            self.assertIn(f'rel="canonical" href="{SITE_URL}/{route}"', page)
            self.assertEqual(dict(re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">', page)),
                             {**{k: SITE_URL + "/" + v for k, v in routes.items()}, "x-default": SITE_URL + "/start/"})
            self.assertIn("syntyr.core.css", page)
            self.assertIn("syn-button--primary", page)

    def test_search_directory_only_links_public_pages_and_has_noindex(self):
        for prefix, language, keyword in (("", "en", "dashboard"), ("pt-br/", "pt-BR", "formulário"), ("es/", "es", "formulario")):
            page = self.site[prefix + "search/index.html"].decode()
            self.assertIn(f'<html lang="{language}"', page)
            self.assertIn('name="robots" content="noindex,follow"', page)
            self.assertNotIn(SITE_URL + "/" + prefix + "search/", self.sitemap)
            self.assertIn('id="site-search-input"', page)
            self.assertIn(keyword, page)
            self.assertIn('data-search-entry', page)
            self.assertNotIn('/business/', page)
            self.assertNotIn('/tests/', page)
            self.assertIn('role="status"', page)
        self.assertIn("assets/localized-search.js", self.site)

    def test_homepages_link_to_matching_search_and_quickstart(self):
        for prefix in ("", "pt-br/", "es/"):
            page = self.site[prefix + "index.html"].decode()
            self.assertIn('href="search/"', page)
            self.assertIn('href="start/"', page)

    def test_directory_destinations_are_real_public_files(self):
        class DirectoryLinks(HTMLParser):
            def __init__(self):
                super().__init__()
                self.entries = []
            def handle_starttag(self, tag, attrs):
                attrs = dict(attrs)
                if tag == "a" and attrs.get("hreflang"):
                    self.entries.append(attrs["href"])
        for prefix in ("", "pt-br/", "es/"):
            parser = DirectoryLinks()
            parser.feed(self.site[prefix + "search/index.html"].decode())
            self.assertGreater(len(parser.entries), 50)
            for href in parser.entries:
                path = urlsplit(href).path.lstrip("/")
                if not path or path.endswith("/"):
                    path += "index.html"
                self.assertIn(path, self.site)
