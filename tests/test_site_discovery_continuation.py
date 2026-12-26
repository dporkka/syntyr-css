import json
import unittest
from scripts.build_cloudflare_site import source_files

class SiteDiscoveryContinuation(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.site = source_files()

    def test_public_guide_tools_and_blog_browse_navigation(self):
        for path in ("docs/reference.html", "docs/distribution.html", "docs/framework-integrations.html", "docs/products.html", "tools/index.html", "blog/index.html"):
            page = self.site[path].decode()
            self.assertEqual(page.count("data-public-library-nav"), 1, path)
        self.assertNotIn(b"data-public-library-nav", self.site["examples/saas.html"])

    def test_public_library_navigation_uses_a_defined_core_class(self):
        # The injected nav once used an undefined class and rendered as bare links.
        import re
        from pathlib import Path
        core = (Path(__file__).resolve().parents[1] / "dist/syntyr.core.css").read_text(encoding="utf-8")
        self.assertIn("&.syn-nav a[aria-current]", core)
        for path in ("index.html", "docs/catalog.html", "tools/index.html", "blog/index.html"):
            page = self.site[path].decode()
            nav = re.search(r'<nav\b[^>]*data-public-library-nav[^>]*>', page).group()
            self.assertIn('class="syn-nav"', nav, path)
            self.assertNotIn("syn-cluster", nav, path)
        tools = self.site["tools/index.html"].decode()
        self.assertIn('<a href="/tools/" aria-current="page">Free tools</a>', tools)

    def test_loading_detail_reuses_canonical_source_and_candidate_css(self):
        page = self.site["library/motion/loading-ring/index.html"].decode()
        self.assertIn("Loading preview and HTML source", page)
        self.assertIn("&lt;span class=&quot;syn-loader syn-loader--ring&quot;", page)
        self.assertIn('href="/dist/syntyr.motion.css"', page)
        self.assertIn('href="/library/motion/loading-ring/snippet.txt" download', page)
        snippet = self.site["library/motion/loading-ring/snippet.txt"].decode()
        self.assertIn('<span class="syn-loader syn-loader--ring"', snippet)
        self.assertIn('href="/examples/animation-gallery.html#loading-ring"', page)
        self.assertIn('content="noindex,follow"', page)
        self.assertNotIn("Download published alpha.4 CSS", page)

    def test_registry_counts_are_derived_from_concurrent_catalog(self):
        gallery = json.loads(self.site["metadata/component-gallery.v1.json"])
        index = json.loads(self.site["metadata/public-asset-index.v1.json"])
        self.assertEqual(sum(r["kind"] == "component" for r in index["entries"]), len(gallery["examples"]))
        self.assertGreater(len(gallery["examples"]), 49)
