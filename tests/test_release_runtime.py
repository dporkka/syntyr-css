"""Keep the hosted build runtime aligned with the native distribution contract."""
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]


class ReleaseRuntimeTests(unittest.TestCase):
    def test_pages_pins_canonical_python_series(self):
        version = (ROOT / ".python-version").read_text().strip()
        self.assertRegex(version, r"^3\.14\.\d+$")
        self.assertIn(version, (ROOT / "docs/cloudflare-hosting.md").read_text())
        self.assertIn("Unicode 16.0.0", (ROOT / "docs/cloudflare-hosting.md").read_text())
        self.assertIn("Python 3.14", (ROOT / "README.md").read_text())

    def test_go_security_scan_remains_fail_closed(self):
        workflow = (ROOT / ".woodpecker/html-inspector.yaml").read_text()
        lines = [line.strip() for line in workflow.splitlines() if "govulncheck@" in line]
        self.assertEqual(len(lines), 1)
        self.assertRegex(lines[0], r"^- go run golang\.org/x/vuln/cmd/govulncheck@v\d+\.\d+\.\d+ \./\.\.\.$")
        self.assertNotRegex(workflow, r"(?m)^\s*failure:\s*ignore")
