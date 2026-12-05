/* Optional real-generator browser acceptance. Point at previously built outputs.
 * No browser JS, network or shared server state is required. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const playwright = require(process.env.SYNTYR_PLAYWRIGHT_MODULE || 'playwright');
const engine = process.env.SYNTYR_EDITORIAL_BROWSER || 'chromium';
const theme = process.env.SYNTYR_EDITORIAL_THEME || 'studio';
assert.ok(['chromium', 'firefox', 'webkit'].includes(engine), 'Unknown browser engine');
assert.ok(['studio', 'noir'].includes(theme), 'Unknown expected fixture theme');
const browserType = playwright[engine];
const scheme = theme === 'noir' ? 'dark' : 'light';
const expectedText = theme === 'noir' ? '#f8eee5' : '#15233a';

function luminance(color) {
  const rgb = color.match(/^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*1)?\s*\)$/);
  const srgb = color.match(/^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ 1)?\)$/);
  assert.ok(rgb || srgb, 'Expected opaque computed sRGB color: ' + color);
  const linear = (rgb || srgb).slice(1).map(value => {
    const x = Number(value) / (rgb ? 255 : 1);
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}

function contrast(foreground, background) {
  const a = luminance(foreground), b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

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
  const executablePath = process.env.SYNTYR_EDITORIAL_EXECUTABLE ||
    (engine === 'chromium' ? process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE : undefined);
  const browser = await browserType.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  });
  let checked = 0;
  try {
    for (const width of [320, 768, 1280]) {
      const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: scheme, viewport: { width, height: 900 } });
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
            theme: document.body.dataset.synTheme,
            colorScheme: getComputedStyle(document.body).colorScheme,
            fg: getComputedStyle(document.querySelector('article p')).color,
            bg: getComputedStyle(document.body).backgroundColor,
            link: getComputedStyle(document.querySelector('header nav a')).color,
            code: getComputedStyle(document.querySelector('article pre')).color,
            codeBg: getComputedStyle(document.querySelector('article pre')).backgroundColor,
            codeTokens: (() => {
              const pre = document.querySelector('article pre');
              const walker = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT);
              const result = [];
              while (walker.nextNode()) {
                const node = walker.currentNode;
                if (!node.textContent.trim()) continue;
                let ancestor = node.parentElement;
                const fg = getComputedStyle(ancestor).color;
                let bg = getComputedStyle(ancestor).backgroundColor;
                while (ancestor && (bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)' ||
                                     /^color\(srgb .* \/ 0\)$/.test(bg))) {
                  ancestor = ancestor.parentElement;
                  if (ancestor) bg = getComputedStyle(ancestor).backgroundColor;
                }
                result.push({text: node.textContent.trim().slice(0, 48), fg, bg});
              }
              return result;
            })(),
          }));
          assert.equal(metrics.theme, theme, url + ': native fixture theme');
          assert.equal(metrics.colorScheme, scheme, url + ': native color scheme');
          assert.equal(metrics.tokens, expectedText, url + ': expected palette tokens');
          assert.ok(contrast(metrics.fg, metrics.bg) >= 4.5, url + ': body contrast');
          assert.ok(contrast(metrics.link, metrics.bg) >= 4.5, url + ': navigation link contrast');
          assert.ok(contrast(metrics.code, metrics.codeBg) >= 4.5, url + ': code block contrast');
          assert.ok(metrics.codeTokens.length > 0, url + ': code text missing');
          for (const token of metrics.codeTokens) {
            assert.ok(contrast(token.fg, token.bg) >= 4.5,
                      url + ': syntax token contrast ' + JSON.stringify(token));
          }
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
          console.log('PASS', engine, browser.version(), theme, width, url, JSON.stringify(metrics));
        }
        assert.deepEqual(unexpected, []);
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log('PASS:', engine, theme, checked, 'editorial route/viewport checks with browser JavaScript disabled');
})().catch(error => { console.error(error); process.exitCode = 1; });
