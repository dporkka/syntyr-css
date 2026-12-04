"use strict";
const assert = require("node:assert/strict");
const playwright = require("playwright");
const engine = process.env.SYNTYR_BROWSER || "chromium";
assert.ok(["chromium","firefox","webkit"].includes(engine));
const url = new URL(process.env.SYNTYR_AXUM_URL);
assert.equal(url.protocol,"http:");
assert.equal(url.hostname,"127.0.0.1");
async function audit(page,label) {
  if (!process.env.SYNTYR_AXE_PATH) return;
  await page.addScriptTag({path:process.env.SYNTYR_AXE_PATH});
  const r=await page.evaluate(async()=> {
    const report=await axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}});
    return {violations:report.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),incomplete:report.incomplete.reduce((n,v)=>n+v.nodes.length,0)};
  });
  console.log("AXE "+engine+" "+label+" "+JSON.stringify(r));
  assert.deepEqual(r.violations,[]);
}
(async()=>{
  const browser=await playwright[engine].launch({headless:true});
  try {
    const context=await browser.newContext();
    const external=[];
    await context.route("**/*",r=>{
      if(new URL(r.request().url()).origin===url.origin)return r.continue();
      external.push(r.request().url());return r.abort();
    });
    const page=await context.newPage();
    const errors=[];page.on("pageerror",e=>errors.push(String(e)));
    assert.equal((await page.goto(url.href)).status(),200);
    await audit(page,"axum-initial");
    const input=page.getByRole("searchbox",{name:"Project or owner"});
    await input.focus();
    await page.keyboard.type("Morgan");
    const patch=page.waitForResponse(r=>r.url().includes("datastar=")&&r.headers()["content-type"]?.includes("text/event-stream"));
    await page.keyboard.press("Enter");
    assert.equal((await patch).status(),200);
    await page.getByRole("rowheader",{name:"Customer portal",exact:true}).waitFor();
    await page.getByRole("rowheader",{name:"Billing",exact:true}).waitFor({state:"detached"});
    assert.equal(await page.locator("body").getAttribute("data-syn-theme"),"studio");
    await audit(page,"axum-filtered");
    assert.deepEqual(external,[]);
    assert.deepEqual(errors,[]);
    await context.close();
    const fallback=await browser.newContext({javaScriptEnabled:false});
    const native=await fallback.newPage();await native.goto(url.href);
    await native.getByRole("searchbox",{name:"Project or owner"}).fill("Morgan");
    await native.getByRole("button",{name:"Search projects"}).click();
    await native.getByRole("rowheader",{name:"Customer portal",exact:true}).waitFor();
    assert.match(native.url(),/q=Morgan/);
    await fallback.close();
    console.log("PASS "+engine+" Axum Askama real Datastar, keyboard search and native fallback");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
