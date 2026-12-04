"""Generate deterministic public metadata for the standalone read-only native CLI."""
import argparse
from contextlib import redirect_stdout, redirect_stderr
from io import StringIO
from types import SimpleNamespace
import json
from pathlib import Path
import sys
import tempfile
import unicodedata

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from benchmarks.native.catalog_snapshot import snapshot
from agent_mcp.catalog import RELEASES, CANDIDATE, SyntyrCatalog, CatalogError, MAX_RESULTS
from scripts.syntyr_cli import _example_command
from scripts.registry_install import plan_install
from scripts.build_shadcn_registry import SSR_HOSTS

DEST = ROOT / "tools/html-inspector/snapshots"

def encode(data):
    return (json.dumps(data, sort_keys=True, separators=(",", ":"), ensure_ascii=False)+"\n").encode()

def command_snapshot(release):
    catalog = SyntyrCatalog()
    search = catalog.search_components("", release)
    if len(search["components"]) >= MAX_RESULTS:
        raise ValueError("Search snapshot must preserve all curated components")
    manuals = {}
    for component in search["components"]:
        name = component["name"]
        manuals[name.casefold()] = catalog.get_component(name, release)
    gallery = json.loads((ROOT / "metadata/component-gallery.v1.json").read_text())
    examples = {}
    for example in gallery["examples"]:
        name = example["id"]
        out, err = StringIO(), StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            status = _example_command(SimpleNamespace(name=name, release=release, command="show", format="json"))
        if status == 0:
            examples[name] = json.loads(out.getvalue())
        elif "is unavailable for" not in err.getvalue():
            raise ValueError(err.getvalue())
        try:
            manuals[name] = catalog.get_component(name, release)
        except CatalogError:
            if release == CANDIDATE:
                raise
    return {"search": search, "manuals": manuals, "examples": examples}


def generate():
    if unicodedata.unidata_version != "16.0.0":
        raise ValueError("Native distribution generation requires Unicode 16.0.0 (canonical Python 3.14)")
    characters = (chr(i) for i in range(0x110000) if not 0xd800 <= i <= 0xdfff)
    folds = {}
    whitespace = []
    for char in characters:
        if char.casefold() != char:
            folds[char] = char.casefold()
        if char.isspace():
            whitespace.append(char)
    outputs = {"unicode-fold.json": encode({"unicode_version": unicodedata.unidata_version,
                                           "casefold": folds, "whitespace": whitespace})}
    for release in RELEASES:
        data = snapshot(release)
        outputs[release+".json"] = encode(data)
        outputs["commands-"+release+".json"] = encode(command_snapshot(release))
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
