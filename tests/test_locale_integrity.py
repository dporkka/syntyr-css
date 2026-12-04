import unittest
from scripts.build_cloudflare_site import source_files, SITE_URL
from xml.etree import ElementTree

class LocaleIntegrity(unittest.TestCase):
    def test_expanded_languages_have_real_content_and_direction(self):
        site = source_files()
        urls = {x.text for x in ElementTree.fromstring(site["sitemap.xml"]).findall("{*}url/{*}loc")}
        for code, prefix, word, direction in [
            ("zh-CN", "zh-cn/", "组件", "ltr"), ("ja", "ja/", "コンポーネント", "ltr"),
            ("de", "de/", "Komponenten", "ltr"), ("fr", "fr/", "composants", "ltr"),
            ("ar", "ar/", "مكونات", "rtl")
        ]:
            for section in ("", "start/", "search/"):
                page = site[prefix + section + "index.html"].decode()
                self.assertIn(f'<html lang="{code}" dir="{direction}"', page)
                if section != "search/":
                    self.assertIn(SITE_URL + "/" + prefix + section, urls)
                else:
                    self.assertNotIn(SITE_URL + "/" + prefix + section, urls)
            self.assertIn(word, site[prefix + "index.html"].decode())

    def test_translation_gate_rejects_missing_and_stale_locale(self):
        from scripts.locale_integrity import validate, revision
        from scripts.localized_discovery import TEXT
        from scripts.localized_site import COPY, LOCALES
        from copy import deepcopy
        from scripts.component_discovery import LABELS
        valid = {code: revision(TEXT["en"]) for code in TEXT if code != "en"}
        validate(LOCALES, COPY, TEXT, LABELS, valid)
        incomplete = deepcopy(TEXT)
        del incomplete["ar"]["query"]
        with self.assertRaises(ValueError):
            validate(LOCALES, COPY, incomplete, LABELS, valid)
        changed = deepcopy(TEXT)
        changed["en"]["description"] += " Changed."
        with self.assertRaises(ValueError):
            validate(LOCALES, COPY, changed, LABELS, valid)
