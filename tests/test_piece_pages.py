"""Component and block pages: preview, install step, prompt and text guide."""
from html import unescape
import json
import posixpath
import re
import unittest

from scripts.build_cloudflare_site import SITE_URL, source_files
from scripts.piece_pages import fenced, rebase_demo_urls


def code(page, ident):
    return unescape(re.search(rf'<code id="{ident}">(.*?)</code>', page, re.S)[1])


class PiecePageTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.site = source_files()
        cls.gallery = {r["id"]: r for r in json.loads(cls.site["metadata/component-gallery.v1.json"])["examples"]}
        cls.blocks = {"block-title-" + r["id"]: r
                      for r in json.loads(cls.site["metadata/section-composer.v1.json"])["sections"]}
        cls.rows = [r for r in json.loads(cls.site["metadata/public-asset-index.v1.json"])["entries"]
                    if r["kind"] in {"component", "block"}]

    def item(self, row):
        key = row["href"].partition("#")[2]
        return self.gallery[key] if row["kind"] == "component" else self.blocks[key]

    def page(self, row):
        return self.site[row["detail_href"].lstrip("/") + "index.html"].decode()

    def test_every_piece_has_source_install_prompt_and_guide(self):
        self.assertEqual(len(self.rows), len(self.gallery) + len(self.blocks))
        for row in self.rows:
            with self.subTest(row["detail_href"]):
                item, page = self.item(row), self.page(row)
                guide = self.site[row["guide_href"].lstrip("/")].decode()
                source = item["html"].strip()
                self.assertEqual(code(page, "piece-html"), source)
                self.assertIn(source, guide)
                self.assertIn(code(page, "piece-install"), guide)
                self.assertIn(SITE_URL + row["guide_href"], code(page, "piece-prompt"))
                self.assertIn(item["title"], code(page, "piece-prompt"))
                self.assertIn('id="piece-preview"', page)

    def test_install_steps_only_reference_published_files(self):
        for row in self.rows:
            with self.subTest(row["detail_href"]):
                page = self.page(row)
                install = code(page, "piece-install")
                urls = re.findall(re.escape(SITE_URL) + r'/([^\s"]+)', install)
                self.assertTrue(urls)
                for url in urls:
                    self.assertIn(url, self.site)
                published = row["availability"] == "published-css-coverage-only"
                self.assertEqual("/v/0.3.0-alpha.4/" in install, published)
                self.assertEqual("npx shadcn@latest add" in install, not published)
                self.assertEqual("unreleased 0.3.0-alpha.5" in code(page, "piece-prompt"), not published)

    def test_prompts_ask_for_approval_of_the_exact_files_before_installing(self):
        for row in self.rows:
            with self.subTest(row["detail_href"]):
                ask = code(self.page(row), "piece-prompt")
                if row["availability"] == "published-css-coverage-only":
                    self.assertNotIn("npx", ask)
                    continue
                self.assertLess(ask.index("wait for my approval"), ask.index("npx shadcn@latest add"))
                names, pending = set(), re.findall(r"registry/r/([\w-]+)\.json", ask)
                while pending:
                    name = pending.pop()
                    if name not in names:
                        names.add(name)
                        payload = json.loads(self.site[f"registry/r/{name}.json"])
                        pending += re.findall(r"registry/r/([\w-]+)\.json", " ".join(payload.get("registryDependencies", [])))
                expected = {f["target"].removeprefix("~/") for name in names
                            for f in json.loads(self.site[f"registry/r/{name}.json"])["files"]}
                listed = re.search(r"writes these files: (.*)", ask)[1].split(", ")
                self.assertEqual(sorted(listed), sorted(expected))

    def test_install_notes_cover_loading_css_and_the_root_element(self):
        for row in self.rows:
            guide = self.site[row["guide_href"].lstrip("/")].decode().partition("## HTML")[0]
            if row["availability"] != "published-css-coverage-only":
                self.assertIn("load the stylesheets once", guide, row["detail_href"])
            if row["kind"] == "component":
                self.assertIn('class="syn-root"', guide, row["detail_href"])
            else:
                self.assertIn("syn-root", self.item(row)["html"], row["detail_href"])

    def test_pages_load_exactly_the_stylesheets_they_tell_people_to_load(self):
        import hashlib
        names = {f"/_assets/css/{hashlib.sha256(data).hexdigest()}.css": path.removeprefix("dist/")
                 for path, data in self.site.items() if path.startswith("dist/") and path.endswith(".css")}
        for row in self.rows:
            links = re.findall(r'<link rel="stylesheet" href="([^"]+)"', self.page(row))
            self.assertEqual([names[link] for link in links if link in names],
                             self.item(row)["required_stylesheets"], row["detail_href"])

    def test_local_links_and_preview_images_resolve(self):
        for row in self.rows:
            page = self.page(row)
            chrome = re.sub(r'<div class="piece-preview.*?</div>\n</section>', "", page, flags=re.S)
            for url in re.findall(r'(?:href|src)="(/[^"#?]*)', chrome) + re.findall(r'<(?:img|source)[^>]* (?:src|srcset)="([^"\s]+)', page):
                self.assertTrue(url.startswith("/"), url)
                path = url.lstrip("/")
                self.assertTrue(path in self.site or posixpath.join(path, "index.html") in self.site,
                                (row["detail_href"], url))

    def test_gallery_cards_link_to_their_pages(self):
        for path, kind in (("docs/catalog.html", "component"), ("docs/blocks.html", "block")):
            html = self.site[path].decode()
            links = re.findall(r'piece-link" href="([^"]+)"', html)
            self.assertEqual(sorted(links), sorted(r["detail_href"] for r in self.rows if r["kind"] == kind))

    def test_agent_setup_is_published_and_linked(self):
        self.assertIn("docs/agent-setup.md", self.site)
        self.assertIn('href="docs/agent-setup.html"', self.site["index.html"].decode())
        guide = self.site["docs/agent-setup.md"].decode()
        self.assertIn(SITE_URL + "/registry/r/{name}.json", guide)
        self.assertIn("registry/r/pricing-trio.json", self.site)

    def test_helpers_keep_absolute_urls_and_fence_backticks(self):
        self.assertEqual(rebase_demo_urls('<a href="../examples/crm.html#x"><img src="a.svg">'),
                         '<a href="/examples/crm.html#x"><img src="/docs/a.svg">')
        self.assertEqual(rebase_demo_urls('<source srcset="../a.png 1x, ../b.png 2x, /c.png 3x">'),
                         '<source srcset="/a.png 1x, /b.png 2x, /c.png 3x">')
        for url in ("#top", "/a", "mailto:a@example.com", "https://example.com/"):
            self.assertEqual(rebase_demo_urls(f'<a href="{url}">'), f'<a href="{url}">')
        self.assertTrue(fenced("a ``` b").startswith("````\n"))


if __name__ == "__main__":
    unittest.main()
