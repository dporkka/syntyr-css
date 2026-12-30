"""Hover styling must not stick after a tap on touch-only devices."""
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
# Deliberate exceptions: (module, selector fragment).
ALLOWED = (
    # Touch has no other way to start a hover-triggered decorative animation.
    ("motion.css", '[data-syn-animation-trigger="hover"]:not(:hover)'),
    # Removes a shadow in forced colors; the shadow itself is already gated.
    ("recipes.css", ".syn-surface--lift:where(:hover, :focus-within){ box-shadow: none"),
)


def ungated_hover_rules(css):
    """Return (line, selector, block start) for :hover outside a hover query."""
    css = re.sub(r"/\*.*?\*/", lambda m: re.sub(r"[^\n]", " ", m.group()), css, flags=re.S)
    stack, start, found = [], 0, []
    for index, char in enumerate(css):
        if char == "{":
            prelude = css[start:index].strip()
            stack.append(prelude)
            if ":hover" in prelude and not any(
                    p.startswith("@media") and "(hover: hover)" in p for p in stack):
                found.append((css.count("\n", 0, index) + 1, prelude + css[index:index + 24]))
            start = index + 1
        elif char == "}":
            stack.pop()
            start = index + 1
        elif char == ";":
            start = index + 1
    return found


class HoverCapabilityTests(unittest.TestCase):
    def test_every_hover_rule_requires_a_hovering_pointer(self):
        failures = []
        for path in sorted((ROOT / "src").rglob("*.css")):
            for line, rule in ungated_hover_rules(path.read_text(encoding="utf-8")):
                if not any(path.name == name and part in rule for name, part in ALLOWED):
                    failures.append(f"{path.relative_to(ROOT)}:{line}: {rule}")
        self.assertEqual(failures, [], "Wrap these in @media (hover: hover)")

    def test_scanner_distinguishes_gated_and_ungated_rules(self):
        self.assertEqual(len(ungated_hover_rules(".a:hover { color: red; }")), 1)
        self.assertEqual(ungated_hover_rules("@media (hover: hover) { .a { &:hover { color: red; } } }"), [])
        self.assertEqual(ungated_hover_rules("/* .a:hover { } */ .a { color: red; }"), [])


if __name__ == "__main__":
    unittest.main()
