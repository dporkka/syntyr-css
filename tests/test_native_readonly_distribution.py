"""Run the standalone binary away from the checkout and compare native plans."""
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from scripts.registry_install import plan_install, apply_install, RegistryError
from agent_mcp.catalog import SyntyrCatalog, CANDIDATE, PUBLISHED
from benchmarks.native.build_distribution import generate, DEST

class NativeDistributionSnapshotTests(unittest.TestCase):
    def test_embedded_metadata_matches_canonical_sources(self):
        self.assertEqual({p.name:p.read_bytes() for p in DEST.glob("*.json")},generate())

@unittest.skipUnless(os.environ.get("SYNTYR_HTML_INSPECTOR"),"optional native binary")
class NativeReadOnlyDistributionTests(unittest.TestCase):
    def setUp(self):
        self.binary=Path(os.environ["SYNTYR_HTML_INSPECTOR"]).absolute()

    def invoke(self, cwd, *args):
        return subprocess.run([str(self.binary),"--native-cli",*args], cwd=cwd, capture_output=True,timeout=5)

    def expected(self, item, host, project):
        plan=plan_install(item,project,host=host)
        return {**plan,"applied":False,"files":[{k:v for k,v in e.items() if k!="_content"} for e in plan["files"]]}

    def test_all_supported_plans_match_without_source_checkout(self):
        index=json.loads((DEST/"plans.json").read_text())
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/"not-created"
            for name,item in index["items"].items():
                with self.subTest(item=name):
                    result=self.invoke(tmp,"plan",name,item["host"],str(p))
                    self.assertEqual(result.returncode,0,result.stderr)
                    self.assertEqual(json.loads(result.stdout),self.expected(name,item["host"],p))
            self.assertEqual(list(Path(tmp).iterdir()),[])

    def test_existing_assets_and_conflicts_match(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)
            for name,host in [("core","html"),("livewire-form","livewire")]:
                apply_install(plan_install(name,p,host=host),p)
                result=self.invoke(tmp,"plan",name,host,tmp)
                self.assertEqual(result.returncode,0,result.stderr)
                self.assertEqual(json.loads(result.stdout),self.expected(name,host,p))
            target=p/"syntyr/css/syntyr.core.css"
            target.write_bytes(b"consumer override")
            result=self.invoke(tmp,"plan","core","html",tmp)
            self.assertEqual(json.loads(result.stdout),self.expected("core","html",p))
            self.assertEqual(target.read_bytes(),b"consumer override")

    def test_wrong_host_and_nonfile_and_invalid_name_fail_closed(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)
            for args in [("plan","livewire-form","html",tmp),("plan","../private","html",tmp),
                         ("plan","core","react",tmp),("resolve",PUBLISHED,"core","html")]:
                result=self.invoke(tmp,*args)
                self.assertNotEqual(result.returncode,0)
                self.assertEqual(result.stdout,b"")
            (p/"syntyr").write_text("not directory")
            self.assertNotEqual(self.invoke(tmp,"plan","core","html",tmp).returncode,0)

    def test_embedded_lookup_and_resolution_match_canonical(self):
        catalog=SyntyrCatalog()
        with tempfile.TemporaryDirectory() as tmp:
            for release in (PUBLISHED,CANDIDATE):
                result=self.invoke(tmp,"lookup",release,"syn-root")
                self.assertEqual(json.loads(result.stdout),catalog.lookup_api("syn-root",release))
            result=self.invoke(tmp,"resolve",CANDIDATE,"livewire-form","livewire")
            self.assertEqual(json.loads(result.stdout),catalog.resolve_registry("livewire-form",CANDIDATE,"livewire"))
