/* Optional real-generator browser acceptance. Point at previously built outputs.
 * No browser JS, network or shared server state is required. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.SYNTYR_PLAYWRIGHT_MODULE || 'playwright');

const [astro, hugo, zola] = process.argv.slice(2);
if (!astro || !hugo || !zola) throw new Error('Usage: node tests/static_editorial_browser.cjs ASTRO_DIST HUGO_PUBLIC ZOLA_PUBLIC');
const sites = [
  { prefix: '/syntyr-astro/', root: astro, article: 'guide/' },
  { prefix: '/syntyr-hugo/', root: hugo, article: 'guides/getting-started/' },
  { prefix: '/syntyr-zola/', root: zola, article: 'guide/getting-started/' },
];
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.xml': 'application/xml' };
const origin = 'https://example.com';

(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}),
  });
  let checked = 0;
  try {
    for (const width of [320, 768, 1280]) {
      const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width, height: 900 } });
      try {
        const unexpected = [];
        await context.route('**/*', async route => {
          const url = new URL(route.request().url());
          const site = sites.find(s => url.pathname.startsWith(s.prefix) || url.pathname === s.prefix.slice(0, -1));
          if (url.origin !== origin || !site) {
            unexpected.push(url.href);
            return route.abort();
          }
          const root = path.resolve(site.root);
          let target = path.resolve(root, decodeURIComponent(url.pathname.slice(site.prefix.length)));
          if (target !== root && !target.startsWith(root + path.sep)) throw new Error('Escaping output directory');
          if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
          if (!fs.existsSync(target)) {
            unexpected.push(url.href);
            return route.fulfill({ status: 404, body: 'missing fixture' });
          }
          await route.fulfill({ path: target, contentType: mime[path.extname(target)] || 'application/octet-stream' });
        });
        const page = await context.newPage();
        for (const site of sites) {
          const url = origin + site.prefix + site.article;
          const response = await page.goto(url, { waitUntil: 'load' });
          assert.equal(response.status(), 200, url);
          assert.equal(await page.locator('h1').count(), 1, url);
          assert.equal(await page.locator('main').count(), 1, url);
          assert.equal(await page.locator('article.syn-semantic.syn-prose').count(), 1, url);
          const metrics = await page.evaluate(() => ({
            width: document.documentElement.scrollWidth,
            viewport: document.documentElement.clientWidth,
            tokens: getComputedStyle(document.body).getPropertyValue('--syn-text').trim(),
            articleWidth: document.querySelector('article').getBoundingClientRect().width,
          }));
          assert.ok(metrics.tokens, url + ': CSS tokens not applied');
          assert.ok(metrics.width <= metrics.viewport, url + ': viewport overflow ' + JSON.stringify(metrics));
          assert.equal(await page.locator('article table').count(), 1, url);
          assert.equal(await page.locator('article pre').count(), 1, url);
          const code = await page.locator('article pre').evaluate(el => ({
            padding: parseFloat(getComputedStyle(el).paddingInlineStart),
            overflow: getComputedStyle(el).overflowX,
            width: el.clientWidth, scroll: el.scrollWidth,
          }));
          assert.ok(code.padding >= 8, url + ': highlighted code needs readable inset ' + JSON.stringify(code));
          assert.ok(['auto', 'scroll'].includes(code.overflow), url + ': code must scroll locally');
          if (width === 320) assert.ok(code.scroll > code.width, url + ': long code did not scroll');
          await page.keyboard.press('Tab');
          assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Skip to content', url);
          await page.keyboard.press('Enter');
          assert.equal(await page.evaluate(() => document.activeElement.id), 'content', url);
          checked++;
          console.log('PASS', width, url, JSON.stringify(metrics));
        }
        assert.deepEqual(unexpected, []);
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log('PASS:', checked, 'editorial route/viewport checks with browser JavaScript disabled');
})().catch(error => { console.error(error); process.exitCode = 1; });
