"""Real interruption, concurrent writer and recovery behavior."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
from scripts import registry_install as registry

ROOT = Path(__file__).resolve().parents[1]

class RegistryPublicationRecoveryTests(unittest.TestCase):
    def test_late_lock_failure_preserves_complete_new_assets_and_old_lock(self):
        with tempfile.TemporaryDirectory() as tmp:
            project=Path(tmp)
            registry.apply_install(registry.plan_install("core",project),project)
            lock=project/registry.LOCKFILE
            before=lock.read_bytes()
            plan=registry.plan_install("settings-form",project)
            with patch.object(registry,"_write_lock",side_effect=OSError("commit failed")):
                with self.assertRaises(OSError):
                    registry.apply_install(plan,project)
            self.assertEqual(lock.read_bytes(),before)
            self.assertTrue(all((project/e["path"]).read_bytes()==e["_content"].encode() for e in plan["files"]))
            registry.apply_install(registry.plan_install("settings-form",project),project)
            self.assertEqual(registry.verify_install(project),[])
            self.assertIn("settings-form",json.loads(lock.read_text())["items"])

    @unittest.skipUnless(os.name=="posix","POSIX process interruption")
    def test_real_sigkill_after_first_publication_and_explicit_recovery(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)
            child_code="""
import os,signal,sys
from pathlib import Path
from scripts import registry_install as r
p=Path(sys.argv[1]); original=os.link
def interrupt(source,target,**kwargs):
    original(source,target,**kwargs)
    if Path(target).name=='syntyr.core.css':
        os.kill(os.getpid(),signal.SIGKILL)
r.os.link=interrupt
r.apply_install(r.plan_install('settings-form',p),p)
"""
            child=subprocess.run([sys.executable,"-B","-c",child_code,tmp],cwd=ROOT,capture_output=True,timeout=10)
            self.assertEqual(child.returncode,-9,child.stderr)
            plan=registry.plan_install("settings-form",p)
            self.assertEqual(plan["files"][0]["status"],"identical")
            self.assertEqual(plan["files"][-1]["status"],"create")
            self.assertFalse((p/registry.LOCKFILE).exists())
            guard=p/".syntyr-installing"
            self.assertTrue(guard.exists())
            with self.assertRaises(registry.RegistryError):
                registry.apply_install(plan,p)
            # The operator knows this exact child is dead. Never remove a live guard.
            guard.unlink()
            registry.apply_install(registry.plan_install("settings-form",p),p)
            self.assertEqual(registry.verify_install(p),[])

    @unittest.skipUnless(os.name=="posix","POSIX subprocess")
    def test_real_competing_installer_rejected_while_guard_held(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)
            with registry._installation_guard(p):
                result=subprocess.run([sys.executable,"-B",str(ROOT/"scripts/registry_install.py"),"core","--project",tmp,"--apply"],capture_output=True,text=True,timeout=10)
                self.assertEqual(result.returncode,2,result.stderr)
                self.assertIn("Another install",result.stderr)
                self.assertFalse((p/"syntyr").exists())
            registry.apply_install(registry.plan_install("core",p),p)
            self.assertEqual(registry.verify_install(p),[])
