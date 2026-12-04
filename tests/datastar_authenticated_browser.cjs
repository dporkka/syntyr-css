/* Optional real runtime test using synthetic local authentication only. */
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const playwright = require("playwright");
const engine = process.env.SYNTYR_BROWSER || "chromium";
assert.ok(["chromium","firefox","webkit"].includes(engine));

(async () => {
  const {createAuthenticatedFragmentServer} = await import("../examples/server-components-node/fragments/server.mjs");
  const server = createAuthenticatedFragmentServer({
    authorize: req => req.headers.authorization === "Bearer fixture-only",
    runtime: fs.readFileSync(process.env.DATASTAR_JS_PATH),
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const origin = "http://127.0.0.1:" + server.address().port;
  let browser;
  try {
    browser = await playwright[engine].launch({headless:true,
      ...(engine === "chromium" && process.env.SYNTYR_CHROMIUM_EXECUTABLE ? {executablePath:process.env.SYNTYR_CHROMIUM_EXECUTABLE} : {})});
    const denied = await browser.newPage();
    assert.equal((await denied.goto(origin + "/datastar")).status(), 403);
    assert.equal(await denied.locator("#resource-workspace").count(), 0);
    await denied.close();
    const context = await browser.newContext({extraHTTPHeaders:{Authorization:"Bearer fixture-only"}});
    // Block all nonlocal traffic and verify the page loads only host-owned assets.
    const external = [];
    await context.route("**/*", route => {
      if (new URL(route.request().url()).origin === origin) return route.continue();
      external.push(route.request().url());
      return route.abort();
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(String(error)));
    assert.equal((await page.goto(origin + "/datastar")).status(), 200);
    await page.locator("#resource-query").fill("CRM");
    const response = page.waitForResponse(r => r.url().includes("datastar=") && r.headers()["content-type"]?.includes("text/event-stream"));
    await page.getByRole("button",{name:"Search"}).click();
    assert.equal((await response).status(), 200);
    await page.getByRole("rowheader",{name:"CRM",exact:true}).waitFor();
    await page.getByRole("rowheader",{name:"Billing",exact:true}).waitFor({state:"detached"});
    assert.equal(await page.locator("body").getAttribute("data-syn-theme"), "studio");
    assert.deepEqual(external, []);
    assert.deepEqual(errors, []);
    if (process.env.SYNTYR_AXE_PATH) {
      await page.addScriptTag({path:process.env.SYNTYR_AXE_PATH});
      const result = await page.evaluate(async () => {
        const r=await axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}});
        return {violations:r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),incomplete:r.incomplete.reduce((n,v)=>n+v.nodes.length,0)};
      });
      console.log("AXE "+engine+" authenticated "+JSON.stringify(result));
      assert.deepEqual(result.violations,[]);
    }
    await context.close();
    const fallback = await browser.newContext({javaScriptEnabled:false,extraHTTPHeaders:{Authorization:"Bearer fixture-only"}});
    const plain = await fallback.newPage();
    await plain.goto(origin + "/datastar");
    await plain.locator("#resource-query").fill("CRM");
    await plain.getByRole("button",{name:"Search"}).click();
    await plain.getByRole("rowheader",{name:"CRM",exact:true}).waitFor();
    assert.match(plain.url(), /q=CRM/);
    await fallback.close();
    console.log("PASS "+engine+" authenticated native GET and real pinned Datastar SSE, denial and self-hosted asset boundary");
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(err => {console.error(err); process.exitCode=1;});
