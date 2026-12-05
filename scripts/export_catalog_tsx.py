"""Export reviewed public Syntyr catalog examples as copy-owned static React TSX.

No arbitrary HTML input, filesystem output, premium source, or client runtime.
The host owns stylesheet imports, assets, URL destinations, IDs and behavior.
"""
from __future__ import annotations

import argparse
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
CANDIDATE = "0.3.0-alpha.5"
ID = re.compile(r"catalog-[a-z0-9-]{1,80}\Z")
TAGS = frozenset("a abbr address article aside blockquote button caption cite code data datalist dd del details dfn dialog div dl dt em fieldset figcaption figure footer form h2 h3 header hgroup img input ins kbd label legend li mark meter nav ol option output p picture pre progress search section select small source span strong summary table tbody td textarea tfoot th thead time tr ul".split())
VOID = frozenset(("img", "input", "source"))
BOOLEAN = frozenset(("autofocus", "checked", "disabled", "open", "required"))
ATTRS = frozenset("action alt aria-busy aria-current aria-describedby aria-hidden aria-label aria-labelledby autocomplete autofocus checked class command commandfor data-syn-featured data-syn-icon-motion datetime dir disabled for height high href id inputmode list loading low max maxlength media method min name open optimum pattern placeholder popover popovertarget popovertargetaction rel required role rows scope src srcset style tabindex title type value width".split())
ALIASES = {"class":"className", "for":"htmlFor", "autofocus":"autoFocus", "datetime":"dateTime",
           "inputmode":"inputMode", "tabindex":"tabIndex", "srcset":"srcSet", "commandfor":"commandFor",
           "popovertarget":"popoverTarget", "popovertargetaction":"popoverTargetAction",
           "autocomplete":"autoComplete", "maxlength":"maxLength"}
NUMERIC = frozenset(("maxlength","tabindex","rows","high","low","optimum"))
CSS = frozenset("align-self backdrop-filter background box-shadow color display grid-area grid-template-columns height min-block-size min-height object-fit overflow padding width z-index".split())

class ExportError(ValueError):
    pass

def literal(value):
    return json.dumps(value, ensure_ascii=True)

def style_object(value):
    result = {}
    for declaration in value.split(";"):
        if not declaration.strip():
            continue
        name, sep, content = declaration.partition(":")
        name, content = name.strip(), content.strip()
        if (not sep or not content or not (name in CSS or re.fullmatch(r"--syn-[a-z0-9-]+", name))
                or not re.fullmatch(r"[A-Za-z0-9#(),.% +/\-]+", content)
                or re.search(r"url\s*\(|expression\s*\(", content, re.I)):
            raise ExportError("Unsupported catalog CSS declaration")
        key = name if name.startswith("--") else re.sub(r"-([a-z])", lambda m: m[1].upper(), name)
        if key in result:
            raise ExportError("Duplicate catalog CSS declaration")
        result[key] = content
    return result

def attribute(tag, name, value):
    if name not in ATTRS:
        raise ExportError("Unsupported catalog attribute: " + name)
    key = ALIASES.get(name, name)
    if name in BOOLEAN:
        if value is not None and value.lower() not in ("", name):
            raise ExportError("Invalid native boolean attribute")
        return ("defaultChecked" if name == "checked" and tag == "input" else key) + "={true}"
    value = "" if value is None else value
    if name == "data-syn-icon-motion" and (tag != "span" or value not in ("start", "end", "up", "down", "rotate")):
        raise ExportError("Unsupported action icon motion")
    if name in ("href","src","srcset","action"):
        if re.search(r"[\x00-\x20\\]", value) or value.startswith("//"):
            raise ExportError("Unsupported catalog URL")
        parts = urlsplit(value)
        if parts.scheme not in ("", "https", "mailto", "tel"):
            raise ExportError("Unsupported catalog URL scheme")
        if name != "href" and parts.scheme:
            raise ExportError("Only local catalog asset and action URLs are supported")
    # React 19.2's DOM type declarations omit the native Invoker Commands
    # attributes. A narrowly validated spread keeps real native attributes
    # without augmenting host types or casting the entire element to any.
    if name == "commandfor":
        if not re.fullmatch(r"[A-Za-z][A-Za-z0-9_-]*", value):
            raise ExportError("Invalid native command target")
        return "{...{commandFor:" + literal(value) + "}}"
    if name == "command":
        if value != "show-modal":
            raise ExportError("Unsupported native command")
        return "{...{command:" + literal(value) + "}}"
    if name == "style":
        return "style={" + literal(style_object(value)) + " as CSSProperties}"
    if name == "value" and tag in ("input","select"):
        key = "defaultValue"
    if name in NUMERIC:
        if not re.fullmatch(r"-?\d+", value):
            raise ExportError("Invalid numeric catalog attribute")
        return key + "={" + str(int(value)) + "}"
    return key + "={" + literal(value) + "}"

