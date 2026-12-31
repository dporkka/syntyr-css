"""Every public library page with its own header uses the one shared header."""
import re
import unittest

from scripts.build_cloudflare_site import source_files


class SharedSiteHeader(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.site = source_files()

    def pages_with_library_nav(self):
        for path, data in self.site.items():
            if path.endswith(".html") and b"data-public-library-nav" in data:
                yield path, data.decode()

    def test_every_page_header_is_the_shared_library_header(self):
        for path, page in self.pages_with_library_nav():
            if path == "index.html":
                continue  # The homepage keeps its own hero header.
            headers = re.findall(r"<header\b[^>]*>", page.split("<main", 1)[0])
            with self.subTest(path=path):
                self.assertIn(headers, ([], ['<header class="library-header">']))

    def test_section_links_are_kept_below_the_shared_header(self):
        tools = self.site["tools/index.html"].decode()
        section = re.search(r'<nav class="library-section-nav" aria-label="Tools navigation">(.*?)</nav>', tools, re.S)
        self.assertIsNotNone(section)
        for href in ("color-contrast-checker.html", "css-theme-generator.html",
                     "css-clamp-generator.html", "responsive-design-tester.html"):
            self.assertIn(f'href="{href}"', section.group(1))
        self.assertIn('aria-current="page"', section.group(1))
        blog = self.site["blog/index.html"].decode()
        # The blog's old label would duplicate the shared "Main navigation".
        self.assertEqual(blog.count('aria-label="Main navigation"'), 1)
        self.assertIn('<nav class="library-section-nav" aria-label="Section navigation">', blog)
        self.assertIn('href="rss.xml"', blog)


if __name__ == "__main__":
    unittest.main()
