"""Developer-only footer-link regression in both immutable and candidate CSS."""
import argparse
from pathlib import Path
import os

ROOT = Path(__file__).resolve().parents[1]

def check(browser, engine, root=ROOT):
    for width in (320, 390, 1280):
        page = browser.new_page(viewport={"width": width, "height": 800}, reduced_motion="reduce")
        try:
            page.goto((root / "docs/catalog.html").as_uri(), wait_until="load")
            for mode in ("published-alpha4", "source-alpha5"):
                page.locator("#catalog-release-filter").select_option(mode)
                page.wait_for_function("document.querySelector('#catalog-framework-stylesheet').sheet !== null")
                links = page.locator("#catalog-footer-example-title + footer nav a")
                assert links.count() == 3
                for link in links.all():
                    link.focus()
                    link.evaluate("el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})")
                    misses = link.evaluate("""el=>{
                      const range=document.createRange();range.selectNodeContents(el);
                      return [...range.getClientRects()].flatMap(r=>[.12,.3,.5,.7,.88].flatMap(x=>[.2,.5,.8].map(y=>{
                        const hit=document.elementFromPoint(Math.round(r.left+r.width*x),Math.round(r.top+r.height*y));
                        return hit && (hit===el||el.contains(hit)||hit.contains(el))?null:{link:el.textContent,hit:hit?.textContent?.slice(0,40)};
                      }))).filter(Boolean);
                    }""")
                    assert not misses, (engine, width, mode, misses)
        finally:
            page.close()
    print(f"PASS {engine}: 6 viewport/release contexts, 18 unobscured native footer links", flush=True)

def main():
    from playwright.sync_api import sync_playwright
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browsers",nargs="+",choices=("chromium","firefox","webkit"),default=["chromium"])
    parser.add_argument("--root",type=Path,default=ROOT,help="Use a separate checked-out candidate")
    args=parser.parse_args()
    with sync_playwright() as p:
        for engine in args.browsers:
            options={"headless":True}
            executable=os.environ.get("SYNTYR_"+engine.upper()+"_EXECUTABLE")
            if executable:
                options["executable_path"]=executable
            browser=getattr(p,engine).launch(**options)
            try:
                check(browser,engine,args.root.resolve())
            finally:
                browser.close()

if __name__ == "__main__":
    main()
