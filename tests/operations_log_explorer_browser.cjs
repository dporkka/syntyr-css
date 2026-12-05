/* Optional Playwright browser qualification; no client JS. */
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const assert = require('node:assert/strict');
const path = require('node:path');
(async () => {
  const child = spawn('python3', [path.join(__dirname, '../examples/operations_insights_server.py'), '--port', '0'], {stdio: ['ignore','pipe','inherit']});
  let browser;
  try {
    const [chunk] = await Promise.race([once(child.stdout, 'data'), once(child, 'exit').then(() => {throw Error('fixture exited');})]);
    const base = chunk.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
    browser = await chromium.launch({headless:true, ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? {executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE} : {})});
    for (const width of [320,768,1280]) {
      const page = await browser.newPage({viewport:{width,height:900},javaScriptEnabled:false});
      await page.goto(base);
      await page.getByLabel('Search events').fill('worker');
      await page.getByLabel('Level').selectOption('error');
      await page.getByLabel('Time range').selectOption('1h');
      await page.getByRole('button',{name:'Apply filters'}).click();
      assert.ok(await page.getByText('1 of 4 events').isVisible());
      assert.equal(new URL(page.url()).searchParams.get('range'),'1h');
      await page.getByRole('link',{name:'Inspect e2'}).focus();
      await Promise.all([page.waitForURL(u=>u.searchParams.get('selected')==='e2'),page.keyboard.press('Enter')]);
      assert.equal(new URL(page.url()).searchParams.get('selected'),'e2');
      await page.getByText('Structured sample payload').click();
      assert.ok(await page.getByLabel('Sample JSON payload').isVisible());
      assert.ok((await page.getByLabel('Sample JSON payload').textContent()).includes('<sample>'));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1),'global overflow');
      await page.reload();
      assert.equal(await page.getByLabel('Level').inputValue(),'error');
      await page.getByRole('link',{name:'Clear filters'}).click();
      assert.ok(await page.getByText('4 of 4 events').isVisible());
      assert.equal(await page.locator('#inspector').count(),0);
      await page.close();
      console.log('PASS log explorer width='+width);
    }
  } finally {
    if(browser) await browser.close();
    child.kill();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
