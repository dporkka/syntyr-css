"""Control borders (--syn-frame) must meet WCAG 1.4.11 non-text contrast.

Fields are filled with --syn-bg and sit on --syn-surface, so the frame is the
only visual boundary of an input, select, textarea or default button.
"""
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
THEME_BLOCK = re.compile(r':where\(([^{]*?data-syn-theme="(\w+)"[^{]*)\)\s*\{(.*?)\n\s*\}', re.S)
LIGHT_DARK = re.compile(r'light-dark\((#[0-9a-fA-F]{6}),\s*(#[0-9a-fA-F]{6})\)')


def luminance(color):
    channels = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    linear = [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in channels]
    return .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2]


def contrast(a, b):
    high, low = sorted((luminance(a), luminance(b)), reverse=True)
    return (high + .05) / (low + .05)


def palettes():
    css = (ROOT / "src/tokens.css").read_text(encoding="utf-8")
    found = {}
    for selector, name, body in THEME_BLOCK.findall(css):
        variant = re.search(r'data-syn-auto-dark="(\w+)"', selector)
        if variant:
            name = f"{name}-{variant.group(1)}"
        values = dict(re.findall(r'--syn-(bg|surface|frame):\s*([^;]+);', body))
        if not {"bg", "surface", "frame"} <= values.keys():
            continue
        pairs = {key: LIGHT_DARK.search(value) for key, value in values.items()}
        if all(pairs.values()):
            # The auto palettes resolve to one light and one dark scheme.
            for index, scheme in ((1, "light"), (2, "dark")):
                found[f"{name}:{scheme}"] = {k: m.group(index) for k, m in pairs.items()}
        elif not any(pairs.values()):
            found.setdefault(name, {k: v.strip() for k, v in values.items()})
    return found


class PaletteFrameContrast(unittest.TestCase):
    def test_every_palette_is_checked(self):
        names = {name.split(":")[0] for name in palettes()}
        for expected in ("studio", "grid", "noir", "amethyst", "corporate", "auto"):
            self.assertIn(expected, names)
        self.assertGreaterEqual(len(names), 15)

    def test_control_frame_meets_three_to_one_on_surface_and_background(self):
        for name, colors in palettes().items():
            for ground in ("surface", "bg"):
                with self.subTest(palette=name, ground=ground):
                    ratio = contrast(colors["frame"], colors[ground])
                    self.assertGreaterEqual(round(ratio, 2), 3.0,
                                            f"{name} frame {colors['frame']} on {ground} is {ratio:.2f}:1")


if __name__ == "__main__":
    unittest.main()
