import hashlib
import io
import json
from pathlib import Path
import unittest
import zipfile

from scripts.export_go import build_archive, describe, GoExportError
from agent_mcp.catalog import SyntyrCatalog, CatalogError, CANDIDATE, PUBLISHED

ROOT = Path(__file__).resolve().parents[1]


class GoExportTests(unittest.TestCase):
    def test_both_renderers_copy_canonical_sources_and_embed_exact_core(self):
        for target, example, source in (
            ("stdlib", "server-components-go", "templates/components.html"),
            ("templ", "server-components-templ", "components.templ"),
        ):
            with self.subTest(target=target):
                archive = build_archive(target, CANDIDATE)
                self.assertEqual(archive, build_archive(target, CANDIDATE))
                with zipfile.ZipFile(io.BytesIO(archive)) as z:
                    names = set(z.namelist())
                    self.assertEqual(z.read(source), (ROOT / "examples" / example / source).read_bytes())
                    self.assertEqual(z.read("assets/syntyr.core.css"), (ROOT / "dist/syntyr.core.css").read_bytes())
                    self.assertEqual(z.read("LICENSE"), (ROOT / "LICENSE").read_bytes())
                    self.assertIn(b"//go:embed assets/syntyr.core.css", z.read("embedded_assets.go"))
                    manifest = json.loads(z.read("manifest.json"))
                    self.assertEqual(manifest, describe(target, CANDIDATE))
                    self.assertEqual(manifest["optional_adapters"],
                                     ["datastar-core-v1.0.5"] if target == "templ" else [])
                    if target == "templ":
                        for name in ("datastar.go", "datastar.templ", "datastar_test.go"):
                            self.assertEqual(z.read(name), (ROOT / "examples" / example / name).read_bytes())
                        self.assertFalse(any(name.endswith(".js") for name in names))
                    self.assertEqual(manifest["license"], "MIT")
                    self.assertEqual(manifest["release_status"], "unreleased_candidate")
                    self.assertEqual(names, set(manifest["files"]) | {"manifest.json"})
                    for name, digest in manifest["files"].items():
                        self.assertEqual(hashlib.sha256(z.read(name)).hexdigest(), digest)
                    self.assertFalse(any(name.startswith(("business/", "agent_mcp/")) or ".." in name.split("/") for name in names))

    def test_published_unknown_and_path_inputs_fail_closed(self):
        for target, release in (("stdlib", PUBLISHED), ("../private", CANDIDATE),
                                ("templ", "latest"), ("pro", CANDIDATE)):
            with self.subTest(target=target, release=release):
                with self.assertRaises(GoExportError):
                    build_archive(target, release)

    def test_mcp_metadata_matches_cli_manifest_without_source_or_paths_from_caller(self):
        catalog = SyntyrCatalog()
        self.assertEqual(catalog.get_go_export("templ", CANDIDATE), describe("templ", CANDIDATE))
        with self.assertRaises(CatalogError):
            catalog.get_go_export("templ", PUBLISHED)
        with self.assertRaises(CatalogError):
            catalog.get_go_export("../private", CANDIDATE)


if __name__ == "__main__":
    unittest.main()
