"""Export a digest-pinnable, public, read-only catalog snapshot for native queries."""
import argparse
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from agent_mcp.catalog import SyntyrCatalog, RELEASES, CANDIDATE
from agent_mcp.registry import _items
from scripts.build_shadcn_registry import SSR_HOSTS

def snapshot(release):
    catalog = SyntyrCatalog()
    state = catalog._catalog(release)
    return {
        "schema_version": 1,
        "release": release,
        "release_status": catalog._release(release)["release_status"],
        "entries": {name: catalog.lookup_api(name, release)["entry"]
                    for name in sorted(state["classes"] | state["tokens"])},
        "registry": _items(ROOT, release) if release == CANDIDATE else {},
        "hosts": sorted({"html", "react", *SSR_HOSTS}),
    }

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("release", choices=RELEASES)
    args = parser.parse_args()
    print(json.dumps(snapshot(args.release), sort_keys=True, separators=(",", ":")))
