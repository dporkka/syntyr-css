/* Run against a local generated site: node tests/localized_discovery_browser.cjs /path/to/preview
   Optional PLAYWRIGHT_MODULE and CHROMIUM_EXECUTABLE override installed developer tooling. */
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve(process.argv[2]);
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  let file = path.resolve(root, "." + pathname);
  if (file !== root && !file.startsWith(root + path.sep)) {res.writeHead(403).end(); return;}
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  const types = {".html":"text/html; charset=utf-8", ".js":"text/javascript", ".css":"text/css", ".svg":"image/svg+xml"};
  if (!fs.existsSync(file)) {res.writeHead(404).end(); return;}
  res.setHeader("Content-Type", types[path.extname(file)] || "application/octet-stream");
  fs.createReadStream(file).pipe(res);
});
(async () => {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  let browser;
  try {
    browser = await chromium.launch({headless:true, ...(process.env.CHROMIUM_EXECUTABLE ? {executablePath:process.env.CHROMIUM_EXECUTABLE} : {})});
    const base = "http://127.0.0.1:" + server.address().port;
    const context = await browser.newContext({viewport:{width:320,height:800}});
    const page = await context.newPage();
    const errors=[];
    page.on("pageerror", err => errors.push(err.message));
    for (const [prefix,dir] of [["pt-br","ltr"],["es","ltr"],["zh-cn","ltr"],["ja","ltr"],["de","ltr"],["fr","ltr"],["ar","rtl"]]) {
      for (const section of ["","start/","search/"]) {
        const response = await page.goto(base + "/" + prefix + "/" + section);
        assert.equal(response.status(),200);
        assert.equal(await page.locator("html").getAttribute("dir"),dir);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),true,prefix+"/"+section);
      }
    }
    await page.goto(base+"/pt-br/search/");
    const search=page.locator("#site-search-input");
    await search.fill("formulario");
    assert.ok(await page.locator("[data-search-entry]:visible").count()>0);
    await search.fill("--syn-accent");
    assert.ok(await page.locator('[data-search-kind="token"]:visible').count()>0);
    await search.fill("syn-button--primary");
    assert.ok(await page.locator('[data-search-kind="component"]:visible').count()>0);
    await page.goto(base+"/ar/search/");
    await page.locator("#site-search-input").fill("نماذج");
    assert.ok(await page.locator('[data-search-kind="component"]:visible').count()>0);
    await page.goto(base+"/");
    let release;
    const loading = new Promise(resolve => { release = resolve; });
    await page.route("**/assets/library-index.json", async route => {
      await loading;
      await route.continue();
    });
    await page.keyboard.press("Control+k");
    const query = page.locator("#library-query");
    await query.fill("data table");
    await page.keyboard.press("Shift+Tab");
    release();
    const first = page.locator("#library-matches a").first();
    await page.waitForFunction(()=>document.querySelector("#library-matches a")?.textContent.includes("Accessible data tables"));
    assert.equal(await page.evaluate(()=>document.activeElement.textContent), "Close");
    await page.keyboard.press("Tab");
    await page.keyboard.press("ArrowDown");
    assert.ok(await first.evaluate(a=>a===document.activeElement));
    await page.keyboard.press("Escape");
    await page.waitForFunction(()=>document.activeElement.matches("[data-global-search]"));
    await page.keyboard.press("Control+k");
    await query.fill("syn-button--primary");
    await first.click();
    await page.waitForURL("**/docs/components.html");
    await page.keyboard.press("Control+k");
    await page.waitForFunction(()=>document.querySelector("#library-matches a")?.textContent.includes("syn-button--primary"));
    await query.fill("data table");
    await page.getByRole("link",{name:"Open full search"}).click();
    await page.waitForURL("**/search/#site-search-input?q=data%20table");
    assert.equal(new URL(page.url()).search, "");
    assert.equal(await page.locator("[data-search-entry]:visible a").first().innerText(),"Accessible data tables");
    await page.waitForFunction(()=>document.activeElement.id==="site-search-input");
    assert.deepEqual(errors,[]);
    await page.setViewportSize({width:1200,height:800});
    await page.goto(base+"/docs/catalog.html?lang=pt-BR");
    assert.ok(await page.locator(".catalog-content").evaluate(el => el.clientWidth > 720 && el.getBoundingClientRect().top < 200));
    assert.ok(await page.locator("#catalog-framework-stylesheet").evaluate(el => el.sheet && el.href.startsWith(location.origin+"/v/")));
    await page.setViewportSize({width:320,height:800});
    assert.equal(await page.locator('label[for="catalog-search"]').textContent(),"Encontrar componente");
    assert.equal(await page.locator("#catalog-buttons-title").textContent(),"Botões");
    await page.goto(base+"/docs/blocks.html");
    assert.equal(await page.locator("#catalog-language").inputValue(),"pt-BR");
    assert.equal(await page.locator('label[for="blocks-search"]').textContent(),"Buscar blocos");
    await page.locator("#catalog-language").selectOption("es");
    await page.waitForURL("**/docs/blocks.html?lang=es");
    assert.equal(await page.locator("#block-title-hero-product").textContent(),"Portada de lanzamiento de producto");
    for (const [language, title] of [["zh-CN","按钮"],["ja","ボタン"],["de","Schaltflächen"],["fr","Boutons"],["ar","الأزرار"]]) {
      await page.goto(base+"/docs/catalog.html?lang="+language);
      assert.equal(await page.locator("#catalog-language").inputValue(),language);
      assert.equal(await page.locator("#catalog-buttons-title").textContent(),title);
      assert.equal(await page.locator("#catalog-buttons-title").getAttribute("lang"),language);
    }
    await page.goto(base+"/ar/search/");
    await page.locator('[data-site-language="ja"]').click();
    await page.waitForURL("**/ja/search/");
    await page.goto(base+"/docs/components.html");
    assert.equal(new URL(page.url()).pathname,"/docs/components.html");
    await page.keyboard.press("Control+k");
    await page.waitForURL("**/ja/search/#site-search-input");
    await page.waitForFunction(()=>document.activeElement.id==="site-search-input");
    await page.goto(base+"/ar/start/");
    await page.keyboard.press("Control+k");
    await page.waitForURL("**/ar/search/#site-search-input");
    await page.waitForFunction(()=>document.activeElement.id==="site-search-input");
    assert.deepEqual(errors,[]);
    await context.close();
    const staticContext=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:800}});
    const staticPage=await staticContext.newPage();
    await staticPage.goto(base+"/ar/search/");
    assert.equal(await staticPage.locator("#site-search-controls").isVisible(),false);
    assert.ok(await staticPage.locator('[data-search-kind="component"]:visible').count()>40);
    await staticContext.close();
    console.log("PASS: 21 localized mobile routes; component/token/Arabic search; Ctrl+K focus; no-JS Arabic directory; eight catalog locales; explicit preference across documentation; no page errors");
  } finally { if(browser) await browser.close(); server.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
