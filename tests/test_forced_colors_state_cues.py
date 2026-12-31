"""Selection states must stay perceivable when forced colors replace author colors.

Windows Contrast Themes (and Chromium's forced-colors emulation) replace author
background and border colors with system colors. A state that only changes those
colors then renders identically to its resting state, so the state must map to a
system color the user agent keeps, such as Highlight.
"""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


def forced_colors_block(css: str) -> str:
    start = css.index("@media (forced-colors: active)")
    depth = 0
    for index in range(start, len(css)):
        if css[index] == "{":
            depth += 1
        elif css[index] == "}":
            depth -= 1
            if depth == 0:
                return css[start:index + 1]
    raise AssertionError("Unbalanced forced-colors block")


def rule_body(block: str, selector: str) -> str:
    assert selector in block, f"{selector} has no forced-colors rule"
    start = block.index(selector)
    return block[start:block.index("}", start)]


class ForcedColorsStateCues(unittest.TestCase):
    def test_active_chip_maps_to_a_kept_system_color(self):
        """`.syn-chip[data-syn-state="active"]` only recolors border and fill.

        Forced colors force both to CanvasText/Canvas, so the selected chip must
        carry a Highlight mapping like the checked filter chip beside it.
        """
        block = forced_colors_block((ROOT / "src/components/patterns.css").read_text())
        rule = rule_body(block, '.syn-chip[data-syn-state="active"]')
        self.assertIn("Highlight", rule)

    def test_selected_chip_and_checked_filter_chip_agree(self):
        """Both chip selection mechanisms must resolve to the same cue."""
        block = forced_colors_block((ROOT / "src/components/patterns.css").read_text())
        checked = rule_body(block, "&.syn-filter-choices > .syn-chip:has(> input:checked)")
        active = rule_body(block, '.syn-chip[data-syn-state="active"]')
        self.assertIn("Highlight", checked)
        self.assertIn("Highlight", active)


if __name__ == "__main__":
    unittest.main()
