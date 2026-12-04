"""Generate an offline, canonical Python diagnostic oracle for Go experiments."""
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from scripts.syntyr_check import validate_html

def corpus():
    contract = json.loads((ROOT / "metadata/syntyr-contract.json").read_text())
    docs = []
    for path in sorted((ROOT / "examples").rglob("*.html")):
        html = path.read_text(encoding="utf-8")
        if len(html) <= 20000:
            docs.append({"name": str(path.relative_to(ROOT)), "html": html})
        if len(docs) == 100:
            break
    cases = {
        "unicode-position": "é🙂\n  <i class='syn-buton'></i>",
        "unclosed": "<html><main class='syn-root'><div class='syn-button'>",
        "unmatched-close": "<html><main class='syn-root'></aside><b class='syn-button'></b></main>",
        "duplicate-attribute": "<div class='syn-root' class='syn-buton'></div>",
        "literal-template": "<main class='{{ css }}'><i class='syn-buton'></i></main>",
        "raw-script": "<script>const a = \"<i class='syn-buton'>\";</script>",
        "textarea-markup": "<textarea><i class='syn-buton'></i></textarea>",
        "title-markup": "<title><i class='syn-buton'></i></title>",
        "entity": "<i class='syn-but&#116;on'></i>",
        "template-inert": "<html><template><i class='syn-button'></i></template></html>",
        "invalid-attribute": "<main data-syn-theme='wrong' data-syn-density='tiny'></main>",
        "relative-link": "<link rel='stylesheet' href='/v/0.3/syntyr.core.css?v=2'><div class='syn-pipeline'></div>",
        "encoded-link": "<link rel='stylesheet' href='/dist/syntyr%2Ecore.css'><div class='syn-pipeline'></div>",
        "django-link": "<link rel='stylesheet' href=\"{% static 'css/syntyr.core.css' %}\"><main class='syn-root'></main>",
        "crlf": "<html>\r\n<main class='syn-buton'>\r\n</main>",
        "unterminated": "<div class='syn-buton'",
        "missing-variant": "<button class='syn-button--primary'>Go</button>",
        "missing-label": "<html><input type='text'></html>",
    }
    docs.extend({"name": "edge/" + k, "html": v} for k,v in cases.items())
    docs.extend([
        {"name": "design/missing-variant", "html": "<button class='syn-button--primary'>Go</button>", "design": True},
        {"name": "design/conflicting-frames", "html": "<div class='syn-frame syn-frame--bevel syn-frame--notch'></div>", "design": True},
        {"name": "design/dynamic", "html": "<div class='{{ classes }}'></div>", "design": True},
        {"name": "semantic/missing-label", "html": "<html><input type='text'></html>", "semantic": True},
        {"name": "semantic/duplicate-id", "html": "<html><div id='x'></div><div id='x'></div></html>", "semantic": True},
    ])
    semantic_cases = {
        "labels": '<form><label>Search<input></label><label for="q">Q</label><select id="q"></select><textarea title="Notes"></textarea></form>',
        "wrong-label": '<html><label for="card">Card</label><div id="card"></div><label for="missing">Missing</label><input id="q"></html>',
        "hidden": '<html><section hidden><input popovertarget="missing"><input type="image"></section></html>',
        "native-targets": '<html><input list="missing"><input list="ordinary"><div id="ordinary"></div><button popovertarget="ordinary"></button><button commandfor="ordinary" command="SHOW-MODAL"></button></html>',
        "valid-targets": '<html><input aria-label="Q" list="items"><datalist id="items"></datalist><button popovertarget="panel"></button><div id="panel" popover></div><button commandfor="modal" command="show-modal"></button><dialog id="modal"></dialog></html>',
        "aria": '<html><input aria-labelledby="missing other" aria-describedby="missing"><p id="other">Other</p></html>',
        "summary": '<details><div><summary>Wrong</summary></div></details><summary>Wrong</summary>',
        "table": '<table><tr aria-selected="true"><th>Column</th></tr></table><table role="grid" aria-label="Grid"><tr aria-selected="true"><td>Row</td></tr></table>',
        "template": '<html><template><input id="duplicate"><input id="duplicate"></template><input id="{{ field_id }}"><input type="hidden"></html>',
        "native-names": '<input type="button" value="Add"><input type="image" alt="Save"><input type="reset"><input type="submit"><input type="button" title=" ">',
        "custom-label": '<html><label for="widget">Widget</label><custom-control id="widget"></custom-control><label for="hidden">Hidden</label><input id="hidden" type="hidden"></html>',
        "combined": '<html><input class="syn-buton" data-syn-theme="bad" id="q"><input id="q"></html>',
        "fragment": '<button popovertarget="outside"></button><label for="outside">Label</label>',
    }
    docs.extend({"name": "semantic/"+k, "html": h, "semantic": True} for k,h in semantic_cases.items())
    # Reproducible typo and semantic adversaries, not generated expectations.
    import random
    rng = random.Random(20261204)
    classes = sorted(c["name"] for c in contract["classes"] if len(c["name"]) > 5)
    for i, name in enumerate(rng.sample(classes, min(40, len(classes)))):
        pos = rng.randrange(4, len(name))
        typo = name[:pos] + "z" + name[pos+1:]
        docs.append({"name": f"fuzzy/typo-{i}", "html": f'<div class="{typo}"></div>'})
    semantic_edges = {
        "nested-table": '<table><tr><td><table><tr><th>Nested</th></tr></table></td></tr></table>',
        "duplicate-target": '<html><label for="x">X</label><div id="x"></div><input id="x"></html>',
        "unmatched-scope": '<html><label><aside></bogus><input></label><input></html>',
        "self-closing": '<html><label/><input></html>',
        "hidden-and-target": '<html><section hidden><input list="none" aria-describedby="absent"></section></html>',
        "dynamic-refs": '<html><input aria-labelledby="{{ id }}" aria-describedby="{{ refs }}"></html>',
        "unicode": 'é🙂\n<html><input aria-describedby="缺"><div id="別"></div></html>',
        "same-position": '<html><input class="syn-buton" id="x" aria-describedby="y"><input id="x"></html>',
        "ordinary-duplicate": '<html><input id="old" id="new"><label for="new">Name</label></html>',
    }
    semantic_edges.update({
        "bare-contract-attribute": '<div data-syn-theme></div>',
        "bare-duplicate-contract-attribute": '<i data-syn-theme="light" data-syn-theme></i>',
        "explicit-empty-contract-attribute": '<div data-syn-theme=""></div>',
        "bare-native-targets": '<html><input list aria-label="Q"><button popovertarget commandfor></button></html>',
        "empty-native-targets": '<html><input list="" aria-label="Q"><button popovertarget="" commandfor=""></button></html>',
        "bare-selection": '<table><tr aria-selected><th>A</th></tr></table>',
        "empty-selection": '<table><tr aria-selected=""><th>A</th></tr></table>',
    })
    docs.extend({"name": "adversarial/"+k, "html": h, "semantic": True} for k,h in semantic_edges.items())
    for doc in docs:
        doc["expected"] = validate_html(doc["html"], contract, design=doc.get("design",False), semantic=doc.get("semantic",False))
    contract["attribute_order"] = list(contract["attributes"])
    return {"contract": contract, "docs": docs}

if __name__ == "__main__":
    print(json.dumps(corpus(), sort_keys=True))
