"""Generate deterministic public metadata for the standalone read-only native CLI."""
import argparse
import json
from pathlib import Path
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from benchmarks.native.catalog_snapshot import snapshot
from agent_mcp.catalog import RELEASES, CANDIDATE
from scripts.registry_install import plan_install
from scripts.build_shadcn_registry import SSR_HOSTS

DEST = ROOT / "tools/html-inspector/snapshots"

def encode(data):
    return (json.dumps(data, sort_keys=True, separators=(",", ":"), ensure_ascii=False)+"\n").encode()

def generate():
    outputs = {}
    for release in RELEASES:
        data = snapshot(release)
        outputs[release+".json"] = encode(data)
        if release == CANDIDATE:
            plans = {}
            with tempfile.TemporaryDirectory() as tmp:
                for name, item in sorted(data["registry"].items()):
                    if item["host"] not in {"html", *SSR_HOSTS}:
                        continue
                    plan = plan_install(name, Path(tmp), host=item["host"])
                    plans[name] = {"host":item["host"],"files":[
                        {key: entry[key] for key in ("path","sha256","bytes")}
                        for entry in plan["files"]]}
            outputs["plans.json"] = encode({"version":CANDIDATE,"items":plans})
    return outputs

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check",action="store_true")
    args=parser.parse_args()
    outputs=generate()
    if args.check:
        if not DEST.is_dir() or {p.name:p.read_bytes() for p in DEST.glob("*.json")}!=outputs:
            parser.exit(1,"Native distribution snapshot drift\n")
    else:
        DEST.mkdir(parents=True,exist_ok=True)
        for name,data in outputs.items():
            (DEST/name).write_bytes(data)
    return 0

if __name__=="__main__":
    raise SystemExit(main())
