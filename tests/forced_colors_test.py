"""Optional browser-level forced-colors visual regression tests.

Requires developer-only Playwright and Chromium. The component library still
ships zero runtime JavaScript and has no Python package dependencies.
"""
import base64
import json
import os
from pathlib import Path
import shutil
import unittest

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
THEMES = tuple(json.loads((ROOT / "metadata/theme-registry.v1.json").read_text(encoding="utf-8"))["named"])


def ink_count(page, screenshot: bytes) -> int:
    """Count rendered dark glyph pixels inside a primary link's text band.

    Chromium's forced-colors text backplate can cover entire text runs even when
    computed foreground and background report excellent contrast. Sampling a
    *real screenshot* catches that rendering defect without image dependencies.
    """
    data_uri = "data:image/png;base64," + base64.b64encode(screenshot).decode("ascii")
    return page.evaluate("""async (url) => {
        const image = new Image();
        image.src = url;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.width; canvas.height = image.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0);
        const {data} = ctx.getImageData(0, 0, image.width, image.height);
        let ink = 0;
        for (let y = Math.floor(image.height * .39); y < Math.ceil(image.height * .63); y++) {
            for (let x = Math.floor(image.width * .15); x < Math.floor(image.width * .85); x++) {
                const index = (y * image.width + x) * 4;
                if (data[index] < 170 || data[index + 1] < 170 || data[index + 2] < 170) ink++;
            }
        }
        return ink;
    }""", data_uri)


class ForcedColorsTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.playwright = sync_playwright().start()
        exe = (os.getenv("PLAYWRIGHT_CHROMIUM_EXECUTABLE")
               or shutil.which("chromium") or shutil.which("chromium-browser"))
        kwargs = {"headless": True}
        if exe:
            kwargs.update(executable_path=exe, args=["--no-sandbox"])
        cls.browser = cls.playwright.chromium.launch(**kwargs)

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()

    def test_primary_action_text_is_rendered_in_forced_colors(self):
        context = self.browser.new_context(viewport={"width": 1280, "height": 900},
                                           forced_colors="active", color_scheme="light")
        try:
            page = context.new_page()
            page.goto((ROOT / "examples/themes.html").as_uri())
            self.assertTrue(page.evaluate("matchMedia('(forced-colors: active)').matches"))
            links = page.locator(".theme-tile .syn-button--primary")
            self.assertEqual(
                set(page.eval_on_selector_all(".theme-tile", "tiles => tiles.map(tile => tile.dataset.synTheme)")),
                set(THEMES),
            )
            self.assertEqual(links.count(), len(THEMES))
            for i in range(links.count()):
                with self.subTest(theme=i):
                    button = links.nth(i)
                    self.assertEqual(button.inner_text(), "Explore components")
                    screenshot = button.screenshot()
                    self.assertGreater(
                        ink_count(page, screenshot), 12,
                        "Rendered action label was replaced by a solid forced-color text backplate"
                    )

        finally:
            context.close()

    def test_primary_actions_retain_focus_outline(self):
        context = self.browser.new_context(viewport={"width": 1280, "height": 900},
                                           forced_colors="active")
        try:
            page = context.new_page()
            page.goto((ROOT / "examples/themes.html").as_uri())
            links = page.locator(".theme-tile .syn-button--primary")
            self.assertEqual(links.count(), len(THEMES))
            for i in range(links.count()):
                with self.subTest(theme=i):
                    link = page.locator(".theme-tile .syn-button--primary").nth(i)
                    link.focus()
                    style = link.evaluate("""e => {
                        const s = getComputedStyle(e);
                        return {outlineStyle:s.outlineStyle, outlineWidth:parseFloat(s.outlineWidth)};
                    }""")
                    self.assertNotEqual(style["outlineStyle"], "none")
                    self.assertGreaterEqual(style["outlineWidth"], 2)
        finally:
            context.close()

    def test_selection_states_keep_a_non_color_cue(self):
        """A selected chip must not rest solely on colors that forced colors replace.

        Forced colors repaint author borders as CanvasText and flatten the accent
        fill to a translucent overlay of the canvas, so a chip that only recolors
        itself renders exactly like its resting sibling.
        """
        context = self.browser.new_context(viewport={"width": 1280, "height": 900},
                                           forced_colors="active", color_scheme="light")
        try:
            page = context.new_page()
            page.goto((ROOT / "examples/common-ui.html").as_uri())
            self.assertTrue(page.evaluate("matchMedia('(forced-colors: active)').matches"))
            group = page.locator("p", has=page.locator('.syn-chip[data-syn-state="active"]')).first
            cue = """e => {
                const s = getComputedStyle(e);
                return [s.borderTopColor, s.borderTopStyle, s.borderTopWidth,
                        s.outlineStyle, s.outlineColor, s.outlineWidth,
                        s.fontWeight, s.textDecorationLine].join('|');
            }"""
            resting = group.locator(".syn-chip:not([data-syn-state])").first.evaluate(cue)
            selected = group.locator('.syn-chip[data-syn-state="active"]').first.evaluate(cue)
            self.assertNotEqual(
                resting, selected,
                "Forced colors flatten the active chip to its resting appearance",
            )
        finally:
            context.close()


if __name__ == "__main__":
    unittest.main()
