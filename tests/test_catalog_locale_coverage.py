import unittest
from scripts.build_cloudflare_site import source_files
from scripts.localized_site import LOCALES

class CatalogLocaleCoverage(unittest.TestCase):
    def test_all_eight_locales_are_selectable_with_translated_controls(self):
        site = source_files()
        for code in LOCALES:
            self.assertIn(f'value="{code}"'.encode(), site["docs/catalog.html"])
            self.assertIn(f'value="{code}"'.encode(), site["docs/blocks.html"])
        for word in ("组件", "コンポーネント", "Komponente", "composant", "مكون"):
            self.assertIn(word.encode(), site["assets/catalog-locale.js"])

    def test_coverage_report_is_honest_and_rejects_stale_items(self):
        from scripts.catalog_locale_report import coverage, load_packs, source_items
        from copy import deepcopy
        packs=load_packs()
        items=source_items()
        report=coverage(packs,items)
        self.assertEqual(set(report),set(LOCALES)-{"en"})
        self.assertTrue(all(0 < row["translated"] < row["total"] for row in report.values()))
        modified=deepcopy(items)
        modified["catalog-buttons-title"]["description"] += " changed"
        with self.assertRaises(ValueError):
            coverage(packs,modified)
