const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const { chromium } = require(process.env.SYNTYR_PLAYWRIGHT_MODULE || 'playwright');
(async () => {
  const executablePath = process.env.SYNTYR_CHROMIUM || undefined;
  const browser = await chromium.launch({headless:true,...(executablePath ? {executablePath}: {})});
  try {
    for (const width of [320, 768, 1440]) {
      const context = await browser.newContext({viewport:{width,height:900},javaScriptEnabled:false});
      const page = await context.newPage();
      await page.goto(pathToFileURL(resolve(__dirname,'../examples/pricing.html')).href);
      const subscription = page.locator('[data-offer-mode="subscription"]');
      const credits = page.locator('[data-offer-mode="credits"]');
      assert.equal(await subscription.isVisible(),true);
      assert.equal(await credits.isVisible(),false);
      assert.equal(await subscription.locator('[data-price-period="month"]').first().isVisible(),true);
      assert.equal(await subscription.locator('[data-price-period="year"]').first().isVisible(),false);
      await page.locator('#period-month').focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.locator('#period-year').isChecked(),true);
      assert.equal(await subscription.locator('[data-price-period="year"]').first().isVisible(),true);
      assert.equal(await subscription.locator('[data-price-period="month"]').first().isVisible(),false);
      await page.locator('#offer-credits').check();
      assert.equal(await subscription.isVisible(),false);
      assert.equal(await credits.isVisible(),true);
      await page.locator('#estimate-large').check();
      assert.equal(await page.locator('[data-estimate-preset="large"]').isVisible(),true);
      assert.equal(await page.locator('[data-estimate-preset="small"]').isVisible(),false);
      const overflow=()=>page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
      assert.equal(await overflow(),false,`viewport ${width}`);
      await page.locator('#offer-subscription').check();
      assert.equal(await overflow(),false,`subscription viewport ${width}`);
      if(width===320){
        await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});
        await page.evaluate(()=>document.documentElement.style.fontSize='32px');
        assert.equal(await overflow(),false,'200% text');
      }
      await context.close();
    }
    console.log('PASS 3 no-JS Chromium viewports; keyboard, offer/interval/preset selection, reflow and 200% text');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
