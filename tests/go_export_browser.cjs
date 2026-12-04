// Maintainer-only optional browser qualification of the two extracted Go binaries.
// Usage: PLAYWRIGHT_MODULE=... AXE_PATH=... node tests/go_export_browser.cjs /path/to/stdlib-bin /path/to/templ-bin
const assert = require("node:assert/strict");
const {spawn} = require("node:child_process");
const {mkdtemp, rm} = require("node:fs/promises");
const {createServer} = require("node:net");
const {tmpdir} = require("node:os");
const path = require("node:path");
const {chromium, firefox} = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const axePath = process.env.AXE_PATH;
if (!axePath || process.argv.length !== 4) throw new Error("Require AXE_PATH and two binary paths");

async function allocatePort() {
  const listener = createServer();
  await new Promise((resolve, reject) => listener.once("error", reject).listen(0, "127.0.0.1", resolve));
  const port = listener.address().port;
  await new Promise(resolve => listener.close(resolve));
  return port;
}
async function start(binary, cwd, children) {
  const port = await allocatePort();
  const url = "http://127.0.0.1:" + port;
  const child = spawn(path.resolve(binary), ["-addr", "127.0.0.1:" + port], {cwd, stdio: "ignore"});
  children.push(child);
  for (let n = 0; n < 100; n++) {
    if (child.exitCode !== null) throw new Error("Binary exited before HTTP readiness");
    try {
      if ((await fetch(url + "/")).ok) return url;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 25));
  }
  throw new Error("Binary did not become ready");
}

async function qualify(browser, url) {
  const context = await browser.newContext({viewport: {width: 375, height: 800}, javaScriptEnabled: false});
  try {
    const page = await context.newPage();
    const response = await page.goto(url);
    assert.equal(response.status(), 200);
    const css = await context.request.get(url + "/assets/syntyr.core.css");
    assert.equal(css.status(), 200);
    assert.match(css.headers()["content-type"], /^text\/css/);
    const search = page.getByRole("searchbox", {name: "Find a resource"});
    const button = page.getByRole("button", {name: "Search"});
    await search.focus();
    await page.keyboard.press("Tab");
    assert.equal(await button.evaluate(el => el === document.activeElement), true);
    const contract = await page.evaluate(() => {
      const selectors = [".syn-field", ".syn-input", ".syn-button", ".syn-alert", ".syn-table"];
      return {
        classes: selectors.map(s => document.querySelector(s).className),
        styles: selectors.map(s => {
          const css = getComputedStyle(document.querySelector(s));
          return [css.display, css.backgroundColor, css.color, css.borderRadius, css.fontSize];
        }),
        rows: Array.from(document.querySelectorAll("tbody tr"), tr => tr.textContent.replace(/\s+/g, " ").trim()),
        noScript: !document.querySelector("script"),
        noOverflow: document.documentElement.scrollWidth <= innerWidth + 1
      };
    });
    assert.equal(contract.noScript, true);
    assert.equal(contract.noOverflow, true);
    assert.equal(await page.getByRole("table", {name: "Matching resources"}).count(), 1);
    await search.fill("CRM");
    await Promise.all([page.waitForURL("**/?q=CRM"), button.click()]);
    assert.equal(await page.getByRole("rowheader", {name: "CRM"}).count(), 1);
    const payload = '<img src=x onerror=alert(1)>';
    await page.goto(url + "/?q=" + encodeURIComponent(payload));
    assert.equal(await search.inputValue(), payload);
    assert.equal(await page.locator("img").count(), 0);
    const invalid = await page.goto(url + "/?q=" + "x".repeat(81));
    assert.equal(invalid.status(), 400);
    assert.equal(await search.getAttribute("aria-invalid"), "true");
    assert.equal(await page.getByRole("table").count(), 0);
    const described = await search.getAttribute("aria-describedby");
    assert.equal(await page.locator("#" + described).count(), 1);
    // Whitespace in templ and Go template markup differs; compare normalized cell values.
    contract.rows = await (async () => {
      await page.goto(url);
      return page.locator("tbody tr").evaluateAll(rows => rows.map(row => Array.from(row.cells, cell => cell.textContent.trim())));
    })();
    return contract;
  } finally { await context.close(); }
}

(async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), "syntyr-go-browser-"));
  const children = [];
  try {
    const urls = await Promise.all(process.argv.slice(2).map(binary => start(binary, cwd, children)));
    for (const [name, engine] of [["chromium", chromium], ["firefox", firefox]]) {
      const executablePath = name === "chromium" ? process.env.CHROMIUM_EXECUTABLE : process.env.FIREFOX_EXECUTABLE;
      const browser = await engine.launch({headless: true, ...(executablePath ? {executablePath} : {})});
      try {
        const contracts = [];
        for (const [i, url] of urls.entries()) {
          contracts.push(await qualify(browser, url));
          const page = await browser.newPage({viewport: {width: 375, height: 800}});
          try {
            for (const route of ["/", "/?q=CRM", "/?q=" + "x".repeat(81)]) {
              await page.goto(url + route);
              await page.addScriptTag({path: axePath});
              const result = await page.evaluate(async () => {
                const report = await axe.run();
                return {violations: report.violations.map(v => ({id: v.id, targets: v.nodes.map(n => n.target)})),
                  incomplete: report.incomplete.map(v => ({id: v.id, targets: v.nodes.map(n => n.target)}))};
              });
              console.log(name, i === 0 ? "stdlib" : "templ", route, JSON.stringify(result));
              assert.equal(result.violations.length, 0, JSON.stringify(result));
            }
          } finally { await page.close(); }
        }
        assert.deepEqual(contracts[0], contracts[1]);
        console.log(name + " rendering, computed CSS, native keyboard, escaping and error parity PASS");
      } finally { await browser.close(); }
    }
  } finally {
    for (const child of children) child.kill();
    await rm(cwd, {recursive: true, force: true});
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
