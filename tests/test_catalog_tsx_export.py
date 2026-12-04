"""Public candidate-only catalog TSX exporter contract."""
import json
import os
import shutil
import tempfile
from pathlib import Path
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
CLI = ROOT / "scripts/export_catalog_tsx.py"
RELEASE = "0.3.0-alpha.5"

class CatalogTsxTests(unittest.TestCase):
    def run_cli(self, *args):
        return subprocess.run([sys.executable, str(CLI), *args], cwd=ROOT,
                              capture_output=True, text=True)

    def test_catalog_list_and_every_exact_id(self):
        entries = json.loads((ROOT / "metadata/component-gallery.v1.json").read_text())["examples"]
        result = self.run_cli("--release", RELEASE, "--list")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(json.loads(result.stdout), [e["id"] for e in entries])
        for e in entries:
            result = self.run_cli("--release", RELEASE, e["id"])
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn("export default function CatalogExample()", result.stdout)
            self.assertIn(", ".join(e["required_stylesheets"]), result.stdout)
            self.assertNotIn("dangerouslySetInnerHTML", result.stdout)
            self.assertNotIn("<script", result.stdout)
        sample = entries[0]["id"]
        self.assertEqual(self.run_cli("--release", RELEASE, sample).stdout,
                         self.run_cli("--release", RELEASE, sample).stdout)

    def test_candidate_only_fail_closed(self):
        for args in [( "catalog-buttons-title",),
                     ("--release", "0.3.0-alpha.4", "catalog-buttons-title"),
                     ("--release", RELEASE, "../private"),
                     ("--release", RELEASE, "catalog-nonexistent-title")]:
            result = self.run_cli(*args)
            self.assertNotEqual(result.returncode, 0)
            self.assertEqual(result.stdout, "")

    def test_native_form_props_and_literal_text(self):
        result = self.run_cli("--release", RELEASE, "catalog-forms-title")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("htmlFor=", result.stdout)
        self.assertIn("className=", result.stdout)
        self.assertNotIn("onChange=", result.stdout)

    def test_all_catalog_tsx_semantic_types_when_optional_react_is_installed(self):
        from scripts.export_catalog_tsx import examples, export_example
        modules = Path(os.environ.get("SYNTYR_REACT_NODE_MODULES",
                                      ROOT / "packages/react/node_modules")).resolve()
        tsc = modules / "typescript/bin/tsc"
        if not tsc.is_file() or not shutil.which("node"):
            self.skipTest("Optional React/TypeScript consumer dependencies unavailable")
        with tempfile.TemporaryDirectory(prefix="syntyr-catalog-tsx-") as directory:
            fixture = Path(directory)
            (fixture / "node_modules").symlink_to(modules, target_is_directory=True)
            for e in examples(RELEASE):
                (fixture / (e["id"] + ".tsx")).write_text(
                    export_example(e["id"], RELEASE), encoding="utf-8")
            result = subprocess.run(["node", str(tsc), "--noEmit", "--strict",
                                     "--skipLibCheck", "--jsx", "react-jsx",
                                     "--module", "NodeNext", "--moduleResolution", "NodeNext",
                                     "--target", "ES2022", *map(str, sorted(fixture.glob("*.tsx")))],
                                    capture_output=True, text=True, timeout=90)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_parser_rejects_unsupported_markup(self):
        from scripts.export_catalog_tsx import render_fragment, ExportError
        for html in ['<script>alert(1)</script>', '<div onclick="alert(1)">x</div>',
                     '<a href="javascript:alert(1)">x</a>', '<div style="background:url(https://evil.test)">x</div>',
                     '<div><span></div>', '<div foo="x">x</div>', '<iframe src="x"></iframe>']:
            with self.subTest(html=html), self.assertRaises(ExportError):
                render_fragment(html)
        self.assertIn('{"{unsafe} <tag>"}', render_fragment('<p>{unsafe} &lt;tag&gt;</p>'))

if __name__ == "__main__":
    unittest.main()
