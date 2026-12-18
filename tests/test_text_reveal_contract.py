"""Source and documentation contracts for opt-in text reveals."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


class TextRevealContract(unittest.TestCase):
    def test_reveal_presets(self):
        css = (ROOT / "src/motion.css").read_text()
        docs = (ROOT / "docs/animation.md").read_text()
        demo = (ROOT / "examples/animation.html").read_text()
        core = (ROOT / "src/base.css").read_text()
        for preset in ("reveal-up", "reveal-start", "reveal-center"):
            with self.subTest(preset=preset):
                selector = f'[data-syn-text="{preset}"]'
                self.assertIn(f'.syn-root{selector}', css)
                self.assertIn(f'.syn-root {selector}', css)
                self.assertIn(f'@keyframes syn-text-{preset}', css)
                self.assertIn(selector.strip("[]"), docs)
                self.assertIn(selector.strip("[]"), demo)
                self.assertNotIn(selector, core)

    def test_rtl_and_motion_preferences(self):
        css = (ROOT / "src/motion.css").read_text()
        region = css.split("/* Text reveals:", 1)[1].split("/* Website UI animations", 1)[0]
        self.assertIn(':dir(rtl)', region)
        self.assertIn('syn-text-reveal-start-rtl', region)
        self.assertIn('@media screen and (prefers-reduced-motion: no-preference)', region)
        self.assertIn('(prefers-contrast: no-preference) and (forced-colors: none)', region)
        self.assertIn('@supports (clip-path: inset(0))', region)
        self.assertIn('1 normal none', region)
        self.assertIn(':not(:focus-within)', region)
        self.assertNotIn('color: transparent', region)


if __name__ == "__main__":
    unittest.main()
