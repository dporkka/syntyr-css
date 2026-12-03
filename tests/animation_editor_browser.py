"""Exercise the editor and its actual exported HTML/CSS in Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT)))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/examples/animation-editor.html"
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            context = browser.new_context(viewport={"width": 390, "height": 844}, permissions=["clipboard-read", "clipboard-write"])
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(url)
            page.locator("#editor").wait_for(state="visible")
            assert page.locator("select[name=preset] option").count() == 28
            assert page.locator("#code").input_value(), page.locator("#editor-error").inner_text()
            for preset in page.locator("select[name=preset] option").evaluate_all("nodes => nodes.map(n => n.value)"):
                page.locator("select[name=preset]").select_option(preset)
                assert page.locator("#preview [data-syn-animate]").evaluate("n => getComputedStyle(n).animationName") == "syn-animate-" + preset, preset
                assert page.locator("#code").input_value(), preset
            page.locator("select[name=preset]").select_option("stroke-draw")
            page.locator("input[name=duration]").fill("2000")
            page.locator("textarea[name=path]").fill("M 10 10 L 90 90")
            page.locator("#seek").evaluate("n => { n.value = 50; n.dispatchEvent(new Event('input', {bubbles:true})); }")
            path = page.locator("#preview path")
            assert path.get_attribute("pathLength") == "1"
            assert path.evaluate("n => n.getAnimations()[0].playState") == "paused"
            assert abs(path.evaluate("n => n.getAnimations()[0].currentTime") - 1000) < 1
            assert 0 < float(path.evaluate("n => parseFloat(getComputedStyle(n).strokeDashoffset)")) < 1
            page.locator("#copy").click()
            page.wait_for_function("document.getElementById('copy-status').textContent === 'Copied to clipboard.'")
            snippet = page.locator("#code").input_value()
            assert page.evaluate("navigator.clipboard.readText()") == snippet
            standalone = context.new_page()
            standalone.set_content(snippet)
            assert standalone.locator("path").evaluate("n => getComputedStyle(n).animationName").startswith("syn-embed-")
            standalone.emulate_media(reduced_motion="reduce")
            assert standalone.locator("path").evaluate("n => getComputedStyle(n).animationName") == "none"
            assert standalone.locator("path").evaluate("n => getComputedStyle(n).strokeDasharray") == "none"
            page.locator("textarea[name=path]").fill('M0 0"><script>alert(1)</script>')
            assert page.locator("#copy").is_disabled()
            assert not page.locator("#preview path").count()
            page.locator("textarea[name=path]").fill("M 10 10 L 90 90")
            page.emulate_media(reduced_motion="reduce")
            page.wait_for_function("document.getElementById('seek').disabled")
            assert page.locator("#preview path").evaluate("n => getComputedStyle(n).animationName") == "none"
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
            assert not errors, errors
            browser.close()
            print("PASS: 28 presets, SVG stroke seek, clipboard, standalone export, unsafe input, reduced motion and mobile reflow")
    finally:
        server.shutdown()

if __name__ == "__main__":
    main()
