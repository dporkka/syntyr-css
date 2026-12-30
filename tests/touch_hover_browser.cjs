/* Optional Chromium check: hover styling must not stick after a tap.
   node tests/touch_hover_browser.cjs   (needs a developer-installed Playwright) */
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

const sheets = ['syntyr.all.css', 'syntyr.semantic.css'].map(name => path.join(__dirname, '../dist', name));
const html = `<!doctype html><meta name="viewport" content="width=device-width"><main class="syn-root">
<button class="syn-button t">Default</button><button class="syn-button syn-button--primary t">Primary</button>
<button class="syn-button syn-button--outline t">Outline</button><button class="syn-button syn-button--ghost t">Ghost</button>
<button class="syn-button syn-button--danger t">Danger</button>
<button class="syn-chip t">Chip</button><button class="syn-list-row t">Row</button>
<button class="syn-dropdown__item t">Item</button>
<nav class="syn-nav"><a class="t" href="#x">Nav</a></nav><a class="syn-page-link t" href="#x">2</a>
<table class="syn-table"><tbody><tr class="t"><td>Cell</td></tr></tbody></table>
<div class="syn-semantic"><button>Classless</button></div>
<a id="current" class="syn-page-link" href="#x" aria-current="page">1</a>
<a id="other" class="syn-page-link" href="#x">3</a></main>`;
const styles = el => { const s = getComputedStyle(el);
  return [s.backgroundColor, s.borderTopColor, s.color, s.boxShadow].join(' | '); };

(async () => {
  const browser = await chromium.launch();
  const open = async options => {
    const page = await (await browser.newContext(options)).newPage();
    await page.setContent(html);
    for (const sheet of sheets) await page.addStyleTag({ path: sheet });
    await page.addStyleTag({ content: '*{transition:none!important}' });
    return page;
  };
  try {
    const touch = await open({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 900 } });
    const mouse = await open({ viewport: { width: 1000, height: 900 } });
    const count = await touch.locator('.t, .syn-semantic button').count();
    for (let i = 0; i < count; i++) {
      const tapped = touch.locator('.t, .syn-semantic button').nth(i);
      const label = await tapped.innerText();
      const rest = await tapped.evaluate(styles);
      await tapped.tap();
      assert.equal(await tapped.evaluate(el => el.matches(':hover')), true, `${label}: tap should leave :hover set`);
      await tapped.evaluate(el => el.blur());
      assert.equal(await tapped.evaluate(styles), rest, `${label}: hover styling stuck after tap`);

      const hovered = mouse.locator('.t, .syn-semantic button').nth(i);
      const idle = await hovered.evaluate(styles);
      await hovered.hover();
      assert.notEqual(await hovered.evaluate(styles), idle, `${label}: mouse hover must still respond`);
      await mouse.mouse.move(0, 0);
    }
    // States split away from :hover must survive on touch.
    assert.notEqual(await touch.locator('#current').evaluate(styles), await touch.locator('#other').evaluate(styles),
      'current page must stay distinct on touch');
    const chip = touch.locator('.syn-chip');
    const rest = await chip.evaluate(styles);
    await touch.locator('.syn-button--danger').focus();
    await touch.keyboard.press('Tab');
    assert.equal(await chip.evaluate(el => el.matches(':focus-visible')), true);
    assert.notEqual(await chip.evaluate(styles), rest, 'keyboard focus styling must remain on touch devices');
    console.log(`PASS: ${count} components reset after tap and still respond to a mouse`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
