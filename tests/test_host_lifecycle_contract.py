"""The optional framework lifecycle matrix is reproducible and never a consumer dependency."""
from pathlib import Path
import unittest
ROOT = Path(__file__).resolve().parents[1]
class HostLifecycleContract(unittest.TestCase):
    def test_manual_pipeline_runs_locked_fixture(self):
        workflow = (ROOT / ".woodpecker/browser.yaml").read_text()
        self.assertIn("tests/fixtures/host-lifecycle/qualify.sh", workflow)
        self.assertIn("npm ci --prefix examples/react-vite --ignore-scripts", workflow)
        self.assertIn("tests/fixtures/host-lifecycle/build-go.sh", workflow)
        self.assertIn("SYNTYR_GO_BINARY=", workflow)
    def test_runtime_digest_and_explicit_cleanup(self):
        fixture = ROOT / "tests/fixtures/host-lifecycle"
        matrix = (fixture / "host-matrix.cjs").read_text()
        self.assertIn("7380e0344b7f937d80ad70ededa1c28578173157ee4748be1850991491d911fd", matrix)
        self.assertNotIn("/home/", matrix)
        self.assertIn("api.destroy()", (fixture / "react.tsx").read_text())
        self.assertIn("htmx:beforeCleanupElement", (fixture / "hosts.mjs").read_text())
        self.assertIn("network", (fixture / "README.md").read_text())
