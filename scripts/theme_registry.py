"""Derive public theme inventories from the scoped, named CSS palette rules."""
from __future__ import annotations
import argparse
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "src/tokens.css"
PUBLISHED_ALPHA4 = ("studio", "grid", "noir")  # immutable release, not candidate inventory
RULE = re.compile(r'^\s*:where\((?:\.syn-root, )?\.syn-root\[data-syn-theme="([a-z]+)"\], \.syn-root \[data-syn-theme="\1"\]\) \{', re.M)

def named_palettes(css: str | None = None) -> tuple[str, ...]:
    source = SOURCE.read_text(encoding="utf-8") if css is None else css
    names = tuple(n for n in RULE.findall(re.sub(r'/\*.*?\*/', '', source, flags=re.S)) if n != "auto")
    if not names or len(names) != len(set(names)) or not set(PUBLISHED_ALPHA4) <= set(names):
        raise ValueError("Missing or duplicate scoped named palette")
    return names

def theme_options(names=None, *, selected=None, system_label=None, first=None, indent=""):
    names = list(named_palettes() if names is None else names)
    if first:
        names.remove(first)
        names.insert(0, first)
    options = [f'<option value="{name}"' + (' selected' if name == selected else '') + f'>{name.title()}</option>' for name in names]
    if system_label:
        options.append(f'<option value="auto">{system_label}</option>')
    return ("\n" + indent).join(options)

def replace_one(source, pattern, replacement, name):
    result, count = re.subn(pattern, lambda m: replacement(m), source, flags=re.S)
    if count != 1:
        raise ValueError(f"{name}: expected one inventory slot, found {count}")
    return result

def outputs():
    names = named_palettes()
    result = {}
    def edit(file, pattern, replacement):
        path = ROOT / file
        result[path] = replace_one(path.read_text(encoding="utf-8"), pattern, replacement, file)
    registry = {"schema_version": 1, "source": "src/tokens.css", "named": list(names),
                "published_alpha4": list(PUBLISHED_ALPHA4), "system": ["auto"],
                "auto_dark_modes": ["grid", "neutral"]}
    result[ROOT / "metadata/theme-registry.v1.json"] = json.dumps(registry, indent=2) + "\n"
    for file, selector, first, selected, system, indent in (
        ("docs/theme-editor.html","theme","grid",None,None,"                "),
        ("docs/catalog.html","catalog-theme",None,"studio",None,"              "),
        ("docs/page-builder.html","builder-theme",None,None,"System","            "),
        ("docs/form-builder.html","form-theme",None,None,None,"                "),
        ("docs/playground.html","playground-theme",None,None,"System preference","                "),
    ):
        edit(file, rf'(<select\b[^>]*\bid="{selector}"[^>]*>).*?(</select>)',
             lambda m: m[1] + "\n" + indent + theme_options(names, first=first, selected=selected, system_label=system, indent=indent) + "\n" + indent[:-2] + m[2])
    for file, variable, system, factory in (
        ("docs/page-builder-model.mjs","THEMES",True,"Object.freeze"),
        ("docs/form-builder-model.mjs","FORM_THEMES",False,"Object.freeze"),
        ("docs/playground-snippet.js","THEMES",True,"new Set"),
    ):
        values = json.dumps([*names, "auto"] if system else names)
        edit(file, rf'(\bconst {variable} = {re.escape(factory)}\()\[.*?\](\);)', lambda m: m[1]+values+m[2])
    for file, key in (
        ("examples/cms-starter/.pages.yml", "values"),
        ("examples/cms-starter/admin/config.yml", "options"),
        ("examples/cms-starter/decap/config.yml", "options"),
    ):
        edit(file, rf'({key}: \[studio, grid, noir,.*?\])', lambda m: f'{key}: ['+", ".join(names)+"]")
    edit("examples/cms-payload/SyntyrHomepage.ts", r"options: \['studio', 'grid', 'noir',.*?\]", lambda m: "options: ["+", ".join(repr(n) for n in names)+"]")
    return result

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    stale = []
    for path, expected in outputs().items():
        if not path.exists() or path.read_text(encoding="utf-8") != expected:
            stale.append(path.relative_to(ROOT))
            if not args.check:
                path.write_text(expected, encoding="utf-8")
    if args.check and stale:
        print("Stale theme inventory:", *stale, sep="\n")
        return 1
    print("Theme inventory:", len(named_palettes()), "named palettes; generated selectors and metadata")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
