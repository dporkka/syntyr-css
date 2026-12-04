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
    for doc in docs:
        doc["expected"] = validate_html(doc["html"], contract, design=doc.get("design",False), semantic=doc.get("semantic",False))
    contract["attribute_order"] = list(contract["attributes"])
    return {"contract": contract, "docs": docs}

if __name__ == "__main__":
    print(json.dumps(corpus(), sort_keys=True))
