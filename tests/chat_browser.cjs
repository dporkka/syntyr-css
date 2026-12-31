// Dev-only browser qualification. The module itself needs no runtime.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

(async () => {
  const browser = await chromium.launch();
  try {
    for (const width of [320, 390, 1024, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(pathToFileURL(path.resolve(__dirname, '../examples/chat.html')).href);
      const layout = page.locator('.syn-chat-layout');
      const columns = await layout.evaluate(e => getComputedStyle(e).gridTemplateColumns.split(' ').length);
      assert.equal(columns, width >= 1024 ? 2 : 1, 'container reflow');
      const prompt = page.getByLabel('Message', { exact: true });
      await prompt.fill('First line\nSecond line');
      assert.equal(await prompt.inputValue(), 'First line\nSecond line');
      assert.equal(await page.getByRole('button', { name: 'Send (demo)' }).isDisabled(), true);
      await page.getByText('Example receipt: 3 checks completed').focus();
      await page.keyboard.press('Enter');
      assert.equal(await page.locator('.syn-chat-receipt').evaluate(e => e.open), true);
      const user = page.locator('[data-syn-role="user"]');
      assert.equal(await user.evaluate(e => getComputedStyle(e).justifySelf), 'end');
      await page.locator('.syn-chat-content pre code').evaluate(e => e.textContent = 'x'.repeat(500));
      await user.locator('.syn-chat-content').evaluate(e => e.textContent = 'x'.repeat(500));
      const pre = page.locator('pre');
      assert.equal(await pre.evaluate(e => e.scrollWidth > e.clientWidth), true);
      await pre.focus();
      assert.equal(await pre.evaluate(e => document.activeElement === e), true);
      for (const theme of ['studio', 'noir', 'auto']) {
        await page.locator('body').evaluate((e,t) => e.dataset.synTheme = t, theme);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no page overflow at ' + width + '/' + theme);
      }
      const marker = page.locator('[data-syn-state="streaming"]');
      assert.equal(await marker.evaluate(e => getComputedStyle(e, '::before').animationName), 'syn-chat-pulse');
      await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' });
      assert.equal(await marker.evaluate(e => getComputedStyle(e, '::before').animationName), 'none');
      assert.equal(await page.locator('[aria-current="page"]').evaluate(e => getComputedStyle(e).outlineStyle), 'solid');
      assert.deepEqual(errors, []);
      console.log('PASS chat layout, semantics, overflow, motion and forced colors at ' + width + 'px');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
