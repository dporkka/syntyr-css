"""Exact JSON parity between canonical Python discovery and native embedded commands."""
from contextlib import redirect_stdout, redirect_stderr
from io import StringIO
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from types import SimpleNamespace

from agent_mcp.catalog import CatalogError, SyntyrCatalog, RELEASES
from scripts.syntyr_cli import _example_command
from benchmarks.native.build_distribution import DEST

@unittest.skipUnless(os.environ.get("SYNTYR_HTML_INSPECTOR"),"optional native binary")
class NativeDiscoveryCommandsTests(unittest.TestCase):
    def setUp(self):
        self.binary=os.environ["SYNTYR_HTML_INSPECTOR"]
        self.catalog=SyntyrCatalog()

    def invoke(self, directory, *args):
        result=subprocess.run([self.binary,"--native-cli",*args],cwd=directory,capture_output=True,timeout=5)
        self.assertEqual(result.returncode,0,result.stderr)
        return json.loads(result.stdout)

    def test_search_and_manual_match(self):
        with tempfile.TemporaryDirectory() as tmp:
            for release in RELEASES:
                full=self.catalog.search_components("",release)
                for query in ["", "  BUTTON ", "not-real", "syn-", *[x["name"] for x in full["components"]]]:
                    with self.subTest(release=release,query=query):
                        self.assertEqual(self.invoke(tmp,"search",release,query),self.catalog.search_components(query,release))
                index=json.loads((DEST/f"commands-{release}.json").read_text())
                for name in index["manuals"]:
                    with self.subTest(release=release,name=name):
                        self.assertEqual(self.invoke(tmp,"man",release,name),self.catalog.get_component(name,release))
                for name in ("syn-root","--syn-accent"):
                    self.assertEqual(self.invoke(tmp,"man",release,name),self.catalog.lookup_api(name,release))

    def test_all_examples_and_dependencies_match(self):
        with tempfile.TemporaryDirectory() as tmp:
            for release in RELEASES:
                index=json.loads((DEST/f"commands-{release}.json").read_text())
                for name in index["examples"]:
                    for command in ("show","deps"):
                        with self.subTest(release=release,name=name,command=command):
                            out,err=StringIO(),StringIO()
                            with redirect_stdout(out),redirect_stderr(err):
                                code=_example_command(SimpleNamespace(command=command,release=release,name=name,format="json"))
                            self.assertEqual(code,0,err.getvalue())
                            self.assertEqual(self.invoke(tmp,command,release,name),json.loads(out.getvalue()))

    def test_unavailable_and_untrusted_names_fail_closed(self):
        with tempfile.TemporaryDirectory() as tmp:
            for args in [("show","0.3.0-alpha.4","catalog-breadcrumbs-title"),
                         ("man","0.3.0-alpha.4","Content list"),
                         ("deps","0.3.0-alpha.5","../README.md"),
                         ("search","0.3.0-alpha.5","x"*257)]:
                result=subprocess.run([self.binary,"--native-cli",*args],cwd=tmp,capture_output=True,timeout=5)
                self.assertNotEqual(result.returncode,0)
                self.assertEqual(result.stdout,b"")

    def test_unicode_casefold_and_python_strip(self):
        with tempfile.TemporaryDirectory() as tmp:
            for release in RELEASES:
                for query in ("ß", "ſyn", "K", "İ", "ﬃ", "Σςσ", "\u00a0BUTTON\u2003", "\x1cbutton\x1f", "𐐀", "é", "🧪"):
                    with self.subTest(release=release,query=query):
                        self.assertEqual(self.invoke(tmp,"search",release,query),self.catalog.search_components(query,release))
                for name in ("\u00a0BUTTON\u2003", "\x1cButton\x1f"):
                    self.assertEqual(self.invoke(tmp,"man",release,name),self.catalog.get_component(name,release))

    def test_catalog_ids_are_exact_not_folded_component_aliases(self):
        with tempfile.TemporaryDirectory() as tmp:
            for release in RELEASES:
                index=json.loads((DEST/f"commands-{release}.json").read_text())
                ids=[name for name in index["manuals"] if name.startswith("catalog-")]
                if release == "0.3.0-alpha.5":
                    self.assertTrue(ids)
                for name in ids:
                    self.assertEqual(self.invoke(tmp,"man",release,name),self.catalog.get_component(name,release))
                    for alias in (name.upper(), " "+name+" ", "\u00a0"+name+"\u00a0", "Catalog-"+name[8:]):
                        with self.subTest(release=release,alias=alias):
                            with self.assertRaises(CatalogError):
                                self.catalog.get_component(alias,release)
                            result=subprocess.run([self.binary,"--native-cli","man",release,alias],cwd=tmp,capture_output=True,timeout=5)
                            self.assertNotEqual(result.returncode,0)
                            self.assertEqual(result.stdout,b"")
