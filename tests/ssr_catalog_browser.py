"""Optional real-browser checks for the catalog's native source recipe selector."""
import argparse
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
IDS = ("livewire-form", "liveview-form", "laravel-blade-search", "rails-hotwire-search",
       "go-templ-search", "go-html-template-components", "django-search")


def check(engine):
    with engine.launch(headless=True) as browser:
        for width in (390, 1280):
            page = browser.new_page(viewport={"width": width, "height": 800}, offline=True)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto((ROOT / "docs/catalog.html").as_uri())
            choice = page.get_by_role("combobox", name="Framework and source recipe")
            choice.wait_for()
            source = page.get_by_role("link", name="Open selected source recipe JSON")
            assert set(choice.locator("option").evaluate_all("(items) => items.map(o => o.value)")) == set(IDS)
            choice.focus()
            for item in IDS:
                choice.select_option(item)
                assert source.get_attribute("href") == f"../registry/r/{item}.json"
                assert choice.evaluate("(e) => document.activeElement === e")
            assert "unreleased alpha.5" in page.locator("#catalog-ssr-note").inner_text()
            assert page.locator("#catalog-export-format").input_value() == "html"
            assert not errors, errors
            page.close()
        page = browser.new_page(java_script_enabled=False, offline=True)
        page.goto((ROOT / "docs/catalog.html").as_uri())
        assert page.locator("#catalog-ssr-selector").is_hidden()
        assert page.get_by_role("link", name="Browse public registry").is_visible()
        page.close()
        print(f"{engine.name}: PASS (14 recipe selection/focus states, no-JS fallback)")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--browsers", default="chromium,firefox")
    args = parser.parse_args()
    with sync_playwright() as playwright:
        for name in args.browsers.split(","):
            if name not in ("chromium", "firefox", "webkit"):
                parser.error("Unknown browser " + name)
            check(getattr(playwright, name))


if __name__ == "__main__":
    main()
