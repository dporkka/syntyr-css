/* Real browser acceptance against an explicitly started local Go templ fixture. */
"use strict";
const assert = require("node:assert/strict");
const playwright = require("playwright");
const engine = process.env.SYNTYR_BROWSER || "chromium";
assert.ok(["chromium","firefox","webkit"].includes(engine));
const url = new URL(process.env.SYNTYR_TEMPLATE_URL);
assert.equal(url.protocol,"http:");
assert.equal(url.hostname,"127.0.0.1");

(async () => {
  const browser = await playwright[engine].launch({headless:true});
  try {
    const context = await browser.newContext();
    const external = [];
    await context.route("**/*", route => {
      if (new URL(route.request().url()).origin === url.origin) return route.continue();
      external.push(route.request().url()); return route.abort();
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(String(error)));
    assert.equal((await page.goto(url.href)).status(),200);
    await page.locator("#resource-query").fill("CRM");
    const patch = page.waitForResponse(r=>r.url().includes("datastar=") && r.headers()["content-type"]?.includes("text/event-stream"));
    await page.getByRole("button",{name:"Search"}).click();
    assert.equal((await patch).status(),200);
    await page.getByRole("rowheader",{name:"CRM",exact:true}).waitFor();
    await page.getByRole("rowheader",{name:"Billing",exact:true}).waitFor({state:"detached"});
    assert.equal(await page.locator("body").getAttribute("data-syn-theme"),"studio");
    assert.deepEqual(external,[]);
    assert.deepEqual(errors,[]);
    await context.close();
    const fallback = await browser.newContext({javaScriptEnabled:false});
    const native = await fallback.newPage();
    await native.goto(url.href);
    await native.getByRole("link",{name:"Next"}).click();
    assert.match(native.url(),/\/datastar\?page=2$/);
    await native.locator("#resource-query").fill("CRM");
    await native.getByRole("button",{name:"Search"}).click();
    await native.getByRole("rowheader",{name:"CRM",exact:true}).waitFor();
    assert.match(native.url(),/q=CRM/);
    await fallback.close();
    console.log("PASS "+engine+" Go templ real Datastar SSE, native search/pagination and same-origin runtime");
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
