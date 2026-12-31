"""Report authored catalog translations and fail on stale source fingerprints."""
from pathlib import Path
import json
import hashlib

ROOT = Path(__file__).resolve().parents[1]
def load_packs():
    return json.loads((ROOT / "metadata/catalog-locales.json").read_text(encoding="utf-8"))

def source_items():
    items = {}
    for path, key, prefix in (("component-gallery.v1.json", "examples", ""),
                              ("section-composer.v1.json", "sections", "block-title-")):
        for item in json.loads((ROOT / "metadata" / path).read_text(encoding="utf-8"))[key]:
            items[prefix+item["id"]] = {k:item[k] for k in ("title","description")}
    return items

def fingerprint(item):
    return hashlib.sha256(json.dumps(item, ensure_ascii=False, sort_keys=True,
                                     separators=(",",":")).encode()).hexdigest()

def coverage(packs, items):
    report = {}
    option_keys = set(packs["pt-BR"]["options"])
    for code, pack in packs.items():
        if set(pack["options"]) != option_keys or not all(isinstance(v,str) and v.strip() for v in pack["options"].values()):
            raise ValueError(f"Incomplete option translations: {code}")
        entries = pack["items"]
        revisions = pack["revisions"]
        if set(entries) != set(revisions):
            raise ValueError(f"Translation revision coverage mismatch: {code}")
        for key, pair in entries.items():
            if key not in items or revisions[key] != fingerprint(items[key]):
                raise ValueError(f"Stale catalog translation: {code}/{key}")
            if len(pair) != 2 or not all(isinstance(value,str) and value.strip() for value in pair):
                raise ValueError(f"Invalid catalog translation: {code}/{key}")
        for field, count in (("labels",8),("placeholders",2),("empty",2)):
            if len(pack[field]) != count or not all(isinstance(v,str) and v.strip() for v in pack[field]):
                raise ValueError(f"Incomplete controls: {code}/{field}")
        report[code] = {"translated":len(entries),"total":len(items),
                        "missing":sorted(set(items)-set(entries))}
    return report

if __name__ == "__main__":
    print(json.dumps(coverage(load_packs(),source_items()),ensure_ascii=False,indent=2))
