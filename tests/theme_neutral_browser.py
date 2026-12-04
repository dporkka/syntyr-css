"""Actual browser proof of opt-in neutral system mode and nested Geo roles."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
CSS = (ROOT / "dist/syntyr.core.css").read_text() + (ROOT / "dist/syntyr.geo.css").read_text()
HTML = """<section class="syn-root" data-syn-theme="auto" id="default" style="color:var(--syn-accent)">
<section data-syn-theme="auto" data-syn-auto-dark="neutral" id="neutral" style="color:var(--syn-accent)">
<section data-syn-theme="paper" data-syn-auto-dark="neutral" id="explicit" style="color:var(--syn-accent)"></section>
<section data-syn-theme="auto" id="reset" style="color:var(--syn-accent)"></section>
</section></section>"""
def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path=shutil.which("chromium"), args=["--no-sandbox"])
        for preference, expected in (("light", ["rgb(36, 88, 198)"]*2 + ["rgb(61, 57, 50)", "rgb(36, 88, 198)"]),
                                     ("dark", ["rgb(118, 231, 247)", "rgb(199, 208, 219)", "rgb(61, 57, 50)", "rgb(118, 231, 247)"])):
            page = browser.new_page(color_scheme=preference)
            page.set_content("<style>"+CSS+"</style>"+HTML)
            actual = [page.locator("#"+name).evaluate("e=>getComputedStyle(e).color") for name in ("default","neutral","explicit","reset")]
            assert actual == expected, (preference,actual,expected)
            print("PASS neutral/default/nested explicit/reset",preference)
            page.close()
        page = browser.new_page()
        page.set_content("<style>"+CSS+"</style><main class='syn-root' id='root'></main>")
        import json
        names=json.loads((ROOT/"metadata/theme-registry.v1.json").read_text())["named"]
        for name in names:
            values=page.evaluate("""name=>{
                const el=document.createElement('section');el.className='syn-geo-shell';el.dataset.synTheme=name;
                document.querySelector('#root').append(el);
                const css=getComputedStyle(el);
                return ['land','water','road','parcel','point','route','zone','floating'].map(k=>css.getPropertyValue('--syn-geo-'+k).trim());
            }""",name)
            assert all(values),(name,values)
        print("PASS eight Geo roles across",len(names),"palettes")
        browser.close()
if __name__=="__main__":
    main()
