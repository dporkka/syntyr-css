"""Browser review of the built site. Optional Playwright dependency."""
import os
from pathlib import Path

from adoption_visual_browser import serve
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def review(browser, url):
    page = browser.new_page(reduced_motion="reduce")
    output = os.getenv("SYNTYR_REVIEW_DIR")
    if output:
        Path(output).mkdir(parents=True, exist_ok=True)
    for route in ("", "docs/", "docs/catalog.html", "docs/playground.html"):
        page.goto(url + "/" + route)
        for width in (1360, 390, 320):
            page.set_viewport_size({"width": width, "height": 1000})
            for mode in (("studio", "graphite") if not route else ("default",)):
                if not route:
                    if page.locator("body").get_attribute("data-syn-theme") != mode:
                        page.locator(".mode").click()
                    page.locator("#play").wait_for()
                    assert page.locator("body").evaluate("e => getComputedStyle(e).colorScheme") == (
                        "dark" if mode == "graphite" else "light")
                    card = page.locator("#play .sales")
                    assert card.evaluate("e => getComputedStyle(e).borderRadius") == "12px"
                    switch = page.get_by_role("switch").first
                    switch.focus()
                    before = switch.is_checked()
                    page.keyboard.press("Space")
                    assert switch.is_checked() != before
                    page.keyboard.press("Space")
                    page.locator("#invite").click()
                    page.locator("#add").wait_for()
                    page.keyboard.press("Escape")
                    assert page.locator("#invite:focus").count()
                    page.evaluate("window.scrollTo(0,0)")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), (route, width, mode)
                if route == "docs/":
                    for link in page.locator("#docs-main article.syn-panel > a:not(.syn-button)").all():
                        if link.is_visible():
                            assert link.bounding_box()["height"] >= 44, link.inner_text()
                if output:
                    name = route.strip("/").replace("/", "-") or "home"
                    page.screenshot(path=Path(output) / f"{name}-{mode}-{width}.png")
    page.close()


if __name__ == "__main__":
    with serve(ROOT / ".cloudflare-public") as url, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("PLAYWRIGHT_CHROMIUM_EXECUTABLE"))
        try:
            review(browser, url)
        finally:
            browser.close()
