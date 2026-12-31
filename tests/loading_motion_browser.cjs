/* Optional browser proof: NODE_PATH must include Playwright. */
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({headless:true, ...(process.env.CHROMIUM_EXECUTABLE ? {executablePath:process.env.CHROMIUM_EXECUTABLE} : {})});
  try {
    const page = await browser.newPage({viewport:{width:320,height:800}, reducedMotion:'no-preference'});
    await page.goto(pathToFileURL(path.resolve(__dirname,'../examples/animation-gallery.html')).href);
    const preview = page.locator('details').filter({has:page.getByText('Preview loading animations',{exact:true})});
    assert.equal(await preview.locator('.syn-loader--ring').isVisible(),false);
    await preview.locator('summary').click();
    const states = () => preview.evaluate(node => {
      const selectors = ['.syn-loader--ring','.syn-loader--dashed','.syn-loader--dots > span','.syn-loader--bars > span','.syn-loader--icon','.syn-skeleton--pulse'];
      return selectors.map(s=>getComputedStyle(node.querySelector(s)).animationName)
        .concat(getComputedStyle(node.querySelector('.syn-skeleton--shimmer'),'::after').animationName);
    });
    assert.deepEqual(await states(),['syn-loader-spin','syn-loader-spin','syn-loader-dot','syn-loader-bar','syn-loader-spin','syn-skeleton-pulse','syn-skeleton-shimmer']);
    assert.equal(await preview.locator('svg').count(),3);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    await page.emulateMedia({reducedMotion:'reduce'});
    assert.deepEqual(await states(),Array(7).fill('none'));
    assert.equal(await preview.locator('.syn-loader--ring').isVisible(),true);
    assert.equal(await preview.locator('.syn-skeleton--avatar').isVisible(),true);
    await page.emulateMedia({forcedColors:'active'});
    assert.notEqual(await preview.locator('.syn-loader--dots > span').first().evaluate(n=>getComputedStyle(n).backgroundColor),'rgba(0, 0, 0, 0)');
    await preview.locator('summary').click();
    assert.equal(await preview.locator('.syn-loader--ring').isVisible(),false);
    console.log('PASS loading gallery: seven indicators, seven motion states, 320px reflow, reduced motion, forced colors, opt-in preview');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
