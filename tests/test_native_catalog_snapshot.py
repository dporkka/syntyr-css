"""Real optional native catalog lookup and public dependency resolution parity."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import unittest
from unittest.mock import patch
from agent_mcp.catalog import SyntyrCatalog, RELEASES, CANDIDATE, PUBLISHED
from agent_mcp import registry
from benchmarks.native.catalog_snapshot import snapshot

@unittest.skipUnless(os.environ.get("SYNTYR_HTML_INSPECTOR"), "optional native inspector not configured")
class NativeCatalogSnapshotTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.catalog = SyntyrCatalog()
        cls.snapshots = {release: snapshot(release) for release in RELEASES}
        cls.raw = {r: json.dumps(s, sort_keys=True, separators=(",", ":")).encode()
                   for r,s in cls.snapshots.items()}
        cls.binary = os.environ["SYNTYR_HTML_INSPECTOR"]

    def invoke(self, release, *args, raw=None, digest=None):
        if raw is None:
            raw = self.raw[release]
        digest = digest or hashlib.sha256(raw).hexdigest()
        return subprocess.run([self.binary, "--catalog-query", release, digest, *args],
                              input=raw, capture_output=True, timeout=3)

    def test_lookup_parity_for_both_releases(self):
        for release in RELEASES:
            names=sorted(self.snapshots[release]["entries"])
            for name in names:
                with self.subTest(release=release, name=name):
                    result=self.invoke(release,"lookup",name)
                    self.assertEqual(result.returncode,0,result.stderr)
                    self.assertEqual(json.loads(result.stdout),self.catalog.lookup_api(name,release))

    def test_all_registry_items_resolve_identically(self):
        items=self.snapshots[CANDIDATE]["registry"]
        # Canonical resolver traverses the same generated public snapshot; no
        # repeated registry generation, no mocking of dependency resolution.
        with patch.object(registry,"_items",return_value=items):
            for name,item in items.items():
                with self.subTest(name=name):
                    result=self.invoke(CANDIDATE,"resolve",name,item["host"])
                    self.assertEqual(result.returncode,0,result.stderr)
                    self.assertEqual(json.loads(result.stdout),self.catalog.resolve_registry(name,CANDIDATE,item["host"]))

    def test_native_host_release_and_snapshot_digest_fail_closed(self):
        requests=[
            self.invoke(CANDIDATE,"resolve","livewire-form","html"),
            self.invoke(PUBLISHED,"resolve","core","html"),
            self.invoke(CANDIDATE,"lookup","syn-root",digest="0"*64),
            self.invoke(PUBLISHED,"lookup","syn-root",raw=self.raw[CANDIDATE]),
            self.invoke(CANDIDATE,"resolve","../private","html"),
        ]
        for result in requests:
            self.assertNotEqual(result.returncode,0)
            self.assertEqual(result.stdout,b"")
