"""Qualification runner preserves caller-relative explicit tool paths."""
from pathlib import Path
import unittest
from scripts.qualify_static_editorial import resolve_executable


class StaticEditorialQualificationTests(unittest.TestCase):
    def test_resolve_only_explicit_paths(self):
        self.assertEqual(resolve_executable("zola"), "zola")
        self.assertEqual(resolve_executable("./tools/zola"), str(Path("./tools/zola").resolve()))
        self.assertEqual(resolve_executable("../tools/zola"), str(Path("../tools/zola").resolve()))
        self.assertEqual(resolve_executable("/usr/bin/zola"), str(Path("/usr/bin/zola").resolve()))
