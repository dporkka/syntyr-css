import unittest
from agent_mcp.catalog import SyntyrCatalog, CatalogError, CANDIDATE, PUBLISHED

class RegistryDiscoveryTests(unittest.TestCase):
    def setUp(self):
        self.catalog = SyntyrCatalog()

    def test_candidate_search_is_versioned_and_public(self):
        result = self.catalog.search_registry("activity", CANDIDATE)
        self.assertEqual(result["schema_version"], 1)
        self.assertEqual(result["license"], "MIT")
        self.assertIn("activity-feed", [i["id"] for i in result["items"]])
        self.assertTrue(all("content" not in i for i in result["items"]))

    def test_published_release_does_not_claim_candidate_exports(self):
        with self.assertRaises(CatalogError):
            self.catalog.search_registry("", PUBLISHED)

    def test_html_dependencies_and_license(self):
        result = self.catalog.resolve_registry("activity-feed", CANDIDATE)
        self.assertEqual(result["order"], ["core", "recipes", "activity-feed"])
        self.assertEqual(result["items"][-1]["formats"], ["html"])
        self.assertIn("MIT", result["license"])

    def test_react_requires_explicit_host(self):
        with self.assertRaises(CatalogError):
            self.catalog.resolve_registry("react-primitives", CANDIDATE)
        result = self.catalog.resolve_registry("react-primitives", CANDIDATE, "react")
        self.assertEqual(result["order"], ["core", "react-primitives"])
        self.assertEqual(result["items"][-1]["formats"], ["tsx"])

    def test_invalid_or_private_names_are_rejected(self):
        for name in ("../LICENSE", "premium", "https://example.com/x"):
            with self.subTest(name=name), self.assertRaises(CatalogError):
                self.catalog.resolve_registry(name, CANDIDATE)

    def test_search_deterministic_and_bounded(self):
        first = self.catalog.search_registry("", CANDIDATE)
        self.assertEqual(first, self.catalog.search_registry("", CANDIDATE))
        self.assertLessEqual(len(first["items"]), 40)
        self.assertGreater(first["total"], len(first["items"]))

    def test_pagination_covers_registry_without_duplicates(self):
        offset = 0
        ids = []
        while offset is not None:
            result = self.catalog.search_registry("", CANDIDATE, offset)
            ids.extend(i["id"] for i in result["items"])
            offset = result["next_offset"]
        self.assertEqual(len(ids), result["total"])
        self.assertEqual(len(ids), len(set(ids)))

    def test_invalid_offset_and_host(self):
        with self.assertRaises(CatalogError):
            self.catalog.search_registry("", CANDIDATE, -1)
        with self.assertRaises(CatalogError):
            self.catalog.resolve_registry("core", CANDIDATE, "unknown")
