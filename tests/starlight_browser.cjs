/* Optional native Starlight output acceptance; never contacts external origins. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, firefox, webkit } = require(process.env.SYNTYR_PLAYWRIGHT_MODULE || 'playwright');
const engine = process.env.SYNTYR_STARLIGHT_BROWSER || 'chromium';
const browserType = { chromium, firefox, webkit }[engine];
assert.ok(browserType, 'Unknown engine');
assert.ok(process.argv[2], 'Pass the built fixture directory');
const root = path.resolve(process.argv[2]);
const prefix = '/syntyr-starlight/';
const origin = 'https://example.com';
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css',
  '.js': 'application/javascript', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm', '.xml': 'application/xml', '.pf_index': 'application/octet-stream' };
const expected = { light: ['#f5f7fb', '#15233a', '#2458c6'], dark: ['#0e0e12', '#f8eee5', '#f1b574'] };
function luminance(color) {
  const rgb = color.match(/^rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)$/);
  assert.ok(rgb, 'Expected opaque RGB: ' + color);
  return rgb.slice(1).map(Number).map(x => x / 255).map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
    .reduce((sum, x, i) => sum + x * [0.2126, 0.7152, 0.0722][i], 0);
}
function contrast(fg, bg) {
  const a = luminance(fg), b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
(async () => {
  const executablePath = process.env.SYNTYR_STARLIGHT_EXECUTABLE;
  const browser = await browserType.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  let count = 0;
  try {
    for (const theme of ['light', 'dark']) {
      for (const width of [320, 768, 1280]) {
        const context = await browser.newContext({ colorScheme: theme, viewport: { width, height: 900 } });
        try {
          const unexpected = [], errors = [];
          await context.route('**/*', async route => {
            const url = new URL(route.request().url());
            if (url.origin !== origin || !url.pathname.startsWith(prefix)) {
              unexpected.push(url.href);
              return route.abort();
            }
            let file = path.resolve(root, decodeURIComponent(url.pathname.slice(prefix.length)));
            if (file !== root && !file.startsWith(root + path.sep)) return route.abort();
            if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
            if (!fs.existsSync(file)) {
              unexpected.push(url.href);
              return route.fulfill({status: 404, body: 'missing fixture'});
            }
            return route.fulfill({ path: file, contentType: mime[path.extname(file)] || 'application/octet-stream' });
          });
          const page = await context.newPage();
          page.setDefaultTimeout(8000);
          page.on('pageerror', error => errors.push(error.message));
          const url = origin + prefix + 'getting-started/';
          const response = await page.goto(url, {waitUntil: 'load'});
          assert.equal(response.status(), 200);
          await page.waitForFunction(t => document.documentElement.dataset.theme === t, theme);
          const metrics = await page.evaluate(() => {
            const style = getComputedStyle(document.documentElement);
            const current = document.querySelector('nav[aria-label="Main"] [aria-current="page"]');
            const active = getComputedStyle(current);
            return { theme: document.documentElement.dataset.theme,
              tokens: ['--sl-color-bg', '--sl-color-text', '--sl-color-accent'].map(key => style.getPropertyValue(key).trim()),
              scroll: document.documentElement.scrollWidth, viewport: document.documentElement.clientWidth,
              fg: getComputedStyle(document.querySelector('main p')).color,
              bg: getComputedStyle(document.body).backgroundColor,
              activeFg: active.color, activeBg: active.backgroundColor };
          });
          assert.deepEqual(metrics.tokens, expected[theme]);
          assert.ok(metrics.scroll <= metrics.viewport, JSON.stringify(metrics));
          assert.ok(contrast(metrics.fg, metrics.bg) >= 4.5, 'body contrast ' + JSON.stringify(metrics));
          assert.ok(contrast(metrics.activeFg, metrics.activeBg) >= 4.5, 'active sidebar contrast ' + JSON.stringify(metrics));
          assert.equal(await page.locator('h1').count(), 1);
          assert.equal(await page.locator('main').count(), 1);
          assert.equal(await page.locator('main table').count(), 1);
          assert.equal(await page.locator('main pre').count(), 1);
          await page.keyboard.press('Tab');
          assert.equal(await page.evaluate(() => document.activeElement.classList.contains('sl-skip-link')), true);
          await page.keyboard.press('Enter');
          assert.equal(new URL(page.url()).hash, '#_top');
          if (await page.locator('button.sl-menu-button').isVisible()) {
            await page.locator('button.sl-menu-button').click();
            assert.ok(await page.locator('nav[aria-label="Main"] a[href="/syntyr-starlight/"]').isVisible());
          }
          const select = page.locator('starlight-theme-select select:visible').first();
          await select.selectOption(theme === 'light' ? 'dark' : 'light');
          await page.waitForFunction(t => document.documentElement.dataset.theme === t, theme === 'light' ? 'dark' : 'light');
          const newTheme = theme === 'light' ? 'dark' : 'light';
          assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--sl-color-bg').trim()), expected[newTheme][0]);
          await page.reload({waitUntil: 'load'});
          await page.waitForFunction(t => document.documentElement.dataset.theme === t, newTheme);
          assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--sl-color-bg').trim()), expected[newTheme][0]);
          if (width === 1280) {
            await page.getByRole('button', {name: 'Search', exact: true}).click();
            const dialog = page.getByRole('dialog', {name: 'Search'});
            assert.ok(await dialog.isVisible());
            await dialog.locator('input').fill('Getting started');
            try {
              await dialog.locator('a[href*="getting-started"]').first().waitFor({state: 'visible', timeout: 10000});
            } catch (err) {
              console.error('SEARCH_DIAGNOSTIC', await dialog.innerText(), {unexpected, errors});
              throw err;
            }
            await page.keyboard.press('Escape');
            assert.equal(await dialog.isVisible(), false);
          }
          assert.deepEqual(unexpected, []);
          assert.deepEqual(errors, []);
          count++;
          console.log('PASS', engine, browser.version(), theme, width, JSON.stringify(metrics));
        } finally { await context.close(); }
      }
    }
  } finally { await browser.close(); }
  console.log('PASS:', engine, count, 'Starlight responsive/theme checks');
})().catch(error => { console.error(error); process.exitCode = 1; });
