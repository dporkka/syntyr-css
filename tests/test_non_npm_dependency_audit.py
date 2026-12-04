"""Offline contract for the exact-inventory OSV pilot; no network in unit tests."""
from pathlib import Path
import tempfile
import json
import shutil
import subprocess
import unittest

from scripts.audit_non_npm_dependencies import INVENTORIES, advisories, package_inventory

ROOT = Path(__file__).resolve().parents[1]


class NonNpmAuditTest(unittest.TestCase):
    def test_inventory_has_distinct_public_ecosystems_and_pinned_versions(self):
        packages = package_inventory(ROOT)
        self.assertEqual({key[0] for key in packages}, {"crates.io", "Go", "PyPI", "Packagist", "Hex", "RubyGems"})
        self.assertIn(("PyPI", "markdown-it-py", "3.0.0"), packages)
        self.assertIn(("PyPI", "mdurl", "0.1.2"), packages)
        self.assertIn(("PyPI", "Django", "5.2.20"), packages)
        self.assertIn(("RubyGems", "actionpack", "8.1.4.1"), packages)
        self.assertIn(("RubyGems", "turbo-rails", "2.0.23"), packages)
        self.assertIn(("RubyGems", "nokogiri", "1.19.7"), packages)
        self.assertFalse(any(key[0] == "RubyGems" and "linux" in key[2] for key in packages))
        self.assertIn(("Hex", "phoenix", "1.8.17"), packages)
        self.assertIn(("Hex", "phoenix_live_view", "1.2.15"), packages)
        self.assertIn(("Hex", "lazy_html", "0.1.16"), packages)
        self.assertIn(("Packagist", "laravel/framework", "13.45.0"), packages)
        self.assertIn(("Packagist", "livewire/livewire", "4.4.11"), packages)
        self.assertIn(("Packagist", "phpunit/phpunit", "12.5.47"), packages)
        self.assertFalse(any(key[1] == "syntyr-axum-example" for key in packages))
        self.assertFalse(any(key[2].endswith("/go.mod") for key in packages))
        self.assertEqual({path for paths in packages.values() for path in paths}, set(INVENTORIES))

    @unittest.skipUnless(shutil.which("git"), "Tracked-file discovery requires optional Git")
    def test_all_tracked_non_npm_dependency_inventories_are_listed(self):
        paths = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT).decode().split("\0")
        expected = {path for path in paths if Path(path).name in ("Cargo.lock", "go.sum", "composer.lock", "mix.lock", "Gemfile.lock")
                    or Path(path).name.startswith("requirements") and path.endswith(".txt")}
        self.assertEqual(expected, set(INVENTORIES), "Review new public dependency inventory coverage")

    def test_missing_or_unpinned_inventory_refused(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            with self.assertRaises(ValueError):
                package_inventory(root)
            for relative in INVENTORIES:
                path = root / relative
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes((ROOT / relative).read_bytes())
            (root / "requirements-docs.txt").write_text("markdown-it-py>=3\n")
            with self.assertRaises(ValueError):
                package_inventory(root)

    def test_composer_inventory_rejects_non_exact_versions(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for relative in INVENTORIES:
                path = root / relative
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes((ROOT / relative).read_bytes())
            lock = root / "examples/ssr-fixtures/laravel/composer.lock"
            data = json.loads(lock.read_text())
            data["packages"][0]["version"] = "dev-main"
            lock.write_text(json.dumps(data))
            with self.assertRaises(ValueError):
                package_inventory(root)

    def test_hex_inventory_rejects_unpinned_or_nonregistry_sources(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for relative in INVENTORIES:
                path = root / relative
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes((ROOT / relative).read_bytes())
            lock = root / "examples/ssr-fixtures/phoenix/mix.lock"
            original = lock.read_text()
            for modified in (original.replace('{:hex, :phoenix, "1.8.17"', '{:git, :phoenix, "1.8.17"'),
                             original.replace('{:hex, :phoenix, "1.8.17"', '{:hex, :phoenix, "dev"'),
                             original.replace('], "hexpm", "', '], "private", "', 1)):
                lock.write_text(modified)
                with self.assertRaises(ValueError):
                    package_inventory(root)

    def test_rubygems_inventory_rejects_nonpublic_and_malformed_sources(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for relative in INVENTORIES:
                path = root / relative
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes((ROOT / relative).read_bytes())
            lock = root / "examples/ssr-fixtures/rails/Gemfile.lock"
            original = lock.read_text()
            for modified in (original.replace("https://rubygems.org/", "https://private.invalid/"),
                             original.replace("GEM\n", "GIT\n", 1),
                             original.replace("actionpack (8.1.4.1)", "actionpack (dev-main)"),
                             original.replace("PLATFORMS\n", "PATH\n", 1)):
                lock.write_text(modified)
                with self.assertRaises(ValueError):
                    package_inventory(root)

    def test_batch_preserves_coordinate_mapping_and_pagination(self):
        keys = {("Go", "public/module", "v1.2.3"): {"go.sum"}, ("PyPI", "public-lib", "1.0"): {"requirements.txt"}}
        calls = []

        def fake(queries):
            calls.append(queries)
            if len(calls) == 1:
                return {"results": [{"vulns": [{"id": "GO-1"}], "next_page_token": "next"}, {}]}
            self.assertEqual(len(queries), 1)
            self.assertEqual(queries[0]["package"]["name"], "public/module")
            self.assertEqual(queries[0]["page_token"], "next")
            return {"results": [{"vulns": [{"id": "GO-2"}, {"id": "GO-1"}]}]}

        self.assertEqual(advisories(keys, fake), {("Go", "public/module", "v1.2.3"): {"GO-1", "GO-2"}})

    def test_malformed_incomplete_or_repeated_page_response_fails_closed(self):
        keys = {("PyPI", "public-lib", "1.0"): {"requirements.txt"}}
        for payload in ({}, {"results": []}, {"results": [{"error": "failure"}]},
                        {"results": [{"vulns": [{}]}]}, {"results": [{"next_page_token": "again"}]}):
            with self.subTest(payload=payload), self.assertRaises(ValueError):
                advisories(keys, lambda _: payload)
        for token in (False, 0, [], {}, None, True, 1):
            with self.subTest(token=token), self.assertRaises(ValueError):
                advisories(keys, lambda _: {"results": [{"next_page_token": token}]})
        self.assertEqual(advisories(keys, lambda _: {"results": [{}]}), {})
        self.assertEqual(advisories(keys, lambda _: {"results": [{"next_page_token": ""}]}), {})

    def test_woodpecker_pilot_runs_offline_contract_then_live_scan(self):
        workflow = (ROOT / ".woodpecker/non-npm-security.yaml").read_text()
        self.assertIn("event: manual", workflow)
        self.assertIn("event: tag", workflow)
        test = "      - python3 -m unittest discover -s tests -p test_non_npm_dependency_audit.py -v"
        scan = "      - python3 scripts/audit_non_npm_dependencies.py"
        install = "apt-get install -y --no-install-recommends git"
        self.assertLess(workflow.index(install), workflow.index(test))
        self.assertLess(workflow.index(test), workflow.index(scan))
        self.assertNotIn("|| true", workflow)


if __name__ == "__main__":
    unittest.main()
