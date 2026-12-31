/* Optional real-browser studio and export regression; no network service needed. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
(async () => {
  const browser = await chromium.launch({headless: true, ...(process.env.SYNTYR_CHROMIUM_EXECUTABLE ? {executablePath: process.env.SYNTYR_CHROMIUM_EXECUTABLE} : {})});
  try {
    for (const width of [390, 1280]) {
      const page = await browser.newPage({viewport: {width, height: 850}, acceptDownloads:true});
      await page.route(/^https?:\/\//, r => r.abort());
      await page.goto(pathToFileURL(path.resolve(__dirname, "../docs/playground.html")).href + "#component=catalog-button-motion-title");
      const frame = page.frameLocator("#playground-preview");
      const button = frame.locator(".syn-button--shimmer");
      await button.waitFor();
      assert.equal(await page.locator("#studio-button-radius").isDisabled(),true);
      const details = page.locator("#playground-button-card-studio");
      await details.locator("summary").click();
      await page.locator("#studio-enable").check();
      assert.equal(await page.locator("#studio-button-radius").isDisabled(),false);
      for (const [key,value] of [["button-radius","18"],["button-padding","24"],["button-border","3"],["panel-border","2"]]) {
        await page.locator("#studio-"+key).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}));},value);
      }
      await page.waitForFunction(()=>{
        const d=document.querySelector("#playground-preview").contentDocument;
        const b=d?.querySelector(".syn-button--shimmer");
        if(!b)return false;
        const style=d.defaultView.getComputedStyle(b);
        return style.borderTopLeftRadius==="18px"&&style.paddingInlineStart==="24px"&&style.borderTopWidth==="3px";
      });
      assert.equal(await page.locator("#studio-button-radius-value").innerText(),"18px");
      assert.equal(await frame.getByRole("button",{name:"Saving…"}).isDisabled(),true);
      const download = async (format) => {
        await page.locator("#playground-format").selectOption(format);
        const [result] = await Promise.all([page.waitForEvent("download"),page.locator("#playground-download").click()]);
        return fs.readFileSync(await result.path(),"utf8");
      };
      const html=await download("html");
      assert.match(html,/--syn-button-radius: 18px/);
      assert.match(html,/--syn-panel-border-width: 2px/);
      assert.match(html,/syntyr.motion.css/);
      assert.doesNotMatch(html,/<script/);
      const datastar=await download("datastar");
      assert.match(datastar,/datastar-v1.0.5.js/);
      assert.match(datastar,/aria-busy="true"/);
      assert.doesNotMatch(datastar,/datastar-pro/);
      await page.locator("#playground-example").selectOption("catalog-image-bento-title");
      const image=frame.locator("img");
      await image.waitFor();
      await page.waitForFunction(()=>{
        const d=document.querySelector("#playground-preview").contentDocument;
        const panel=d?.querySelector(".syn-bento-card--wide");
        return panel && d.defaultView.getComputedStyle(panel).borderTopWidth==="2px";
      });
      const bento=await download("datastar");
      assert.match(bento,/syntyr.recipes.css/);
      assert.match(bento,/gallery-architecture.svg/);
      assert.match(bento,/syn-bento-card--wide/);
      await page.locator("#studio-enable").uncheck();
      const reset=await download("html");
      assert.doesNotMatch(reset,/--syn-button-radius: 18px/);
      assert.equal(await page.locator("#studio-button-radius").isDisabled(),true);
      console.log("PASS",width,"studio controls, computed geometry, HTML/Datastar exports, bento and reset");
      await page.close();
    }
    console.log("TOTAL 2");
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
