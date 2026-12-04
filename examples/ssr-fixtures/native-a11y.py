"""State-specific local native SSR accessibility probe; no external network."""
import argparse
import json
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

def main():
    p = argparse.ArgumentParser()
    p.add_argument("framework", choices=["django","laravel","phoenix","rails"])
    p.add_argument("origin")
    p.add_argument("--axe", type=Path, required=True)
    p.add_argument("--output", type=Path, required=True)
    args = p.parse_args()
    origin = urlsplit(args.origin)
    if (origin.scheme != "http" or origin.hostname != "127.0.0.1" or not origin.port
        or origin.path or origin.query or origin.fragment or origin.username or origin.password):
        p.error("Loopback origin required")
    findings = []
    with sync_playwright() as pw:
        with pw.chromium.launch(headless=True) as browser:
            for width in [390, 1280]:
                page = browser.new_page(viewport={"width":width,"height":900})
                errors = []
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.route("**/*", lambda route: route.continue_() if
                    urlsplit(route.request.url).netloc == origin.netloc else route.abort())
                def audit(state):
                    page.add_script_tag(path=str(args.axe.resolve()))
                    result = page.evaluate("""async () => axe.run(document, {
                      runOnly: {type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}
                    })""")
                    row = {"width": width, "state": state}
                    for category in ("violations","incomplete"):
                        row[category] = [{"rule":r["id"], "target":n["target"], "summary":n.get("failureSummary")}
                            for r in result[category] for n in r["nodes"]]
                    findings.append(row)
                    print(f'{args.framework} {width} {state}: {len(row["violations"])} violations, {len(row["incomplete"])} incomplete')
                if args.framework in ("django","rails"):
                    path = "/syntyr/projects/" if args.framework == "django" else "/syntyr/projects"
                    page.goto(args.origin + path)
                    field = page.get_by_role("searchbox", name="Search projects")
                    audit("initial")
                    field.focus()
                    expect(field).to_be_focused()
                    field.fill("airport")
                    field.press("Enter")
                    expect(page.get_by_role("status")).to_have_text("1 project found")
                    audit("filtered")
                    field.fill("not a matching project")
                    field.press("Enter")
                    expect(page.get_by_role("status")).to_have_text("0 projects found")
                    audit("empty")
                    page.get_by_role("link", name="Clear").click()
                    expect(page.get_by_role("status")).to_have_text("3 projects found")
                else:
                    page.goto(args.origin + ("/livewire" if args.framework=="laravel" else "/"))
                    if args.framework == "laravel":
                        page.wait_for_function("() => Boolean(window.Livewire)")
                    else:
                        expect(page.locator("[data-phx-main].phx-connected")).to_have_count(1)
                    field=page.get_by_role("textbox",name="Campaign name")
                    submit=page.get_by_role("button",name="Save campaign")
                    audit("initial")
                    field.focus()
                    expect(field).to_be_focused()
                    field.press("Enter")
                    expect(page.locator("#campaign-name-error")).to_be_visible()
                    expect(field).to_have_attribute("aria-invalid","true")
                    expect(field).to_have_attribute("aria-describedby","campaign-name-error")
                    audit("invalid")
                    field.fill("Campaign alpha")
                    submit.click()
                    expect(page.get_by_role("status")).to_have_text("Saved: Campaign alpha")
                    expect(field).to_have_attribute("aria-invalid","false")
                    audit("saved")
                assert not errors, errors
                page.close()
    args.output.write_text(json.dumps({"framework":args.framework,"findings":findings},indent=2)+"\n")
    return int(any(r["violations"] for r in findings))

if __name__ == "__main__":
    raise SystemExit(main())
