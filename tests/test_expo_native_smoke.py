"""Contract tests for Syntyr's opt-in Expo native integration smoke fixture."""
import json
import os
import shutil
import sys
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "examples/expo-native-smoke"


class ExpoNativeSmokeTest(unittest.TestCase):
    def test_fixture_uses_official_expo_sdk_with_no_native_core_dependency(self):
        package = json.loads((FIXTURE / "package.json").read_text())
        self.assertTrue(package["private"])
        self.assertTrue(package["dependencies"]["expo"].startswith("~58."))
        self.assertTrue(package["dependencies"]["react-native"].startswith("0.88."))
        for name in ("sync", "typecheck", "test", "export:android", "export:ios"):
            self.assertIn(name, package["scripts"])
        core = json.loads((ROOT / "package.json").read_text())
        self.assertNotIn("expo", core.get("dependencies", {}))
        self.assertNotIn("react-native", core.get("dependencies", {}))
        self.assertNotIn("jest", core.get("devDependencies", {}))

    def test_expo_lock_avoids_minimatch_globparts_dos_range(self):
        """GHSA-g3hv-75wg-m249 affects minimatch 7.x through 11.0.0."""
        package = json.loads((FIXTURE / "package.json").read_text())
        lock = json.loads((FIXTURE / "package-lock.json").read_text())
        self.assertIn("minimatch", package.get("overrides", {}),
                      "Pin an explicitly vetted minimatch override for Expo tooling")
        affected = []
        for name, meta in lock["packages"].items():
            if not name.endswith("/node_modules/minimatch") and name != "node_modules/minimatch":
                continue
            version = tuple(int(n) for n in meta["version"].split(".")[:3])
            if (7, 0, 0) <= version < (11, 0, 1):
                affected.append((name, meta["version"]))
        self.assertEqual(affected, [], f"GHSA-g3hv-75wg-m249 in lock: {affected}")

    def test_expo_lock_avoids_glob_cancellation_range(self):
        """GHSA-3g3m-2fjr-6pw4 affects glob 9.0.0 through 14.0.1."""
        lock = json.loads((FIXTURE / "package-lock.json").read_text())
        affected = []
        for name, meta in lock["packages"].items():
            if name.rsplit("/", 1)[-1] != "glob":
                continue
            version = tuple(int(n) for n in meta["version"].split(".")[:3])
            if (9, 0, 0) <= version < (14, 0, 2):
                affected.append((name, meta["version"]))
        self.assertEqual(affected, [], f"GHSA-3g3m-2fjr-6pw4 in lock: {affected}")

    def test_expo_lock_avoids_cross_spawn_and_glob_ignore_advisories(self):
        lock = json.loads((FIXTURE / "package-lock.json").read_text())
        ranges = {"cross-spawn": (((0, 0, 0), (6, 0, 7)), ((7, 0, 0), (7, 1, 0))),
                  "glob": (((13, 0, 5), (14, 0, 6)),)}
        affected = []
        for path, meta in lock["packages"].items():
            name = path.rsplit("/", 1)[-1]
            if name not in ranges:
                continue
            version = tuple(int(n) for n in meta["version"].split(".")[:3])
            if any(lo <= version < hi for lo, hi in ranges[name]):
                affected.append((path, meta["version"]))
        self.assertEqual(affected, [], "GHSA-ghv9-86vm-4v8m / GHSA-qxr8-q827-836c")

    def test_cross_spawn_advisory_range_boundaries(self):
        cases = {"5.0.0": True, "6.0.6": True, "6.0.7": False,
                 "7.0.0": True, "7.0.6": True, "7.1.0": False}
        with tempfile.TemporaryDirectory() as temp:
            fixture = Path(temp)
            for version, vulnerable in cases.items():
                with self.subTest(version=version), patch(__name__ + ".FIXTURE", fixture):
                    (fixture / "package-lock.json").write_text(json.dumps({
                        "packages": {"node_modules/example/node_modules/cross-spawn": {"version": version}}
                    }))
                    if vulnerable:
                        with self.assertRaises(AssertionError):
                            self.test_expo_lock_avoids_cross_spawn_and_glob_ignore_advisories()
                    else:
                        self.test_expo_lock_avoids_cross_spawn_and_glob_ignore_advisories()

    @unittest.skipUnless(shutil.which("node"), "Node is optional; Expo sync requires Node")
    def test_source_sync_reuses_exact_canonical_adapter(self):
        with tempfile.TemporaryDirectory() as temp:
            node = shutil.which("node")
            self.assertIsNotNone(node)
            result = subprocess.run(
                [node, str(FIXTURE / "scripts/sync-adapter.mjs"), "--output", temp],
                cwd=FIXTURE, capture_output=True, text=True, timeout=30,
            )
            self.assertEqual(result.returncode, 0, result.stderr)
            target = Path(temp)
            for file in ("tokens.ts", "styles.ts"):
                self.assertEqual(
                    (target / file).read_bytes(),
                    (ROOT / "integrations/react-native" / file).read_bytes(),
                )
            source = (ROOT / "examples/react-native/App.tsx").read_text()
            rewritten = source.replace("../../integrations/react-native/", "./")
            self.assertEqual((target / "App.tsx").read_text(), rewritten)

    def test_python_only_checkout_runs_core_contract_checks_without_node_or_git(self):
        # The optional Expo test must not break the Python-only Syntyr core suite.
        with tempfile.TemporaryDirectory() as empty_path:
            env = dict(os.environ, PATH=empty_path)
            result = subprocess.run(
                [sys.executable, "-m", "unittest", "discover", "-s", "tests",
                 "-p", "test_expo_native_smoke.py", "-v",
                 "-k", "test_source_sync_reuses_exact_canonical_adapter",
                 "-k", "test_fixture_has_native_interaction_tests_and_platform_exports",
                 "-k", "test_fixture_uses_official_expo_sdk_with_no_native_core_dependency"],
                cwd=ROOT, env=env, capture_output=True, text=True, timeout=30,
            )
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assertIn("skipped", result.stderr)

    def test_fixture_has_native_interaction_tests_and_platform_exports(self):
        test = (FIXTURE / "App.test.tsx").read_text()
        for fragment in ("fireEvent.press", "fireEvent.changeText", "getByLabelText",
                         "getByRole", "Submitted 1 time(s)"):
            with self.subTest(fragment=fragment):
                self.assertIn(fragment, test)
        package = json.loads((FIXTURE / "package.json").read_text())
        self.assertIn("--platform android", package["scripts"]["export:android"])
        self.assertIn("--platform ios", package["scripts"]["export:ios"])
        self.assertTrue((FIXTURE / "package-lock.json").is_file())
        # Verify npm ci's committed lock contract without requiring Git or Node
        # in Syntyr's Python-only quality gate.
        lock = json.loads((FIXTURE / "package-lock.json").read_text())
        self.assertGreaterEqual(lock["lockfileVersion"], 3)
        self.assertEqual(lock["packages"][""]["dependencies"], package["dependencies"])
        self.assertEqual(lock["packages"][""]["devDependencies"], package["devDependencies"])
        self.assertTrue((FIXTURE / "tsconfig.json").is_file())
        self.assertTrue((FIXTURE / "index.ts").is_file())
        self.assertTrue((FIXTURE / "README.md").is_file())
        self.assertTrue((FIXTURE / ".gitignore").is_file())


if __name__ == "__main__":
    unittest.main()
