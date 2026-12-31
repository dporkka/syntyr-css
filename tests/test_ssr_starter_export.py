"""Deterministic, isolated source-only starter contracts."""
import hashlib
import json
from pathlib import Path
import tempfile
import unittest
import zipfile

from scripts.export_ssr_starter import ROOT, HOSTS, export_starter


class StarterExportTests(unittest.TestCase):
    def test_each_host_reproducible_exact_source_and_lock(self):
        locks = {"django":"requirements.txt", "laravel":"composer.lock",
                 "phoenix":"mix.lock", "rails":"Gemfile.lock"}
        with tempfile.TemporaryDirectory() as work:
            for host, lock in locks.items():
                with self.subTest(host=host):
                    one, two = (Path(work) / f"{host}-{i}.zip" for i in (1,2))
                    export_starter(host, one)
                    export_starter(host, two)
                    self.assertEqual(one.read_bytes(), two.read_bytes())
                    with zipfile.ZipFile(one) as archive:
                        names = archive.namelist()
                        self.assertEqual(names, sorted(set(names)))
                        self.assertEqual(archive.read("fixture/"+lock), (ROOT/"examples/ssr-fixtures"/host/lock).read_bytes())
                        self.assertEqual(archive.read("source/dist/syntyr.core.css"), (ROOT/"dist/syntyr.core.css").read_bytes())
                        manifest = json.loads(archive.read("manifest.json"))
                        self.assertEqual(manifest["framework"], host)
                        self.assertEqual(set(manifest["files"]), set(names)-{"manifest.json"})
                        for name, digest in manifest["files"].items():
                            self.assertEqual(hashlib.sha256(archive.read(name)).hexdigest(), digest)
                        self.assertTrue(all(not name.startswith("/") and ".." not in Path(name).parts for name in names))
                        self.assertTrue(all(info.date_time == (1980,1,1,0,0,0) for info in archive.infolist()))
                        self.assertFalse(any("/vendor/" in name or "/node_modules/" in name or "/.env" in name for name in names))

    def test_refuses_unknown_host_and_existing_destination(self):
        with tempfile.TemporaryDirectory() as work:
            output = Path(work)/"out.zip"
            with self.assertRaises(ValueError):
                export_starter("../../private", output)
            self.assertFalse(output.exists())
            output.write_bytes(b"existing")
            with self.assertRaises(FileExistsError):
                export_starter("django", output)
            self.assertEqual(output.read_bytes(), b"existing")
            output.unlink()
            output.symlink_to(Path(work)/"missing")
            with self.assertRaises(FileExistsError):
                export_starter("django", output)

    def test_fixture_inventory_matches_reviewed_tracked_sources(self):
        import subprocess
        for host, spec in HOSTS.items():
            tracked = subprocess.check_output(["git","ls-files",f"examples/ssr-fixtures/{host}"],cwd=ROOT,text=True).splitlines()
            self.assertEqual(set(spec["fixture"]), {str(Path(p).relative_to(f"examples/ssr-fixtures/{host}")) for p in tracked})

    def test_opt_in_ci_is_manual_and_uses_pinned_runtime_images(self):
        workflow = (ROOT/".woodpecker/native-ssr.yaml").read_text()
        self.assertIn("  - event: manual", workflow)
        self.assertNotIn("event: pull_request", workflow)
        self.assertNotIn("event: push", workflow)
        self.assertNotIn("secrets:", workflow)
        self.assertNotIn("privileged:", workflow)
        self.assertNotIn("|| true", workflow)
        self.assertEqual(workflow.count("@sha256:"),4)
        for command in ("django test test_native", "sh qualify.sh", "MIX_ENV=test mix test", "bundle exec ruby test/native_test.rb"):
            self.assertIn(command,workflow)
