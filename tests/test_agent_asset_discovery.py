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