class Fragment(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.stack = []
        self.textarea = None

    def handle_starttag(self, tag, attrs):
        if tag not in TAGS or self.textarea is not None:
            raise ExportError("Unsupported catalog element: " + tag)
        if len({n for n, _ in attrs}) != len(attrs):
            raise ExportError("Duplicate catalog attribute")
        prop = "".join(" " + attribute(tag,n,v) for n,v in attrs)
        if tag == "textarea":
            self.textarea = (prop, [])
        elif tag in VOID:
            self.parts.append("<" + tag + prop + " />")
        else:
            self.parts.append("<" + tag + prop + ">")
            self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        if tag not in VOID:
            raise ExportError("Unexpected self-closing element")
        self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag):
        if self.textarea is not None:
            if tag != "textarea":
                raise ExportError("Unexpected textarea close")
            prop, text = self.textarea
            self.parts.append("<textarea" + prop + " defaultValue={" + literal("".join(text)) + "} />")
            self.textarea = None
            return
        if not self.stack or self.stack.pop() != tag:
            raise ExportError("Unbalanced canonical catalog markup")
        self.parts.append("</" + tag + ">")

    def handle_data(self, data):
        if self.textarea is not None:
            self.textarea[1].append(data)
        elif data:
            self.parts.append("{" + literal(data) + "}")

    def handle_decl(self, decl):
        raise ExportError("Unexpected document declaration")

    def handle_pi(self, data):
        raise ExportError("Unexpected processing instruction")

def render_fragment(html):
    if not isinstance(html, str) or len(html) > 100_000:
        raise ExportError("Invalid catalog fragment size")
    parser = Fragment()
    parser.feed(html)
    parser.close()
    if parser.stack or parser.textarea is not None:
        raise ExportError("Unbalanced canonical catalog fragment")
    return "".join(parser.parts)

def examples(release):
    if release != CANDIDATE:
        raise ExportError("Explicit public source candidate release required")
    path = ROOT / "metadata/component-gallery.v1.json"
    if path.is_symlink() or not path.resolve().is_relative_to(ROOT.resolve()) or path.stat().st_size > 1_000_000:
        raise ExportError("Invalid public manifest source")
    manifest = json.loads(path.read_bytes())
    if manifest.get("schema_version") != 1 or manifest.get("source_version") != release:
        raise ExportError("Unexpected public manifest version")
    rows = manifest["examples"]
    ids = [e["id"] for e in rows]
    if len(ids) != len(set(ids)) or any(not ID.fullmatch(i) for i in ids):
        raise ExportError("Invalid public catalog identities")
    return rows

def export_example(ident, release):
    if not ID.fullmatch(ident):
        raise ExportError("Invalid public catalog identifier")
    item = next((row for row in examples(release) if row["id"] == ident), None)
    if item is None:
        raise ExportError("Unknown public catalog identifier")
    modules = item["required_stylesheets"]
    if not modules or any(not re.fullmatch(r"syntyr\.[a-z0-9-]+\.css", m) or not (ROOT/"dist"/m).is_file() for m in modules):
        raise ExportError("Invalid public stylesheet metadata")
    markup = render_fragment(item["html"])
    return ("// MIT public source candidate " + release + ": " + ident + "\n"
            "// Load local stylesheets in order: " + ", ".join(modules) + "\n"
            "// Host owns assets, destinations, IDs, native form actions and optional behavior.\n"
            + ("import type { CSSProperties } from 'react';\n" if " as CSSProperties}" in markup else "")
            + "export default function CatalogExample() {\n  return <>" + markup + "</>;\n}\n")

def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--release", required=True)
    cli.add_argument("--list", action="store_true", help="List exact public catalog IDs as JSON")
    cli.add_argument("ident", nargs="?")
    args = cli.parse_args()
    if args.list == (args.ident is not None):
        cli.error("Choose --list or one exact catalog identifier")
    try:
        print(json.dumps([e["id"] for e in examples(args.release)]) if args.list
              else export_example(args.ident,args.release), end="\n" if args.list else "")
    except (ExportError, OSError, KeyError, TypeError, json.JSONDecodeError) as err:
        cli.exit(2, f"Catalog export refused: {err}\n")

if __name__ == "__main__":
    main()
