"""Optional Playwright check. Run against the source build with JavaScript off."""
from pathlib import Path
import shutil

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def run():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page(java_script_enabled=False, viewport={"width": 320, "height": 850})
        html = (ROOT / "examples/foundations.html").read_text()
        for module in ("core", "recipes", "motion"):
            css = (ROOT / f"dist/syntyr.{module}.css").read_text()
            html = html.replace(f'<link rel="stylesheet" href="../dist/syntyr.{module}.css">',
                                f"<style>{css}</style>")
        page.set_content(html)
        table, log = page.locator(".syn-scroll").all()
        fields = page.locator(".syn-form-grid")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert fields.evaluate("e => e.children[0].offsetTop < e.children[1].offsetTop")
        assert table.evaluate("e => e.scrollWidth > e.clientWidth")
        assert log.evaluate("e => e.scrollHeight > e.clientHeight")
        page.keyboard.press("Tab")
        assert table.evaluate("e => e.matches(':focus-visible')")
        page.keyboard.press("ArrowRight")
        page.wait_for_timeout(350)
        assert table.evaluate("e => e.scrollLeft > 0")

        def mask(region):
            page.wait_for_timeout(100)
            return region.evaluate("e => getComputedStyle(e).maskImage")

        if page.evaluate("CSS.supports('animation-timeline: scroll(self y)')"):
            start = mask(log)
            log.evaluate("e => e.scrollTop = 30")
            middle = mask(log)
            log.evaluate("e => e.scrollTop = e.scrollHeight")
            end = mask(log)
            assert len({start, middle, end, 'none'}) == 4, (start, middle, end)
            table.evaluate("e => e.dir = 'rtl'")
            assert 'to left' in mask(table)
            page.emulate_media(reduced_motion="reduce")
            assert mask(table) == mask(log) == 'none'
            page.emulate_media(reduced_motion="no-preference", forced_colors="active")
            assert mask(log) == 'none'
            page.emulate_media(forced_colors="none")

        page.set_viewport_size({"width": 1200, "height": 900})
        assert fields.evaluate("e => e.children[0].offsetTop === e.children[1].offsetTop")
        assert mask(table) == 'none'
        fields.evaluate("e => e.style.width = '16rem'")
        assert fields.evaluate("e => e.children[0].offsetTop < e.children[1].offsetTop")
        for theme in ("studio", "grid", "noir"):
            page.evaluate("theme => document.body.dataset.synTheme = theme", theme)
            assert page.locator(".syn-surface--floating").evaluate("e => getComputedStyle(e).boxShadow !== 'none'")
            assert page.locator("tbody th").evaluate_all(
                "cells => new Set(cells.map(e => getComputedStyle(e).borderInlineStartColor)).size === 4")
        busy = page.get_by_role("region", name="Gateway health").locator(".syn-busy")
        assert busy.get_attribute("aria-busy") == "true"
        assert busy.evaluate("e => getComputedStyle(e, '::after').pointerEvents") == "none"
        bounds = busy.bounding_box()
        busy.evaluate("e => e.removeAttribute('aria-busy')")
        assert busy.evaluate("e => getComputedStyle(e, '::after').content") == "none"
        assert busy.bounding_box() == bounds
        stat = busy.locator(".syn-stat-delta")
        assert stat.inner_text() == "12% faster"
        positive_color = stat.evaluate("e => getComputedStyle(e).color")
        stat.evaluate("e => e.dataset.synTone = 'negative'")
        assert stat.evaluate("e => getComputedStyle(e).color") != positive_color
        assert page.get_by_role("rowheader", name="Services tracked").locator("xpath=..").inner_text().endswith("4")
        browser.close()


if __name__ == "__main__":
    run()
