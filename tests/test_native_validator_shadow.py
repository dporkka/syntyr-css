"""Optional native shadow validation must never change canonical diagnostics."""
import unittest
from pathlib import Path
from unittest.mock import patch
import json
import os
import subprocess
import sys
from scripts import syntyr_check
from scripts import native_validator_shadow as shadow

class NativeShadowTests(unittest.TestCase):
    def test_absent_configuration_uses_canonical(self):
        expected=[{"code":"example"}]
        self.assertIs(shadow.verify_native("x", {}, expected, executable=""), expected)

    def test_native_mismatch_and_process_failure_preserve_python(self):
        expected=[{"code":"example"}]
        for result in ([], None):
            with patch.object(shadow, "_native_diagnostics", return_value=result):
                self.assertEqual(shadow.verify_native("x", {}, expected, executable="/trusted/inspector"), expected)

    def test_matching_native_result_preserves_python(self):
        expected=[{"code":"example"}]
        with patch.object(shadow, "_native_diagnostics", return_value=expected.copy()) as run:
            self.assertIs(shadow.verify_native("x", {}, expected, executable="/trusted/inspector", semantic=True), expected)
            self.assertTrue(run.call_args.kwargs["semantic"])

    def test_real_native_binary_when_configured(self):
        import os
        binary=os.environ.get("SYNTYR_HTML_INSPECTOR")
        if not binary: self.skipTest("optional native inspector not configured")
        contract=json.loads(Path("metadata/syntyr-contract.json").read_text())
        source='<html><input class="syn-buton" id="q"><input id="q"></html>'
        expected=syntyr_check.validate_html(source,contract,semantic=True)
        self.assertEqual(shadow._native_diagnostics(source,contract,executable=binary,semantic=True),expected)

    def test_cli_shadow_and_fallback_preserve_json_and_exit_status(self):
        binary=os.environ.get("SYNTYR_HTML_INSPECTOR")
        if not binary: self.skipTest("optional native inspector not configured")
        command=[sys.executable, "scripts/syntyr_check.py", "--semantic", "--format", "json", "-"]
        for source, status in (
            ('<html><input class="syn-buton" id="q"><input id="q"></html>', "exact match"),
            (Path('examples/server-rendered/django/templates/button.html').read_text(), "deferred or unavailable"),
        ):
            baseline=subprocess.run(command, input=source, text=True, capture_output=True)
            native=subprocess.run(command+["--native-shadow"], input=source, text=True, capture_output=True)
            self.assertEqual(native.returncode,baseline.returncode)
            self.assertEqual(native.stdout,baseline.stdout)
            self.assertIn(status,native.stderr)
