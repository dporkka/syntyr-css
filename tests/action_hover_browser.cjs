const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async () => {
  const browser = await chromium.launch({headless:true, ...(process.env.SYNTYR_CHROMIUM_EXECUTABLE ? {executablePath:process.env.SYNTYR_CHROMIUM_EXECUTABLE} : {})});
  try {
    const css = ['syntyr.core.css','syntyr.motion.css'].map(f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8')).join('\n');
    for (const reducedMotion of ['no-preference','reduce']) {
      const page = await browser.newPage({reducedMotion});
      await page.setContent('<style>'+css+'</style><main class="syn-root"><button id="lift" class="syn-button syn-button--lift">Lift</button><button id="scale" class="syn-button syn-button--scale">Scale</button><button id="press" class="syn-button syn-button--press">Press</button><button id="arrow" class="syn-button">Next <span class="syn-action-icon" aria-hidden="true" data-syn-icon-motion="end">→</span></button><button dir="rtl" id="rtl" class="syn-button">Next <span class="syn-action-icon" aria-hidden="true" data-syn-icon-motion="end">←</span></button><a id="link" class="syn-link--underline" href="#target">Read <span class="syn-action-icon" aria-hidden="true" data-syn-icon-motion="end">→</span></a><button id="disabled" disabled class="syn-button syn-button--lift">Disabled <span class="syn-action-icon" data-syn-icon-motion="end" aria-hidden="true">→</span></button><button id="busy" aria-busy="true" class="syn-button syn-button--lift">Busy</button><button id="legacy" class="syn-button syn-button--arrow">Old <span aria-hidden="true">→</span></button></main><button id="outside" class="syn-button--lift">Outside</button>');
      const style=(sel,prop)=>page.locator(sel).evaluate((e,p)=>getComputedStyle(e)[p],prop);
      const settle=()=>page.waitForTimeout(350);
      for(const [id,prop,expected] of [['#lift','translate','0px -2px'],['#scale','scale','1.035'],['#arrow span','translate','4px'],['#rtl span','translate','-4px'],['#link span','translate','4px']]) {
        const parent=id.split(' ')[0];
        await page.locator(parent).hover(); await settle();
        assert.equal(await style(id,prop),reducedMotion==='reduce'?'none':expected,id);
      }
      await page.locator('#press').hover(); await page.mouse.down(); await settle();
      assert.equal(await style('#press','scale'),reducedMotion==='reduce'?'none':'0.97'); await page.mouse.up();
      await page.locator('#link').hover(); await settle();
      assert.equal(await style('#link','textDecorationLine'),'underline');
      assert.equal(await style('#link','textUnderlineOffset'),reducedMotion==='reduce'?'2.4px':'4px');
      for(const id of ['#disabled','#busy','#outside']) {await page.locator(id).hover({force:true}); await settle(); assert.equal(await style(id,'translate'),'none');}
      assert.equal(await style('#disabled span','translate'),'none');
      await page.mouse.move(0,0); await page.locator('#press').focus(); await page.keyboard.press('Tab'); await settle();
      assert.equal(await style('#arrow span','translate'),reducedMotion==='reduce'?'none':'4px');
      await page.locator('#legacy').hover(); await settle();
      assert.equal(await style('#legacy span','transform'),reducedMotion==='reduce'?'none':'matrix(1, 0, 0, 1, 3.2, 0)');
      await page.close();
    }
    console.log('PASS action hover, focus, RTL, disabled/busy, reduced motion, legacy and scope');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
