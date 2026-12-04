"""React source distribution is explicit, optional and byte-identical."""
import hashlib
import json
from pathlib import Path
import tempfile
import unittest

from scripts.build_shadcn_registry import generate, DEFAULT_REGISTRY_URL
from scripts.build_cloudflare_site import source_files
from scripts.registry_install import plan_install, RegistryError

ROOT = Path(__file__).resolve().parents[1]
SOURCE = "packages/react/src/index.tsx"


class ReactExportTests(unittest.TestCase):
    def test_registry_uses_existing_typed_source_and_css_dependency(self):
        output = generate()
        item = json.loads(output["r/react-primitives.json"])
        source = (ROOT / SOURCE).read_bytes()
        self.assertEqual(item["files"][0]["content"].encode(), source)
        self.assertEqual(item["files"][0]["target"], "~/syntyr/react/primitives.tsx")
        self.assertEqual(item["meta"]["fileDigests"]["~/syntyr/react/primitives.tsx"],
                         hashlib.sha256(source).hexdigest())
        self.assertEqual(item["registryDependencies"], [DEFAULT_REGISTRY_URL + "/core.json"])
        self.assertEqual(item["dependencies"], [])
        self.assertEqual(item["meta"]["framework"], "react")
        self.assertTrue(item["meta"]["runtimeJavaScript"])
        self.assertEqual(item["files"][-1]["content"], (ROOT / "LICENSE").read_text())

    def test_public_download_only_exposes_reviewed_source(self):
        files = source_files()
        self.assertEqual(files[SOURCE], (ROOT / SOURCE).read_bytes())
        self.assertIn("registry/r/react-primitives.json", files)
        self.assertFalse(any(p.startswith("packages/react/") and p != SOURCE for p in files))

    def test_universal_local_installer_does_not_silently_install_react(self):
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaisesRegex(RegistryError, "runtime"):
                plan_install("react-primitives", Path(tmp))
            self.assertFalse((Path(tmp) / "syntyr").exists())
