"""Native Django search acceptance, with JavaScript deliberately disabled."""
import argparse
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect


def check(engine, origin):
    with engine.launch(headless=True) as browser:
        page = browser.new_page(java_script_enabled=False, viewport={"width": 390, "height": 800})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.route("**/*", lambda route: route.continue_()
                   if urlsplit(route.request.url).netloc == urlsplit(origin).netloc
                   else route.abort())
        with page.expect_response(lambda response: response.url.endswith("/static/css/syntyr.core.css")) as css:
            page.goto(origin + "/syntyr/projects/")
        assert css.value.status == 200
        query = page.get_by_role("searchbox", name="Search projects")
        query.fill("airport")
        query.press("Enter")
        expect(page.get_by_role("status")).to_have_text("1 project found")
        expect(page.get_by_role("rowheader", name="Airport displays")).to_be_visible()
        expect(page.get_by_role("rowheader", name="Station expansion")).to_have_count(0)
        query.fill('"><img src=x onerror=alert(1)>')
        query.press("Enter")
        expect(query).to_have_value('"><img src=x onerror=alert(1)>')
        expect(page.locator("img")).to_have_count(0)
        expect(page.get_by_role("status")).to_have_text("0 projects found")
        page.get_by_role("link", name="Clear").click()
        expect(page.get_by_role("status")).to_have_text("3 projects found")
        expect(page.get_by_role("table", name="Projects matching your search")).to_be_visible()
        assert not errors, errors
        print(f"{engine.name}: PASS (no-JS search, escaped input, reset, accessible table/status, CSS)")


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
