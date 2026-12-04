const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  const target = path.resolve(root, '.' + new URL(req.url, 'http://localhost').pathname);
  if (!target.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  const mime = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml'};
  res.setHeader('Content-Type', mime[path.extname(target)] || 'application/octet-stream');
  fs.createReadStream(target).on('error', () => { res.statusCode=404; res.end(); }).pipe(res);
});
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  let browser;
  try {
    browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_PATH || undefined});
    const context = await browser.newContext({viewport:{width:320,height:800}, permissions:['clipboard-read','clipboard-write']});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(origin + '/docs/trust-assets.html');
    assert.equal(await page.locator('.asset-card:visible').count(), 24);
    assert.equal(await page.locator('.asset-card img').evaluateAll(imgs => imgs.filter(i => i.complete && i.naturalWidth > 0).length), 48);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.locator('#asset-search').fill('30-day');
    assert.equal(await page.locator('.asset-card:visible').count(), 1);
    const card = page.locator('.asset-card:visible');
    await card.locator('summary').first().click();
    const expected = await card.locator('textarea').first().inputValue();
    await card.getByRole('button', {name:'Copy HTML'}).click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), expected);
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {value:{writeText:async()=>{throw Error('blocked')}}}));
    await card.getByRole('button', {name:'Copy SVG'}).click();
    assert.match(await page.locator('#asset-status').textContent(), /Text selected/);
    await page.locator('#asset-search').fill('no match 123');
    assert.equal(await page.locator('.asset-card:visible').count(), 0);
    await page.locator('#asset-search').fill('');
    assert.equal(await page.locator('.asset-card:visible').count(), 24);
    assert.deepEqual(errors, []);
    const noJS = await browser.newContext({javaScriptEnabled:false});
    const plain = await noJS.newPage();
    await plain.goto(origin + '/docs/trust-assets.html');
    assert.equal(await plain.locator('.asset-card:visible').count(), 24);
    await plain.locator('summary').first().click();
    assert.match(await plain.locator('textarea:visible').first().inputValue(), /<img/);
    console.log('PASS: 48 SVG loads, 320px reflow, filter, clipboard, fallback and no-JS embeds');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
