"""Public copy-owned SSR exports: host, license, lifecycle and installer parity."""
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import tempfile
import unittest

from agent_mcp.catalog import CANDIDATE, PUBLISHED, CatalogError, SyntyrCatalog
from scripts.build_shadcn_registry import generate
from scripts.registry_install import RegistryError, apply_install, plan_install

ROOT = Path(__file__).resolve().parents[1]
TARGETS = {
    "livewire-form": ("livewire", "blade", "host-managed", "server"),
    "liveview-form": ("liveview", "heex", "host-managed", "server"),
    "laravel-blade-search": ("blade", "blade", "native", None),
    "rails-hotwire-search": ("hotwire", "erb", "progressive", "server"),
    "go-templ-search": ("templ", "templ", "native", None),
    "go-html-template-components": ("go-html-template", "gohtml", "native", None),
    "django-search": ("django", "django", "native", None),
}


class SSRRegistryTests(unittest.TestCase):
    def test_catalog_selector_covers_exact_registry_recipe_ids(self):
        class Parser(HTMLParser):
            active = False
            choices = set()

            def handle_starttag(self, tag, attrs):
                attrs = dict(attrs)
                if tag == "select" and attrs.get("id") == "catalog-ssr-recipe":
                    self.active = True
                elif tag == "option" and self.active:
                    self.choices.add(attrs["value"])

            def handle_endtag(self, tag):
                if tag == "select":
                    self.active = False

        parser = Parser()
        parser.feed((ROOT / "docs/catalog.html").read_text())
        self.assertEqual(parser.choices, set(TARGETS))

    def test_source_recipes_have_explicit_host_and_lifecycle_contracts(self):
        generated = generate()
        for name, (host, fmt, lifecycle, bridge) in TARGETS.items():
            with self.subTest(name=name):
                item = json.loads(generated[f"r/{name}.json"])
                meta = item["meta"]
                self.assertEqual(meta["framework"], host)
                self.assertEqual(meta["templateFormat"], fmt)
                self.assertEqual(meta["lifecycle"], lifecycle)
                self.assertEqual(meta["qualification"], "source-recipe")
                self.assertEqual(meta["source"], "MIT source candidate")
                self.assertIs(meta["runtimeJavaScript"], False)
                self.assertEqual(item["dependencies"], [])
                self.assertEqual(item["files"][-1]["target"], "~/syntyr/LICENSE")
                self.assertEqual([url.rsplit("/", 1)[-1] for url in item["registryDependencies"]],
                                 ["core.json"] + ([bridge + ".json"] if bridge else []))
                for entry in item["files"][:-1]:
                    self.assertTrue(entry["target"].startswith("~/syntyr/server/" + host + "/"))
                    self.assertEqual(entry["content"], (ROOT / entry["path"]).read_text())
                    self.assertNotIn("<script", entry["content"].lower())

    def test_mcp_resolves_native_recipe_only_for_explicit_matching_host(self):
        catalog = SyntyrCatalog()
        for name, (host, fmt, lifecycle, bridge) in TARGETS.items():
            with self.subTest(name=name):
                with self.assertRaises(CatalogError):
                    catalog.resolve_registry(name, CANDIDATE)
                with self.assertRaises(CatalogError):
                    catalog.resolve_registry(name, CANDIDATE, "react")
                result = catalog.resolve_registry(name, CANDIDATE, host)
                self.assertEqual(result["order"], ["core"] + ([bridge] if bridge else []) + [name])
                self.assertEqual(result["items"][-1]["host"], host)
                self.assertEqual(result["items"][-1]["lifecycle"], lifecycle)
                self.assertEqual(result["items"][-1]["template_format"], fmt)
                self.assertNotIn("content", result["items"][-1])
                with self.assertRaises(CatalogError):
                    catalog.resolve_registry(name, PUBLISHED, host)

    def test_local_install_is_explicit_and_never_writes_to_application_paths(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            with self.assertRaises(RegistryError):
                plan_install("livewire-form", root)
            self.assertFalse((root / "syntyr").exists())
            plan = plan_install("livewire-form", root, host="livewire")
            self.assertFalse((root / "syntyr").exists())
            self.assertTrue(all(entry["path"].startswith("syntyr/") for entry in plan["files"]))
            apply_install(plan, root)
            self.assertTrue((root / "syntyr/server/livewire/livewire.blade.php").is_file())
            self.assertTrue((root / "syntyr/css/syntyr.server.css").is_file())
            self.assertTrue(all(entry["status"] == "identical" for entry in
                                plan_install("livewire-form", root, host="livewire")["files"]))

    def test_native_source_cannot_be_replaced_with_self_consistent_forged_digest(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            fake = root / "registry" / "r"
            fake.mkdir(parents=True)
            generated = generate()
            for name in ("core", "server", "livewire-form"):
                (fake / (name + ".json")).write_bytes(generated[f"r/{name}.json"])
            item = json.loads(generated["r/livewire-form.json"])
            entry = item["files"][0]
            entry["content"] = "<?php /* forged source */ ?>"
            item["meta"]["fileDigests"][entry["target"]] = hashlib.sha256(entry["content"].encode()).hexdigest()
            (fake / "livewire-form.json").write_text(json.dumps(item))
            with self.assertRaises(RegistryError):
                plan_install("livewire-form", root / "project", registry_root=fake.parent, host="livewire")
            self.assertFalse((root / "project").exists())

    def test_installer_rejects_host_mismatch_and_spoofed_native_targets(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            with self.assertRaises(RegistryError):
                plan_install("liveview-form", root, host="livewire")
            fake = root / "registry" / "r"
            fake.mkdir(parents=True)
            item = json.loads(generate()["r/livewire-form.json"])
            item["meta"]["framework"] = "blade"
            (fake / "livewire-form.json").write_text(json.dumps(item))
            with self.assertRaises(RegistryError):
                plan_install("livewire-form", root / "project", registry_root=fake.parent, host="blade")
            self.assertFalse((root / "project").exists())


if __name__ == "__main__":
    unittest.main()
