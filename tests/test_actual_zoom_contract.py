"""Development-only browser zoom must use real tab zoom in a fresh profile."""
from pathlib import Path
import unittest
ROOT=Path(__file__).resolve().parents[1]
class ActualZoomContract(unittest.TestCase):
    def test_manual_ci_wires_actual_browser_zoom(self):
        workflow=(ROOT/'.woodpecker/browser.yaml').read_text()
        self.assertIn('node tests/actual_zoom_browser.cjs',workflow)
        self.assertIn('event: manual',workflow)
    def test_real_zoom_isolated_profile(self):
        script=(ROOT/'tests/actual_zoom_browser.cjs').read_text()
        for token in ('chrome.tabs.setZoom','chrome.tabs.getZoom','devicePixelRatio','[1,2,4]','mkdtempSync','rmSync','127.0.0.1'):
            self.assertIn(token,script)
        self.assertNotIn('process.env.ZOOM_WORK',script)
