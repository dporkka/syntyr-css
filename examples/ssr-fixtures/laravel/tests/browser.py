"""Real host-owned Livewire browser acceptance against the local fixture."""
import argparse
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect


def check(engine, origin):
    with engine.launch(headless=True) as browser:
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.route("**/*", lambda route: route.continue_()
                   if urlsplit(route.request.url).netloc == urlsplit(origin).netloc
                   else route.abort())
        page.goto(origin + "/livewire")
        page.wait_for_function("() => Boolean(window.Livewire)")
        field = page.get_by_role("textbox", name="Campaign name")
        submit = page.get_by_role("button", name="Save campaign")
        field.focus()
        field.press("Enter")
        expect(page.locator("#campaign-name-error")).to_be_visible()
        expect(field).to_have_attribute("aria-invalid", "true")
        expect(field).to_have_attribute("aria-describedby", "campaign-name-error")
        field.fill("Campaign alpha")
        submit.click()
        expect(page.get_by_role("status")).to_have_text("Saved: Campaign alpha")
        expect(field).to_have_attribute("aria-invalid", "false")
        expect(page.locator("#campaign-name-error")).to_have_count(0)
        field.fill("<b>hostile</b>")
        submit.click()
        expect(page.get_by_role("status")).to_have_text("Saved: <b>hostile</b>")
        expect(page.locator("#campaign-status b")).to_have_count(0)
        assert not errors, errors
        print(f"{engine.name}: PASS (native Livewire validation, save, accessible errors, escaped status)")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("origin")
    parser.add_argument("--browsers", default="chromium,firefox")
    args = parser.parse_args()
    url = urlsplit(args.origin)
    if (url.scheme != "http" or url.hostname != "127.0.0.1" or not url.port
            or url.path or url.query or url.fragment or url.username or url.password):
        parser.error("A loopback fixture origin is required")
    with sync_playwright() as playwright:
        for name in args.browsers.split(","):
            if name not in ("chromium", "firefox", "webkit"):
                parser.error("Unknown browser")
            check(getattr(playwright, name), args.origin)


if __name__ == "__main__":
    main()
