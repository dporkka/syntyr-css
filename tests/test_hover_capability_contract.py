"""Hover styling must not stick after a tap on touch-only devices."""
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
# Accept only conditions that require a hovering primary pointer.
HOVER_QUERY = re.compile(r"@media\s+\(hover: hover\)(?:\s+and\s+\([^()]*\))*")
# Deliberate exceptions: module, enclosing condition, selector ending, whole body.
ALLOWED = (
    # Touch has no other way to start a hover-triggered decorative animation.
    ("motion.css", "", '.syn-root[data-syn-animation-trigger="hover"]:not(:hover)'
     ":not(:focus-within) [data-syn-animate])", "animation-name: none;"),
    # Removes a shadow in forced colors; the shadow itself is already gated.
    ("recipes.css", "@media (forced-colors: active)",
     "&.syn-surface--lift:where(:hover, :focus-within)", "box-shadow: none;"),
)


def ungated_hover_rules(css):
    """Return (line, enclosing at-rules, selector, body) outside a hover query."""
    css = re.sub(r"/\*.*?\*/", lambda m: re.sub(r"[^\n]", " ", m.group()), css, flags=re.S)
    stack, start, found = [], 0, []
    for index, char in enumerate(css):
        if char == "{":
            prelude = css[start:index].strip()
            if ":hover" in prelude and not any(HOVER_QUERY.fullmatch(p) for p in stack):
                body = css[index + 1:css.index("}", index)].strip()
                found.append((css.count("\n", 0, index) + 1, tuple(stack), prelude, body))
            stack.append(prelude)
            start = index + 1
        elif char == "}":
            stack.pop()
            start = index + 1
        elif char == ";":
            start = index + 1
    return found


def allowed(module, rule):
    _, stack, selector, body = rule
    return any(module == name and (not condition or condition in stack)
               and selector.endswith(ending) and body == only
               for name, condition, ending, only in ALLOWED)


class HoverCapabilityTests(unittest.TestCase):
    def test_every_hover_rule_requires_a_hovering_pointer(self):
        failures = []
        for path in sorted((ROOT / "src").rglob("*.css")):
            for rule in ungated_hover_rules(path.read_text(encoding="utf-8")):
                if not allowed(path.name, rule):
                    failures.append(f"{path.relative_to(ROOT)}:{rule[0]}: {rule[2]}")
        self.assertEqual(failures, [], "Wrap these in @media (hover: hover)")

    def test_scanner_distinguishes_gated_and_ungated_rules(self):
        self.assertEqual(len(ungated_hover_rules(".a:hover { color: red; }")), 1)
        self.assertEqual(ungated_hover_rules("@media (hover: hover) { .a { &:hover { color: red; } } }"), [])
        self.assertEqual(ungated_hover_rules("/* .a:hover { } */ .a { color: red; }"), [])

    def test_conditions_that_can_match_touch_are_not_gates(self):
        for query in ("not all and (hover: hover)", "(hover: hover), (pointer: coarse)", "(any-hover: hover)"):
            with self.subTest(query=query):
                self.assertEqual(len(ungated_hover_rules(f"@media {query} {{ .a:hover {{ color: red; }} }}")), 1)

    def test_exceptions_cover_only_the_exact_rule(self):
        rule = "&.syn-surface--lift:where(:hover, :focus-within) { box-shadow: none;%s }"
        forced = "@media (forced-colors: active) { %s }"
        for css, expected in ((forced % (rule % ""), True), (rule % "", False),
                              (forced % (rule % " background: red;"), False)):
            with self.subTest(css=css):
                self.assertIs(allowed("recipes.css", ungated_hover_rules(css)[0]), expected)


if __name__ == "__main__":
    unittest.main()
