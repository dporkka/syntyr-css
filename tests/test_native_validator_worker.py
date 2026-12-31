"""Exercise the real, optional persistent native worker."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from scripts import syntyr_check
from scripts.native_validator_worker import NativeWorker

@unittest.skipUnless(os.environ.get("SYNTYR_HTML_INSPECTOR") and os.name=="posix", "optional POSIX worker binary not configured")
class NativeWorkerTests(unittest.TestCase):
    def setUp(self):
        self.binary=os.environ["SYNTYR_HTML_INSPECTOR"]
        self.contract=json.loads(Path("metadata/syntyr-contract.json").read_text())

    def test_reuse_and_canonical_semantic_parity(self):
        with NativeWorker(self.binary,self.contract) as worker:
            pid=worker.process.pid
            for source in ('<html><input></html>', '<div class="syn-buton"></div>', '<input aria-label="Name">'):
                self.assertEqual(worker.diagnostics(source,semantic=True), syntyr_check.validate_html(source,self.contract,semantic=True))
                self.assertEqual(worker.process.pid,pid)
            self.assertIsNone(worker.diagnostics(Path("examples/server-rendered/django/templates/button.html").read_text()))
            self.assertEqual(worker.diagnostics("<div></div>"),[])
            process=worker.process
        self.assertIsNotNone(process.poll())

    def test_owned_worker_exit_falls_back(self):
        with NativeWorker(self.binary,self.contract) as worker:
            worker.process.kill()
            worker.process.wait(timeout=1)
            self.assertIsNone(worker.diagnostics("<html><input></html>",semantic=True))

    def test_multifile_cli_output_preserved(self):
        with tempfile.TemporaryDirectory() as d:
            files=[]
            for i,source in enumerate(('<html><input></html>','<div class="syn-buton"></div>')):
                p=Path(d)/f"{i}.html";p.write_text(source);files.append(str(p))
            cmd=[sys.executable,"scripts/syntyr_check.py","--format","json","--semantic",*files]
            base=subprocess.run(cmd,capture_output=True,text=True)
            worker=subprocess.run(cmd+["--native-worker"],capture_output=True,text=True)
            self.assertEqual((worker.returncode,worker.stdout),(base.returncode,base.stdout))
            self.assertEqual(worker.stderr.count("exact match"),2)

    def test_session_request_cap(self):
        from unittest.mock import patch
        with NativeWorker(self.binary,self.contract) as worker:
            with patch("scripts.native_validator_worker.MAX_DOCUMENTS",1):
                self.assertEqual(worker.diagnostics("<div></div>"),[])
                self.assertIsNone(worker.diagnostics("<div></div>"))

    def test_wrong_digest_and_stalled_child_fail_closed(self):
        from unittest.mock import patch
        with tempfile.TemporaryDirectory() as d:
            for name,body in (
                ("wrong-digest", 'import sys\nsys.stdin.readline()\nprint(\'{"schema_version":1,"status":"ready","contract_sha256":"wrong"}\',flush=True)\n'),
                ("stall", 'import time\ntime.sleep(30)\n'),
                ("oversized", 'import sys\nsys.stdin.readline()\nprint("x"*(3<<20),flush=True)\n'),
            ):
                p=Path(d)/name
                p.write_text("#!"+sys.executable+"\n"+body)
                p.chmod(0o700)
                with self.subTest(name=name), patch("scripts.native_validator_worker.TIMEOUT",0.5):
                    with NativeWorker(str(p), self.contract) as worker:
                        self.assertIsNone(worker.process)
                        self.assertIsNone(worker.diagnostics("<div></div>"))
