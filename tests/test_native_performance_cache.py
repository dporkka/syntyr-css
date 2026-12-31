"""Performance regressions: preserve diagnostics while avoiding repeated work."""
import unittest
import json
import shutil
import tempfile
from pathlib import Path
from unittest.mock import patch
from agent_mcp.catalog import SyntyrCatalog, PUBLISHED, CANDIDATE
from scripts import syntyr_check
from scripts import build_cloudflare_site as site

class PerformanceCacheTests(unittest.TestCase):
    def test_release_contract_is_reused_without_cross_release_leakage(self):
        c = SyntyrCatalog()
        a = c._validation_contract(PUBLISHED)
        b = c._validation_contract(CANDIDATE)
        self.assertIs(a, c._validation_contract(PUBLISHED))
        self.assertIs(b, c._validation_contract(CANDIDATE))
        self.assertNotEqual(a, b)
        self.assertNotIn("industrial", a["attributes"]["data-syn-theme"])

    def test_repeated_typo_reuses_suggestions_without_mutable_result_alias(self):
        c = SyntyrCatalog()
        html = '<button class="syn-buttn">Save</button>'
        syntyr_check._cached_matches.cache_clear()
        with patch.object(syntyr_check, "get_close_matches", wraps=syntyr_check.get_close_matches) as match:
            first = c.validate_markup(html, PUBLISHED)
            expected = c.validate_markup(html, PUBLISHED)
            first["diagnostics"][0]["suggestions"][0]["stylesheets"].clear()
            self.assertEqual(c.validate_markup(html, PUBLISHED), expected)
            self.assertEqual(match.call_count, 1)
            c.validate_markup(html, CANDIDATE)
            self.assertEqual(match.call_count, 2)

    def test_candidate_metadata_change_fails_closed(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            original = SyntyrCatalog()
            for name in ("dist", "integrations", "site-releases"):
                (root / name).symlink_to(original.root / name, target_is_directory=True)
            (root / "metadata").mkdir()
            for name in ("components.json", "syntyr-api.json", "syntyr-contract.json"):
                shutil.copyfile(original.root / "metadata" / name, root / "metadata" / name)
            shutil.copyfile(original.root / "VERSION", root / "VERSION")
            c = SyntyrCatalog(root)
            c.validate_markup("<main></main>", CANDIDATE)
            path = root / "metadata/syntyr-contract.json"
            data = json.loads(path.read_text())
            data["source_version"] = "unexpected"
            path.write_text(json.dumps(data))
            with self.assertRaisesRegex(RuntimeError, "version differs"):
                c.validate_markup("<main></main>", CANDIDATE)

    def test_css_relocation_rejects_imports_even_when_previously_seen(self):
        link = b'<link rel="stylesheet" href="/dist/a.css">'
        files = {"dist/a.css": b"@import 'remote.css';", "one.html": link, "two.html": link}
        with self.assertRaisesRegex(ValueError, "Cannot relocate"):
            site.immutable_site_css(files)

    def test_css_relocation_checks_each_distinct_path_once(self):
        css = b".a { color: red; }"
        link = b'<link rel="stylesheet" href="/dist/a.css">'
        files = {"dist/a.css": css, "one.html": link, "two.html": link}
        with patch.object(site.hashlib, "sha256", wraps=site.hashlib.sha256) as digest:
            site.immutable_site_css(files)
            self.assertEqual(digest.call_count, 1)
        self.assertEqual(files["one.html"], files["two.html"])
        self.assertEqual(files["dist/a.css"], css)

if __name__ == "__main__":
    unittest.main()
