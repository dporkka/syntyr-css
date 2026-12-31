/* Optional real-browser acceptance; canonical source is independent of user edits. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {execFileSync} = require("node:child_process");
const {pathToFileURL} = require("node:url");
const engines = require(process.env.SYNTYR_PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve(__dirname, "..");
(async () => {
  const name=process.env.SYNTYR_BROWSER || "chromium";
  const executablePath=process.env["SYNTYR_TEST_"+name.toUpperCase()+"_EXECUTABLE"];
  const browser=await engines[name].launch({headless:true,...(executablePath?{executablePath}:{})});
  try {
    for (const width of [390,1280]) {
      const page=await browser.newPage({viewport:{width,height:850},acceptDownloads:true});
      await page.route(/^https?:\/\//,r=>r.abort());
      await page.goto(pathToFileURL(path.join(root,"docs/playground.html")).href+"#component=catalog-button-motion-title");
      const download=page.locator("#playground-download-tsx");
      const selected=page.locator("#playground-example");
      await download.waitFor();
      assert.equal(await selected.inputValue(),"catalog-button-motion-title");
      assert.equal(await download.isDisabled(),false);
      // The editor is intentionally not the source of canonical TSX.
      await page.locator("#playground-markup").evaluate(el=>{el.value='<p>unreviewed editor text</p>';el.dispatchEvent(new Event("input",{bubbles:true}));});
      const receipt=await Promise.all([page.waitForEvent("download"),download.click()]);
      assert.equal(receipt[0].suggestedFilename(),"catalog-button-motion-title.tsx");
      const text=fs.readFileSync(await receipt[0].path(),"utf8");
      const expected=execFileSync("python3",["scripts/export_catalog_tsx.py","--release","0.3.0-alpha.5","catalog-button-motion-title"],{cwd:root,encoding:"utf8"});
      assert.equal(text,expected);
      assert.ok(!text.includes("unreviewed editor text"));
      await selected.selectOption("metrics");
      assert.equal(await download.isDisabled(),true);
      await selected.selectOption("datastar-filter");
      assert.equal(await download.isDisabled(),true);
      const block=await selected.locator('option[value^="block-"]').first().getAttribute("value");
      assert.ok(block);
      await selected.selectOption(block);
      assert.equal(await download.isDisabled(),true);
      await selected.selectOption("catalog-image-bento-title");
      assert.equal(await download.isDisabled(),false);
      const bento=await Promise.all([page.waitForEvent("download"),download.click()]);
      assert.equal(bento[0].suggestedFilename(),"catalog-image-bento-title.tsx");
      assert.equal(fs.readFileSync(await bento[0].path(),"utf8"),execFileSync("python3",["scripts/export_catalog_tsx.py","--release","0.3.0-alpha.5","catalog-image-bento-title"],{cwd:root,encoding:"utf8"}));
      console.log("PASS",name,width,"canonical byte parity, no edited markup, starter/reactive/block denial");
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
