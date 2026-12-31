"""Control borders must meet WCAG 1.4.11 non-text contrast in every palette.

Inputs, selects, textareas and default buttons draw their boundary with
--syn-border-control. Fields sit on --syn-surface and are often filled with
--syn-bg, so the border must reach 3:1 against both.
"""
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
THEME_BLOCK = re.compile(r':where\(([^{]*?data-syn-theme="(\w+)"[^{]*)\)\s*\{(.*?)\n\s*\}', re.S)
LIGHT_DARK = re.compile(r'light-dark\(\s*(#[0-9a-fA-F]{6})\s*,\s*(#[0-9a-fA-F]{6})\s*\)')
HEX = re.compile(r'#[0-9a-fA-F]{6}')


def luminance(color):
    channels = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    linear = [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in channels]
    return .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2]


def contrast(a, b):
    high, low = sorted((luminance(a), luminance(b)), reverse=True)
    return (high + .05) / (low + .05)


def css():
    return (ROOT / "src/tokens.css").read_text(encoding="utf-8")


CONTROL = re.compile(r'--syn-border-control:\s*([^;]+);')
ALIAS = re.compile(r'var\(--syn-([\w-]+)\)')


def control_border_role():
    """The palette role that the shared --syn-border-control points at, e.g. frame-strong."""
    match = CONTROL.search(css())
    alias = ALIAS.fullmatch(match.group(1).strip()) if match else None
    return alias.group(1) if alias else None


def resolve(value):
    """Return (light, dark) for a hex or light-dark() value, or None."""
    pair = LIGHT_DARK.fullmatch(value.strip())
    if pair:
        return pair.group(1), pair.group(2)
    if HEX.fullmatch(value.strip()):
        return value.strip(), value.strip()
    return None


def palettes(shared_role):
    """Each palette's bg, surface and actual control-border color, keyed "control".

    A palette may override --syn-border-control with its own alias or color;
    otherwise the shared alias applies.
    """
    found = {}
    for selector, name, body in THEME_BLOCK.findall(css()):
        variant = re.search(r'data-syn-auto-dark="(\w+)"', selector)
        if variant:
            name = f"{name}-{variant.group(1)}"
        local = CONTROL.search(body)
        alias = ALIAS.fullmatch(local.group(1).strip()) if local else None
        role = alias.group(1) if alias else (None if local else shared_role)
        values = dict(re.findall(r'--syn-([\w-]+):\s*([^;]+);', body))
        values = {"bg": values.get("bg"), "surface": values.get("surface"),
                  "control": local.group(1) if local and not alias else values.get(role)}
        if values["bg"] is None or values["surface"] is None:
            continue
        if values["control"] is None:
            raise AssertionError(f"{name}: --syn-border-control resolves to --syn-{role}, which this palette does not define")
        resolved = {key: resolve(value) for key, value in values.items()}
        if not all(resolved.values()):
            continue
        if any(LIGHT_DARK.search(value) for value in values.values()):
            # Scalars apply to both schemes; light-dark() splits them.
            for index, scheme in ((0, "light"), (1, "dark")):
                found[f"{name}:{scheme}"] = {key: pair[index] for key, pair in resolved.items()}
        else:
            found.setdefault(name, {key: pair[0] for key, pair in resolved.items()})
    return found


class PaletteControlBorderContrast(unittest.TestCase):
    def test_control_border_role_is_a_palette_color(self):
        self.assertIsNotNone(control_border_role(), "--syn-border-control should point at a palette role")

    def test_every_palette_is_checked(self):
        found = palettes(control_border_role())
        names = {name.split(":")[0] for name in found}
        for expected in ("studio", "graphite", "grid", "noir", "amethyst", "corporate", "auto", "auto-neutral"):
            self.assertIn(expected, names)
        for auto in ("auto", "auto-neutral"):
            for scheme in ("light", "dark"):
                self.assertIn(f"{auto}:{scheme}", found)
        self.assertGreaterEqual(len(names), 17)

    def test_control_border_meets_three_to_one_on_surface_and_background(self):
        for name, colors in palettes(control_border_role()).items():
            for ground in ("surface", "bg"):
                with self.subTest(palette=name, ground=ground):
                    ratio = contrast(colors["control"], colors[ground])
                    self.assertGreaterEqual(ratio, 3.0,
                                            f"{name} control border {colors['control']} on {ground} is {ratio:.2f}:1")


if __name__ == "__main__":
    unittest.main()
