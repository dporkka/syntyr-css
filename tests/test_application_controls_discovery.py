import json
from pathlib import Path
import subprocess
import sys
import unittest
from agent_mcp.catalog import CANDIDATE, PUBLISHED, SyntyrCatalog
from scripts.package_release import FILES
ROOT = Path(__file__).resolve().parents[1]

class ApplicationControlsDiscovery(unittest.TestCase):
    def test_cli_returns_exact_mcp_recipe(self):
        cli = [sys.executable, "scripts/syntyr_agent.py", "interactions", "--release", CANDIDATE, "--contract", "tabs", "--json"]
        result = subprocess.run(cli, cwd=ROOT, capture_output=True, text=True, check=True)
        self.assertEqual(json.loads(result.stdout), SyntyrCatalog().get_interaction_recipes("tabs", CANDIDATE))
        cli[cli.index(CANDIDATE)] = PUBLISHED
        rejected = subprocess.run(cli, cwd=ROOT, capture_output=True, text=True)
        self.assertNotEqual(rejected.returncode, 0)
        self.assertIn("unavailable", json.loads(rejected.stdout)["error"])
    def test_opt_in_source_is_public_but_not_core_runtime(self):
        pkg = json.loads((ROOT / "package.json").read_text())
        self.assertEqual(pkg["exports"]["./controls.mjs"], "./integrations/headless/controls.mjs")
        self.assertIn("integrations/headless/controls.mjs", FILES)
        self.assertIn("examples/application-controls.html", FILES)
        self.assertNotIn("controls.mjs", (ROOT / "dist/syntyr.core.css").read_text())
        self.assertNotIn("dependencies", pkg)
