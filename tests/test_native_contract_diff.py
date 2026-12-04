import copy
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from scripts.contract_diff import compare_contracts

@unittest.skipUnless(os.environ.get("SYNTYR_HTML_INSPECTOR"),"optional native binary")
class NativeContractDiffTests(unittest.TestCase):
    def invoke(self,*args,**kwargs):
        return subprocess.run([os.environ["SYNTYR_HTML_INSPECTOR"],"--native-cli","diff",*args],capture_output=True,timeout=5,**kwargs)

    def test_contract_changes_and_gate_match_python(self):
        before=json.loads(Path("metadata/syntyr-contract.json").read_text())
        after=copy.deepcopy(before)
        after["classes"].pop()
        after["tokens"].pop()
        after["themes"].append("new-theme")
        after["attributes"]["data-syn-theme"].pop()
        after["source_version"]="candidate-next"
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/"new.json"
            for changed in (before,after):
                p.write_text(json.dumps(changed))
                report=compare_contracts(before,changed)
                r=self.invoke("-",str(p),"--fail-on-breaking",input=json.dumps(before).encode())
                self.assertEqual(r.returncode,int(report["breaking"]),r.stderr)
                self.assertEqual(json.loads(r.stdout),report)

    def test_reject_malformed_and_duplicate_keys(self):
        before=json.loads(Path("metadata/syntyr-contract.json").read_text())
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/"contract.json"
            p.write_text(json.dumps(before))
            for invalid in ('{"schema_version":1,"schema_version":1}', '{"schema_version":true}',
                            json.dumps({**before,"themes":None}), json.dumps({**before,"themes":["a","a"]}),
                            json.dumps({**before,"classes":[{"name":"x","stylesheets":["not-declared"]}]})):
                r=self.invoke("-",str(p),input=invalid.encode())
                self.assertEqual(r.returncode,2)
                self.assertEqual(r.stdout,b"")
