import unittest
from unittest.mock import patch
from scripts import component_discovery, localized_discovery
from scripts.build_cloudflare_site import source_files
from scripts.localized_site import LOCALES

class DiscoveryBuildEfficiency(unittest.TestCase):
    def test_canonical_records_are_constructed_once_for_all_locales(self):
        with patch.object(localized_discovery, "records", wraps=component_discovery.records) as build:
            site = source_files()
        self.assertEqual(build.call_count, 1)
        for prefix, _ in LOCALES.values():
            self.assertIn(b'syn-button--primary', site[prefix + "search/index.html"])
            self.assertIn(b'data-search-kind="token"', site[prefix + "search/index.html"])
