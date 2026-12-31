"""Offline native archive packaging, license and relocation regression."""
import hashlib
import json
from pathlib import Path
import tempfile
import unittest
from zipfile import ZipFile

from scripts.package_native_cli import write_archive

class NativeCLIPackageTests(unittest.TestCase):
    def test_archive_deterministic_modes_and_digest(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            files={"syntyr-native":(b"binary",0o755),"LICENSE":(b"license",0o644),
                   "licenses/example/LICENSE":(b"dependency",0o644)}
            a,b=root/"a.zip",root/"b.zip"
            for target in (a,b):
                write_archive(target,files,{"target":"linux/amd64","candidate":"test"})
            self.assertEqual(a.read_bytes(),b.read_bytes())
            with ZipFile(a) as archive:
                manifest=json.loads(archive.read("manifest.json"))
                self.assertEqual(manifest["files"]["syntyr-native"]["sha256"],hashlib.sha256(b"binary").hexdigest())
                self.assertEqual(archive.getinfo("syntyr-native").external_attr>>16 & 0o777,0o755)
                self.assertEqual(archive.getinfo("LICENSE").external_attr>>16 & 0o777,0o644)
            with self.assertRaises(FileExistsError):
                write_archive(a,files,{})
    def test_refuse_traversal_and_reserved_manifest(self):
        with tempfile.TemporaryDirectory() as tmp:
            for name in ("../escape","/absolute","a/../b","manifest.json","a\\b"):
                with self.subTest(name=name):
                    with self.assertRaises(ValueError):
                        write_archive(Path(tmp)/"bad.zip",{name:(b"bad",0o644)},{})
            self.assertEqual(list(Path(tmp).iterdir()),[])
