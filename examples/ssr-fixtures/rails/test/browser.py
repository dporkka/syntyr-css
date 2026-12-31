"""Native Turbo frame and no-JS acceptance for the loopback Rails fixture."""
import argparse
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

def check(engine, origin):
    with engine.launch(headless=True) as browser:
        for enabled in (True, False):
            page = browser.new_page(java_script_enabled=enabled, viewport={"width":390,"height":800})
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.route("**/*", lambda route: route.continue_() if urlsplit(route.request.url).netloc == urlsplit(origin).netloc else route.abort())
            path = origin + "/syntyr/projects"
            page.goto(path)
            if enabled:
                page.wait_for_function("() => customElements.get('turbo-frame') !== undefined")
            field = page.get_by_role("searchbox", name="Search projects")
            field.focus()
            expect(field).to_be_focused()
            field.fill("airport")
            with page.expect_response(lambda r: "q=airport" in r.url and r.request.method == "GET") as pending:
                field.press("Enter")
            response = pending.value
            assert response.status == 200
            expect(page.get_by_role("status")).to_have_text("1 project found")
            expect(page.get_by_role("cell",name="Airport displays")).to_be_visible()
            expect(page.get_by_role("cell",name="Station expansion")).to_have_count(0)
            if enabled:
                assert response.request.headers.get("turbo-frame") == "syntyr-project-results"
                assert page.url == path
                expect(field).to_be_focused()
            else:
                assert "q=airport" in page.url
            field.fill('"><img src=x onerror=alert(1)>')
            field.press("Enter")
            expect(page.get_by_role("status")).to_have_text("0 projects found")
            expect(page.locator("img")).to_have_count(0)
            page.get_by_role("link",name="Clear").click()
            expect(page.get_by_role("status")).to_have_text("3 projects found")
            assert not errors, errors
            print(f"{engine.name}: PASS ({'Turbo frame' if enabled else 'native no-JS'}, keyboard search, escaping, reset)")
            page.close()

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("origin")
    parser.add_argument("--browsers",default="chromium,firefox,webkit")
    args=parser.parse_args()
    url=urlsplit(args.origin)
    if url.scheme!="http" or url.hostname!="127.0.0.1" or not url.port or url.path or url.query or url.fragment or url.username or url.password:
        parser.error("A loopback fixture origin is required")
    with sync_playwright() as playwright:
        for name in args.browsers.split(","):
            if name not in ("chromium","firefox","webkit"):
                parser.error("Unknown browser")
            check(getattr(playwright,name),args.origin)
if __name__=="__main__":
    main()
