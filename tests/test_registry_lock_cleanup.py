import unittest
from pathlib import Path
import tempfile
from unittest.mock import patch
from scripts.registry_install import apply_install, plan_install, verify_install

class LockCleanupTest(unittest.TestCase):
    def test_post_commit_temp_cleanup_failure_does_not_rollback_assets(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)
            unlink = Path.unlink
            def fail_cleanup(path, *args, **kwargs):
                if path.name.startswith(".syntyr-lock-"):
                    raise OSError("temporary lock cleanup failed")
                return unlink(path,*args,**kwargs)
            with patch.object(Path,"unlink",fail_cleanup):
                apply_install(plan_install("core",p),p)
            self.assertEqual(verify_install(p), [])
            self.assertTrue((p / "syntyr.lock.json").is_file())
if __name__ == "__main__":
    unittest.main()
