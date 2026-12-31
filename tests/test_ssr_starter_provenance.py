"""Archive provenance must compare bytes to independently selected Git source."""
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
import zipfile

from scripts.export_ssr_starter import ROOT, HOSTS, export_starter
from scripts.ssr_starter_provenance import verify_archive


class StarterProvenanceTests(unittest.TestCase):
    def setUp(self):
        self.commit = subprocess.check_output(
            ["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()

    def test_all_four_canonical_archives_bound_to_exact_commit(self):
        with tempfile.TemporaryDirectory() as work:
            for host in HOSTS:
                archive = Path(work) / f"{host}.zip"
                export_starter(host, archive)
                receipt = verify_archive(ROOT, host, archive, self.commit)
                self.assertEqual(receipt["commit"], self.commit)
                self.assertEqual(receipt["framework"], host)
                self.assertEqual(receipt["artifact"]["bytes"], archive.stat().st_size)
                self.assertEqual(receipt["trust"], "unsigned-source-verification")

    def test_forged_manifest_and_extra_members_are_rejected(self):
        with tempfile.TemporaryDirectory() as work:
            archive = Path(work) / "django.zip"
            export_starter("django", archive)
            with zipfile.ZipFile(archive) as z:
                files = {name: z.read(name) for name in z.namelist()}
            files["fixture/urls.py"] += b"\n# hostile alteration\n"
            import hashlib
            manifest = json.loads(files["manifest.json"])
            manifest["files"]["fixture/urls.py"] = hashlib.sha256(files["fixture/urls.py"]).hexdigest()
            files["manifest.json"] = (json.dumps(manifest, sort_keys=True, indent=2)+"\n").encode()
            with zipfile.ZipFile(archive, "w") as z:
                for name, data in files.items():
                    z.writestr(name, data)
            with self.assertRaises(ValueError):
                verify_archive(ROOT, "django", archive, self.commit)
            archive.unlink()
            export_starter("django", archive)
            with zipfile.ZipFile(archive, "a") as z:
                z.writestr("../outside", b"unexpected")
            with self.assertRaises(ValueError):
                verify_archive(ROOT, "django", archive, self.commit)

    def test_rejects_non_exact_ref_wrong_host_and_symlink(self):
        with tempfile.TemporaryDirectory() as work:
            archive = Path(work) / "django.zip"
            export_starter("django", archive)
            for host, commit in (("django", "HEAD"), ("rails", self.commit)):
                with self.assertRaises(ValueError):
                    verify_archive(ROOT, host, archive, commit)
            link = Path(work) / "link.zip"
            link.symlink_to(archive)
            with self.assertRaises(ValueError):
                verify_archive(ROOT, "django", link, self.commit)
