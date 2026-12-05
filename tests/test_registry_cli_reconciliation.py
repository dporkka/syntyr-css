import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from scripts.registry_install import plan_install, apply_install, verify_install, RegistryError

CLI = Path(__file__).resolve().parents[1] / "scripts/syntyr_cli.py"

class RegistryCliReconciliationTests(unittest.TestCase):
    def run_cli(self, *args):
        return subprocess.run([sys.executable, str(CLI), *args], capture_output=True, text=True)

    def test_list_and_preview_are_read_only(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)
            result = self.run_cli("list", "--category", "css", "--format", "json")
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn("core", [row["name"] for row in json.loads(result.stdout)])
            result = self.run_cli("add", "core", "--project", tmp, "--format", "json")
            self.assertEqual(result.returncode, 0, result.stderr)
            report = json.loads(result.stdout)
            self.assertFalse(report["applied"])
            self.assertTrue(all("_content" not in row for row in report["files"]))
            self.assertEqual(list(p.iterdir()), [])

    def test_local_install_list_excludes_shadcn_only_runtime(self):
        for category in ("all", "css"):
            with self.subTest(category=category):
                result = self.run_cli("list", "--category", category, "--format", "json")
                self.assertEqual(result.returncode, 0, result.stderr)
                names = [row["name"] for row in json.loads(result.stdout)]
                self.assertIn("core", names)
                self.assertNotIn("react-primitives", names)

    def test_explicit_ssr_apply_and_verify_detect_drift(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)
            args = ("add", "livewire-form", "--project", tmp, "--format", "json", "--apply")
            result = self.run_cli(*args)
            self.assertNotEqual(result.returncode, 0)
            self.assertEqual(list(p.iterdir()), [])
            result = self.run_cli(*args, "--host", "livewire")
            self.assertEqual(result.returncode, 0, result.stderr)
            report = json.loads(result.stdout)
            self.assertTrue(report["applied"])
            lock = json.loads((p / "syntyr.lock.json").read_text())
            native = next(name for name in lock["files"] if name.startswith("syntyr/server/"))
            result = self.run_cli("verify", "--project", tmp, "--format", "json")
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertEqual(json.loads(result.stdout)["diagnostics"], [])
            (p / native).write_text("local change")
            result = self.run_cli("verify", "--project", tmp, "--format", "json")
            self.assertEqual(result.returncode, 1, result.stderr)
            self.assertEqual(json.loads(result.stdout)["diagnostics"][0]["code"], "modified-file")

    def test_existing_guard_does_not_touch_files(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)
            plan = plan_install("core", p)
            guard = p / ".syntyr-installing"
            guard.write_text("other writer")
            with self.assertRaises(RegistryError):
                apply_install(plan, p)
            self.assertEqual(list(p.iterdir()), [guard])
            self.assertEqual(guard.read_text(), "other writer")

    def test_native_lock_rejects_wrong_host_and_existing_drift(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)
            apply_install(plan_install("livewire-form", p, host="livewire"), p)
            self.assertEqual(verify_install(p), [])
            lock = (p / "syntyr.lock.json").read_bytes()
            target = next(p / name for name in json.loads(lock)["files"] if name.startswith("syntyr/server/"))
            target.write_text("consumer change")
            with self.assertRaises(RegistryError):
                apply_install(plan_install("recipes", p), p)
            self.assertEqual((p / "syntyr.lock.json").read_bytes(), lock)
            self.assertEqual(target.read_text(), "consumer change")
            self.assertFalse((p / ".syntyr-installing").exists())

    def test_lock_publication_failure_preserves_previous_files(self):
        from unittest.mock import patch
        from scripts import registry_install as registry
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)
            apply_install(plan_install("core", p), p)
            lock = (p / "syntyr.lock.json").read_bytes()
            existing = {name: (p / name).read_bytes() for name in json.loads(lock)["files"]}
            plan = plan_install("settings-form", p)
            with patch.object(registry, "_write_lock", side_effect=OSError("disk full")):
                with self.assertRaises(OSError):
                    apply_install(plan, p)
            self.assertEqual((p / "syntyr.lock.json").read_bytes(), lock)
            self.assertTrue(all((p / name).read_bytes() == content for name, content in existing.items()))
            self.assertTrue((p / "syntyr/blocks/settings-form.html").exists())
            self.assertFalse((p / ".syntyr-installing").exists())

    def test_failed_commit_never_deletes_replacement_or_complete_assets(self):
        from unittest.mock import patch
        from scripts import registry_install as registry
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)
            target = p / "syntyr/css/syntyr.core.css"
            def replace_then_fail(*args):
                replacement = p / "replacement"
                replacement.write_bytes(target.read_bytes())
                replacement.replace(target)
                raise OSError("concurrent replacement")
            with patch.object(registry, "_write_lock", side_effect=replace_then_fail):
                with self.assertRaises(OSError):
                    apply_install(plan_install("core", p), p)
            self.assertTrue(target.is_file())
            self.assertTrue((p / "syntyr/LICENSE").exists())
            self.assertFalse((p / "syntyr.lock.json").exists())

    def test_mutated_plan_digest_rejected_before_asset_writes(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)
            plan = plan_install("core", p)
            plan["files"][0]["_content"] += "modified"
            with self.assertRaises(RegistryError):
                apply_install(plan, p)
            self.assertEqual(list(p.iterdir()), [])

    def test_server_category_does_not_misclassify_native_recipes_as_css(self):
        server = self.run_cli("list", "--category", "server", "--format", "json")
        css = self.run_cli("list", "--category", "css", "--format", "json")
        self.assertEqual(server.returncode, 0, server.stderr)
        self.assertIn("livewire-form", [row["name"] for row in json.loads(server.stdout)])
        self.assertNotIn("livewire-form", [row["name"] for row in json.loads(css.stdout)])
