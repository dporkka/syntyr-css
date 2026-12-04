"""Detect known mounted destination directories before any asset is published."""
import os
from pathlib import Path
from types import SimpleNamespace
import tempfile
import unittest
from unittest.mock import patch
from scripts import registry_install as r

class RegistryMountPreflightTests(unittest.TestCase):
    def test_detect_existing_cross_device_parent_before_publishing(self):
        with tempfile.TemporaryDirectory() as tmp:
            project=Path(tmp)
            mounted=project/"syntyr/blocks"
            mounted.mkdir(parents=True)
            plan=r.plan_install("settings-form",project)
            original=Path.stat
            def stat(p,*args,**kwargs):
                result=original(p,*args,**kwargs)
                if p==mounted:
                    return SimpleNamespace(st_mode=result.st_mode,st_dev=result.st_dev+1,st_ino=result.st_ino)
                return result
            with patch.object(Path,"stat",stat):
                with self.assertRaisesRegex(r.RegistryError,"share the project staging filesystem"):
                    r.apply_install(plan,project)
            self.assertFalse((project/"syntyr/css/syntyr.core.css").exists())
            self.assertFalse((project/r.LOCKFILE).exists())
            self.assertFalse((project/".syntyr-installing").exists())
