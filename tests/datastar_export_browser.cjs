/* Optional real Chromium/Datastar Core acceptance for exported HTML. */
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {pathToFileURL} = require("node:url");
const {createHash} = require("node:crypto");
const playwright = require("playwright");
const engine = process.env.SYNTYR_BROWSER || "chromium";
assert.ok(["chromium", "firefox", "webkit"].includes(engine));

const root = path.resolve(__dirname, "..");
const bundle = fs.readFileSync(process.env.DATASTAR_JS_PATH);
assert.equal(createHash("sha256").update(bundle).digest("hex"),
  "7380e0344b7f937d80ad70ededa1c28578173157ee4748be1850991491d911fd");

(async () => {
  const browser = await playwright[engine].launch({headless: true,
    ...(engine === "chromium" && process.env.SYNTYR_CHROMIUM_EXECUTABLE ? {executablePath: process.env.SYNTYR_CHROMIUM_EXECUTABLE} : {})});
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
    const recipes = await page.evaluate(() => {
      const api = window.SYNTYR_PLAYGROUND_SNIPPET;
      return api.configuredDocument({theme: "studio", module: "syntyr.core.css", format: "datastar",
        markup: api.reactiveMarkup("disclosure", "details") + api.reactiveMarkup("toggle", "prefs") +
          api.reactiveMarkup("views", "dashboard")});
    });
    const origin = "http://syntyr-export.test";
    const fixtures = new Map([
      ["/download.html", ["text/html", html]],
      ["/two.html", ["text/html", two]],
      ["/recipes.html", ["text/html", recipes]],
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
    await page.goto(origin + "/recipes.html");
    await page.getByText("Deployment details", {exact:true}).focus();
    await page.keyboard.press("Enter");
    await page.getByRole("status").filter({hasText:"Expanded"}).waitFor();
    assert.equal(await page.getByText("All checks are local examples.").isVisible(), true);
    await page.getByRole("checkbox", {name:"Enable notifications"}).check();
    await page.getByRole("status").filter({hasText:"Enabled locally"}).waitFor();
    await page.getByRole("radio", {name:"Activity"}).check();
    await page.getByRole("heading", {name:"Recent activity"}).waitFor();
    assert.equal(await page.getByRole("heading", {name:"Overview metrics"}).isVisible(), false);
    const noJs = await browser.newContext({javaScriptEnabled:false});
    await noJs.route(origin + "/**", route => {
      const fixture = fixtures.get(new URL(route.request().url()).pathname);
      return fixture ? route.fulfill({contentType: fixture[0], body: fixture[1]}) : route.abort();
    });
    const fallback = await noJs.newPage();
    await fallback.goto(origin + "/recipes.html");
    await fallback.getByText("Deployment details", {exact:true}).click();
    assert.equal(await fallback.getByText("All checks are local examples.").isVisible(), true);
    assert.equal(await fallback.getByRole("heading", {name:"Overview metrics"}).isVisible(), true);
    assert.equal(await fallback.getByRole("heading", {name:"Recent activity"}).isVisible(), true);
    await noJs.close();
    await page.goto(pathToFileURL(path.join(root, "docs/catalog.html")).href);
    const catalogFormat = page.locator("#catalog-export-format");
    assert.equal(await catalogFormat.inputValue({timeout:5000}), "html");
    await page.locator("#catalog-advanced summary").click();
    await catalogFormat.selectOption("datastar");
    // Force the documented manual-copy fallback, independent of clipboard permissions.
    await page.evaluate(() => Object.defineProperty(navigator, "clipboard", {configurable:true,value:undefined}));
    const card = page.locator('article[aria-labelledby="catalog-buttons-title"]');
    await card.locator("details.catalog-code-details > summary").click();
    await card.locator("[data-catalog-copy-page]").click();
    const source = await page.locator("[data-catalog-page-fallback] code").first().textContent();
    assert.match(source, /datastar-v1\.0\.5\.js/);
    assert.match(source, /0\.3\.0-alpha\.4/);
    assert.deepEqual(errors, []);
    console.log("PASS " + engine + " actual Datastar Core exports, catalog format, inert preview, native fallback, keyboard focus and isolated signal namespaces");
  } finally {
    await browser.close();
  }
})().catch(error => {console.error(error); process.exitCode = 1;});
