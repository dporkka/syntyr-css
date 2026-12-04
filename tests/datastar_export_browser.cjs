/* Optional real Chromium/Datastar Core acceptance for exported HTML. */
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {pathToFileURL} = require("node:url");
const {createHash} = require("node:crypto");
const {chromium} = require("playwright");

const root = path.resolve(__dirname, "..");
const bundle = fs.readFileSync(process.env.DATASTAR_JS_PATH);
assert.equal(createHash("sha256").update(bundle).digest("hex"),
  "7380e0344b7f937d80ad70ededa1c28578173157ee4748be1850991491d911fd");

(async () => {
  const browser = await chromium.launch({headless: true,
    ...(process.env.SYNTYR_CHROMIUM_EXECUTABLE ? {executablePath: process.env.SYNTYR_CHROMIUM_EXECUTABLE} : {})});
  try {
    const context = await browser.newContext({acceptDownloads: true});
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(String(error)));
    await page.goto(pathToFileURL(path.join(root, "docs/playground.html")).href);
    const format = page.locator("#playground-format");
    assert.equal(await format.inputValue(), "html");
    await page.locator("#playground-example").selectOption("datastar-filter");
    assert.equal(await format.inputValue(), "datastar");
    const frame = page.frameLocator("#playground-preview");
    await frame.getByText("Local customer filter").waitFor();
    assert.equal(await frame.locator("script").count(), 0);
    assert.equal(await page.locator("#playground-preview").getAttribute("sandbox"), "allow-same-origin");
    const downloaded = page.waitForEvent("download");
    await page.locator("#playground-download").click();
    const download = await downloaded;
    assert.equal(download.suggestedFilename(), "syntyr-datastar.html");
    const html = fs.readFileSync(await download.path(), "utf8");
    assert.match(html, /datastar-v1\.0\.5\.js/);
    assert.match(html, /data-bind:_syn_demo_query/);
    const two = await page.evaluate(() => {
      const api = window.SYNTYR_PLAYGROUND_SNIPPET;
      return api.configuredDocument({theme: "studio", module: "syntyr.core.css", format: "datastar",
        markup: api.datastarFilter("first") + api.datastarFilter("second")});
    });
    const origin = "http://syntyr-export.test";
    const fixtures = new Map([
      ["/download.html", ["text/html", html]],
      ["/two.html", ["text/html", two]],
      ["/datastar-v1.0.5.js", ["text/javascript", bundle]],
      ["/syntyr.core.css", ["text/css", fs.readFileSync(path.join(root, "dist/syntyr.core.css"))]]
    ]);
    await context.route(origin + "/**", route => {
      const fixture = fixtures.get(new URL(route.request().url()).pathname);
      return fixture ? route.fulfill({contentType: fixture[0], body: fixture[1]}) : route.abort();
    });
    await page.goto(origin + "/download.html");
    const input = page.getByLabel("Filter customers (requires Datastar)");
    await input.focus();
    await input.fill("acme");
    await page.getByText("Globex", {exact: true}).waitFor({state: "hidden"});
    assert.equal(await page.getByText("Acme", {exact: true}).isVisible(), true);
    assert.equal(await input.evaluate(el => document.activeElement === el), true);
    await page.goto(origin + "/two.html");
    const panels = page.locator("section.syn-panel");
    await panels.nth(0).getByRole("searchbox").fill("globex");
    await panels.nth(0).getByText("Acme", {exact: true}).waitFor({state: "hidden"});
    assert.equal(await panels.nth(1).getByText("Acme", {exact: true}).isVisible(), true);
    await panels.nth(1).getByRole("searchbox").fill("initech");
    await panels.nth(1).getByText("Globex", {exact: true}).waitFor({state: "hidden"});
    assert.equal(await panels.nth(0).getByText("Globex", {exact: true}).isVisible(), true);
    assert.deepEqual(errors, []);
    console.log("PASS actual Datastar Core download, inert preview, keyboard focus and isolated signal namespaces");
  } finally {
    await browser.close();
  }
})().catch(error => {console.error(error); process.exitCode = 1;});
