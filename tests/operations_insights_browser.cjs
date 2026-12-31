/* Browser qualification for the script-free shared operations composition.
 * Run with developer-installed Playwright: node tests/operations_insights_browser.cjs
 */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({headless: true, ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? {executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE} : {})});
  try {
    for (const width of [320, 768, 1280]) {
      const page = await browser.newPage({viewport: {width, height: 900}, javaScriptEnabled: false});
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(pathToFileURL(path.join(__dirname, '../examples/operations-console.html')).href);
      assert.equal(await page.getByRole('heading', {name: 'Action center'}).count(), 1);
      assert.equal(await page.locator('.syn-viz-sparkline').count(), 2);
      assert.equal(await page.locator('.syn-viz-sparkline-path').first().evaluate(e => getComputedStyle(e).fill), 'none');
      assert.ok(await page.locator('.syn-viz-sparkline').first().evaluate(e => e.getBoundingClientRect().width > 0));
      await page.getByRole('link', {name: 'View service evidence'}).focus();
      await page.keyboard.press('Enter');
      assert.equal(new URL(page.url()).hash, '#metrics-store');
      await page.getByRole('link', {name: 'View capacity evidence'}).click();
      assert.equal(new URL(page.url()).hash, '#region-south');
      assert.ok(await page.locator('#region-south').isVisible());
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'page reflows without global horizontal overflow');
      await page.emulateMedia({forcedColors: 'active'});
      assert.ok(await page.getByRole('link', {name: 'View service evidence'}).isVisible());
      assert.deepEqual(errors, []);
      await page.close();
      console.log('PASS operations insights width=' + width);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
