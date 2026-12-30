import unittest
from agent_mcp.catalog import SyntyrCatalog, CatalogError, CANDIDATE, PUBLISHED

class AssetDiscoveryTests(unittest.TestCase):
    def setUp(self):
        self.catalog=SyntyrCatalog()

    def test_loading_animation_from_public_catalog(self):
        result=self.catalog.search_assets('animation','loading',CANDIDATE)
        self.assertTrue(result['items'])
        self.assertTrue(any('loading-' in i['href'] for i in result['items']))
        self.assertEqual(result['license'],'MIT')

    def test_icon_discovery_does_not_return_raw_svg(self):
        result=self.catalog.search_assets('icon','search',CANDIDATE)
        self.assertIn('search',[i['id'] for i in result['items']])
        self.assertTrue(all('body' not in i for i in result['items']))

    def test_template_discovery(self):
        result=self.catalog.search_assets('template','product',CANDIDATE)
        self.assertTrue(any('hero-product' in i['href'] for i in result['items']))

    def test_candidate_only_and_closed_categories(self):
        for args in [('icon','',PUBLISHED),('premium','',CANDIDATE),('template','x'*201,CANDIDATE)]:
            with self.assertRaises(CatalogError):
                self.catalog.search_assets(*args)

    def test_pagination_stable(self):
        offset=0; ids=[]
        while offset is not None:
            result=self.catalog.search_assets('template','',CANDIDATE,offset)
            ids.extend(i['id'] for i in result['items']); offset=result['next_offset']
        self.assertEqual(len(ids),result['total'])
        self.assertEqual(len(ids),len(set(ids)))

    def test_component_gallery_discovery_and_exact_candidate_retrieval(self):
        from pathlib import Path
        import json
        manifest=json.loads((Path(__file__).resolve().parents[1]/"metadata/component-gallery.v1.json").read_text())
        for query,ident,css in (
            ("shimmer","catalog-button-motion-title","syntyr.motion.css"),
            ("bento","catalog-image-bento-title","syntyr.recipes.css"),
        ):
            result=self.catalog.search_assets("component",query,CANDIDATE)
            self.assertIn(ident,[row["id"] for row in result["items"]])
            self.assertTrue(all("html" not in row for row in result["items"]))
            entry=self.catalog.get_component(ident,CANDIDATE)["component"]
            original=next(row for row in manifest["examples"] if row["id"]==ident)
            self.assertEqual(entry["html"],original["html"])
            self.assertEqual(entry["stylesheets"],original["required_stylesheets"])
            self.assertIn(css,entry["stylesheets"])
            with self.assertRaises(CatalogError):
                self.catalog.get_component(ident,PUBLISHED)
        for name in ("catalog-../premium","catalog-nonexistent-title"):
            with self.assertRaises(CatalogError):
                self.catalog.get_component(name,CANDIDATE)

    def test_glyph_presets_are_candidate_only_and_discoverable(self):
        result=self.catalog.search_assets('animation','braille orbit',CANDIDATE)
        self.assertTrue(any(i['href']=='/examples/ascii.html#braille-orbit' for i in result['items']))
        self.assertEqual(result['license'],'MIT')
        self.assertTrue(all('frames' not in i for i in result['items']))
        with self.assertRaises(CatalogError):
            self.catalog.search_assets('animation','braille orbit',PUBLISHED)

    def test_published_component_discovery_and_lookup_keep_release_css_together(self):
        ident = "catalog-interaction-card-2"
        result = self.catalog.search_assets("component", "confirmation")
        self.assertEqual(result["release"], PUBLISHED)
        self.assertEqual(result["release_status"], "published")
        self.assertIn(ident, [item["id"] for item in result["items"]])
        entry = self.catalog.get_component(ident)["component"]
        self.assertIn('command="show-modal"', entry["html"])
        self.assertEqual(entry["native_feature_requirements"], ["invoker-commands"])
        self.assertEqual(entry["stylesheet_urls"], [
            f"https://syntyr-css.pages.dev/v/{PUBLISHED}/syntyr.core.css",
        ])
        candidate = self.catalog.get_component(ident, CANDIDATE)["component"]
        self.assertEqual(candidate["html"], entry["html"])
        self.assertEqual(candidate["stylesheet_urls"], [
            "https://syntyr-css.pages.dev/dist/syntyr.core.css",
        ])
        results = self.catalog.search_assets("component", "shimmer", PUBLISHED)
        self.assertNotIn("catalog-button-motion-title", [item["id"] for item in results["items"]])

    def test_bounded_glyph_generation_and_export(self):
        import shutil
        if not shutil.which('node'):
            self.skipTest('Optional local glyph generator requires Node')
        opts=dict(family='ascii',pattern='gradient',columns=8,rows=3,count=4,seed=42)
        out=self.catalog.generate_glyph(CANDIDATE,'json',**opts)
        self.assertEqual(out,self.catalog.generate_glyph(CANDIDATE,'json',**opts))
        self.assertEqual(len(out['composition']['frames']),4)
        self.assertEqual(out['license'],'MIT')
        self.assertIn('syn-glyph-cycle',self.catalog.generate_glyph(CANDIDATE,'html',**opts)['content'])
        for release,fmt,overrides in [(PUBLISHED,'json',{}),(CANDIDATE,'../../private',{}),(CANDIDATE,'html',{'columns':10000}),(CANDIDATE,'gif',{}),(CANDIDATE,'json',{'seed':-1})]:
            with self.assertRaises(CatalogError):self.catalog.generate_glyph(release,fmt,**(opts|overrides))

    def test_opt_in_exact_catalog_tsx_export(self):
        from scripts.export_catalog_tsx import examples, export_example
        for row in examples(CANDIDATE):
            ident = row["id"]
            result = self.catalog.get_component(ident, CANDIDATE, format="tsx")["component"]
            self.assertEqual(result["tsx"], export_example(ident, CANDIDATE))
            self.assertEqual(result["stylesheets"], row["required_stylesheets"])
            self.assertNotIn("html", result)
            self.assertNotIn("tsx", self.catalog.get_component(ident, CANDIDATE)["component"])
        for name, release, fmt in [
            ("catalog-buttons-title", PUBLISHED, "tsx"),
            ("catalog-../private", CANDIDATE, "tsx"),
            ("catalog-buttons-title", CANDIDATE, "javascript"),
            ("Button", CANDIDATE, "tsx"),
        ]:
            with self.assertRaises(CatalogError):
                self.catalog.get_component(name, release, format=fmt)
