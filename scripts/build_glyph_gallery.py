"""Regenerate the script-free glyph gallery from its canonical editor catalog."""
from pathlib import Path
from html import escape
import argparse
import json
import re

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "examples/glyph-presets.json"
GALLERY = ROOT / "examples/ascii.html"
BEGIN = "      <!-- BEGIN GENERATED GLYPH GALLERY -->"
END = "      <!-- END GENERATED GLYPH GALLERY -->"


def render():
    presets = json.loads(CATALOG.read_text())
    ids = set()
    lines = [BEGIN, '      <section class="syn-stack" aria-labelledby="glyph-animations">',
             '        <h2 id="glyph-animations">Lightweight glyph animations</h2>',
             '        <p>Literal frames, no runtime JavaScript or external assets. Each decorative sequence runs once, then rests on its first frame. <a href="animation-editor.html#glyph-editor">Customize these animations in the editor</a>.</p>']
    for family, label in (("braille", "Braille"), ("ascii", "ASCII"), ("unicode", "Unicode")):
        lines += [f'        <h3>{label}</h3>', f'        <div class="syn-grid" role="group" aria-label="{label} glyph sequences">']
        for p in (p for p in presets if p["family"] == family):
            id, name, frames = p["id"], p["name"], p["frames"]
            if not re.fullmatch(r"[a-z0-9-]+", id) or id in ids or len(frames) not in (4, 8):
                raise ValueError("Invalid preset id or frame count")
            ids.add(id)
            if any(not f.strip() or len(f)>12 or any(ord(c)<32 or ord(c)==127 for c in f) for f in frames):
                raise ValueError("Invalid glyph frame")
            markup = "".join(f'<span class="syn-glyph-cycle__frame">{escape(f)}</span>' for f in frames)
            lines.append(f'          <article class="syn-panel" id="{id}" data-glyph-family="{family}"><h4>{escape(name)}</h4><details><summary>Preview animation</summary><span class="syn-glyph-cycle" aria-hidden="true" tabindex="-1" data-syn-glyph-frames="{len(frames)}"><span class="syn-glyph-cycle__strip">{markup}</span></span></details><p class="syn-caption">{len(frames)} frames · CSS only · <a href="animation-editor.html?glyph={id}#glyph-editor">Customize {escape(name)}</a></p></article>')
        lines.append('        </div>')
    if len(ids) != len(presets):
        raise ValueError("Invalid family")
    lines += ['      </section>', END]
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    text = GALLERY.read_text()
    start, end = text.index(BEGIN), text.index(END) + len(END)
    expected = text[:start] + render() + text[end:]
    if args.check:
        return 0 if text == expected else 1
    GALLERY.write_text(expected)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
