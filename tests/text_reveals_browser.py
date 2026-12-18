"""Focused optional browser check for post-freeze text reveals."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PRESETS = ("reveal-up", "reveal-start", "reveal-center")
HTML = '''<main class="syn-root">
<h2 id="up" data-syn-text="reveal-up">A headline that wraps naturally on narrow screens</h2>
<h2 id="start" data-syn-text="reveal-start">Build with confidence</h2>
<h2 id="rtl" dir="rtl" data-syn-text="reveal-start">مرحبا بالعالم</h2>
<h2 id="center" data-syn-text="reveal-center">Make every word count</h2>
<h2 id="unknown" data-syn-text="unknown">Unknown stays static</h2>
<h2 id="normal">Normal stays static</h2>
</main><h2 id="outside" data-syn-text="reveal-up">Outside stays static</h2>'''
IDS = ("up", "start", "rtl", "center")


def run(browser):
    page = browser.new_page(viewport={"width": 320, "height": 900})
    page.set_content(HTML)
    page.add_style_tag(content=(ROOT / "src/motion.css").read_text())
    def state(id):
        return page.locator("#" + id).evaluate("""el => {
          const s = getComputedStyle(el);
          const a = el.getAnimations()[0];
          return {name:s.animationName, count:s.animationIterationCount,
            clip:s.clipPath, duration:s.animationDuration,
            frames:a?.effect.getKeyframes().map(f => f.clipPath) ?? [],
            text:el.textContent, width:el.offsetWidth, height:el.offsetHeight};
        }""")
    expected = ("syn-text-reveal-up", "syn-text-reveal-start",
                "syn-text-reveal-start-rtl", "syn-text-reveal-center")
    initial = [state(i) for i in IDS]
    assert [s["name"] for s in initial] == list(expected), initial
    for s in initial:
        assert s["count"] == "1" and s["duration"] == "0.65s", s
        assert len(s["frames"]) == 2, s
    assert initial[1]["frames"][0] != initial[2]["frames"][0]
    assert all(state(i)["name"] == "none" for i in ("unknown", "normal", "outside"))
    page.wait_for_timeout(750)
    for i, before in zip(IDS, initial):
        after = state(i)
        assert after["clip"] == "none", after
        assert (before["width"], before["height"], before["text"]) == (after["width"], after["height"], after["text"])
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for prefs in ({"reduced_motion":"reduce"}, {"forced_colors":"active"},
                  {"contrast":"more"}, {"media":"print"}):
        page.emulate_media(**({"media":"screen", "reduced_motion":"no-preference",
                               "forced_colors":"none", "contrast":"no-preference"} | prefs))
        page.set_content(HTML)
        page.add_style_tag(content=(ROOT / "src/motion.css").read_text())
        for i in IDS:
            s = state(i)
            assert s["name"] == "none" and s["clip"] == "none", (prefs, s)
        page.emulate_media(media="screen", reduced_motion="no-preference",
                           forced_colors="none", contrast="no-preference")
    page.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        path = os.environ.get("SYNTYR_CHROMIUM")
        browser = p.chromium.launch(executable_path=path) if path else p.chromium.launch()
        try:
            run(browser)
            print("Text reveal browser checks passed")
        finally:
            browser.close()
