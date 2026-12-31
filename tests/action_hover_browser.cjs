const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const engine = process.env.SYNTYR_BROWSER || 'chromium';
const browserType = require(process.env.PLAYWRIGHT_MODULE || 'playwright')[engine];
(async () => {
  const browser = await browserType.launch({headless:true, ...(engine === 'chromium' && process.env.SYNTYR_CHROMIUM_EXECUTABLE ? {executablePath:process.env.SYNTYR_CHROMIUM_EXECUTABLE} : {})});
  try {
    const css = ['syntyr.core.css','syntyr.motion.css'].map(f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8')).join('\n');
    for (const reducedMotion of ['no-preference','reduce']) {
      const page = await browser.newPage({reducedMotion});
      await page.setContent('<style>'+css+'</style><main class="syn-root"><button id="lift" class="syn-button syn-button--lift"><span class="syn-action-content">Lift</span></button><button id="scale" class="syn-button syn-button--scale"><span class="syn-action-content">Scale</span></button><button id="press" class="syn-button syn-button--press"><span class="syn-action-content">Press</span></button><button id="arrow" class="syn-button">Next <span class="syn-action-icon" aria-hidden="true" data-syn-icon-motion="end">→</span></button><button dir="rtl" id="rtl" class="syn-button">Next <span class="syn-action-icon" aria-hidden="true" data-syn-icon-motion="end">←</span></button><a id="link" class="syn-link--underline" href="#target">Read <span class="syn-action-icon" aria-hidden="true" data-syn-icon-motion="end">→</span></a><button id="disabled" disabled class="syn-button syn-button--lift"><span class="syn-action-content">Disabled</span> <span class="syn-action-icon" data-syn-icon-motion="end" aria-hidden="true">→</span></button><button id="busy" aria-busy="true" class="syn-button syn-button--lift"><span class="syn-action-content">Busy</span></button><button id="legacy" class="syn-button syn-button--arrow">Old <span aria-hidden="true">→</span></button></main><button id="outside" class="syn-button syn-button--lift"><span class="syn-action-content">Outside</span></button>');
      const style=(sel,prop)=>page.locator(sel).evaluate((e,p)=>getComputedStyle(e)[p],prop);
      const settle=()=>page.waitForTimeout(350);
      for(const [id,prop,expected] of [['#lift span','translate','0px -2px'],['#scale span','scale','1.035'],['#arrow span','translate','4px'],['#rtl span','translate','-4px'],['#link span','translate','4px']]) {
        const parent=id.split(' ')[0];
        await page.locator(parent).hover(); await settle();
        assert.equal(await style(id,prop),reducedMotion==='reduce'?'none':expected,id);
      }
      await page.locator('#press').hover(); await page.mouse.down(); await settle();
      assert.equal(await style('#press span','scale'),reducedMotion==='reduce'?'none':'0.97'); await page.mouse.up();
      // Transform presentation only, not the native action's hit rectangle.
      await page.mouse.move(0,0); await settle();
      const lift=page.locator('#lift'), press=page.locator('#press');
      const lb=await lift.boundingBox(), pb=await press.boundingBox();
      await page.mouse.move(lb.x+lb.width/2,lb.y+lb.height-1.25);
      await settle();
      assert.equal(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.closest('button')?.id,{x:lb.x+lb.width/2,y:lb.y+lb.height-1.25}),'lift','bottom-edge hit target remains the native button');
      assert.deepEqual(await lift.boundingBox(),lb,'lift preserves native rectangle');
      await page.evaluate(()=>{window.liftClicks=0;document.querySelector('#lift').addEventListener('click',()=>window.liftClicks++);});
      await page.mouse.down();await settle();await page.mouse.up();
      assert.equal(await page.evaluate(()=>window.liftClicks),1,'bottom-edge pointer activates native lift button');

      await page.mouse.move(0,0); await settle();
      await page.evaluate(()=>{window.edgeClicks=0;document.querySelector('#press').addEventListener('click',()=>window.edgeClicks++);});
      await page.mouse.move(pb.x+1,pb.y+pb.height/2);await page.mouse.down();await settle();
      assert.deepEqual(await press.boundingBox(),pb,'press preserves native rectangle');
      await page.mouse.up();
      assert.equal(await page.evaluate(()=>window.edgeClicks),1,'edge pointer activates native button');
      await page.locator('#link').hover(); await settle();
      assert.equal(await style('#link','textDecorationLine'),'underline');
      assert.equal(await style('#link','textUnderlineOffset'),reducedMotion==='reduce'?'2.4px':'4px');
      for(const id of ['#disabled','#busy','#outside']) {await page.locator(id).hover({force:true}); await settle(); assert.equal(await style(id+' .syn-action-content','translate'),'none');}
      // Prove the outside fixture is eligible for lift inside the root.
      // Otherwise its negative assertion could pass even if root scoping broke.
      await page.evaluate(()=>document.querySelector('.syn-root').append(document.querySelector('#outside')));
      await page.locator('#outside').hover(); await settle();
      assert.equal(await style('#outside .syn-action-content','translate'),reducedMotion==='reduce'?'none':'0px -2px');
      await page.evaluate(()=>document.body.append(document.querySelector('#outside')));
      await page.locator('#outside').hover(); await settle();
      assert.equal(await style('#outside .syn-action-content','translate'),'none');
      assert.equal(await style('#disabled .syn-action-icon','translate'),'none');
      await page.mouse.move(0,0); await page.locator('#press').focus(); await page.keyboard.press('Tab'); await settle();
      assert.equal(await style('#arrow span','translate'),reducedMotion==='reduce'?'none':'4px');
      await page.locator('#legacy').hover(); await settle();
      assert.equal(await style('#legacy span','transform'),reducedMotion==='reduce'?'none':'matrix(1, 0, 0, 1, 3.2, 0)');
      await page.close();
    }
    console.log('PASS '+engine+' action hover, focus, RTL, disabled/busy, reduced motion, legacy and scope');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
