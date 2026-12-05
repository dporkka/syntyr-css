"""Stable missing-stylesheet hints across independent Python processes."""
import os
import subprocess
import sys
import unittest

class DeterministicDiagnosticsTests(unittest.TestCase):
    def test_equal_length_stylesheet_hints_have_lexical_tiebreak(self):
        code = """
import json
from scripts.syntyr_check import validate_html
contract = {"classes": [{"name": "syn-root", "stylesheets": ["syntyr.viz.css", "syntyr.all.css", "syntyr.css"]}], "stylesheets": ["syntyr.viz.css", "syntyr.all.css", "syntyr.css"], "attributes": {}}
print(json.dumps(validate_html('<main class="syn-root"></main>', contract, stylesheets=set()), sort_keys=True))
"""
        results = [
            subprocess.check_output([sys.executable, "-B", "-c", code],
                env={**os.environ, "PYTHONHASHSEED": str(seed)}, text=True)
            for seed in range(10)
        ]
        self.assertEqual(len(set(results)), 1)
        self.assertIn("syntyr.css, syntyr.all.css, syntyr.viz.css.", results[0])
