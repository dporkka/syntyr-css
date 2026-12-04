const {chromium, firefox, webkit}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
  for(const [name,engine] of Object.entries({chromium,firefox,webkit})){
    const executablePath=process.env[name.toUpperCase()+'_EXECUTABLE'];
    const browser=await engine.launch({headless:true,...(executablePath?{executablePath}:{})});
    try {
      for(const width of [320,390,1280]){
        const page=await browser.newPage({viewport:{width,height:800}});
        await page.goto(pathToFileURL(path.resolve(__dirname,'../examples/ascii.html')).href);
        assert.equal(await page.locator('[data-glyph-family]').count(),18);
        assert.equal(await page.locator('[data-glyph-family] details:not([open])').count(),18);
        await page.locator('[data-glyph-family] details').evaluateAll(ds=>ds.forEach(d=>d.open=true));
        await page.locator('.syn-glyph-cycle').first().waitFor({state:'visible'});
        const results=await page.locator('.syn-glyph-cycle').evaluateAll(nodes=>nodes.map(n=>{
          const strip=n.firstElementChild, frames=[...strip.children], a=strip.getAnimations()[0];
          if(!a) throw Error('missing animation');
          const duration=a.effect.getComputedTiming().duration, count=frames.length;
          a.pause();
          const height=n.getBoundingClientRect().height;
          const distances=[];
          for(let i=0;i<count;i++){
            a.currentTime=(i+.5)*duration/count;
            distances.push(Math.abs(frames[i].getBoundingClientRect().top-n.getBoundingClientRect().top));
          }
          a.finish();
          const rest=Math.abs(frames[0].getBoundingClientRect().top-n.getBoundingClientRect().top);
          return {id:n.parentElement.id, duration,count,height,distances,rest,hidden:n.getAttribute('aria-hidden'),overflow:getComputedStyle(n).overflow};
        }));
        for(const r of results){
          assert.equal(r.hidden,'true');assert.equal(r.overflow,'hidden');
          assert.ok(r.duration>=r.count*500&&r.duration<=5000,JSON.stringify(r));
          assert.ok(r.distances.every(d=>d<1),JSON.stringify(r));
          assert.ok(r.rest<1,JSON.stringify(r));
        }
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' reflow '+width);
        for(const prefs of [{reducedMotion:'reduce'},{reducedMotion:'no-preference',forcedColors:'active'},{forcedColors:'none',media:'print'}]){
          await page.emulateMedia(prefs);
          assert.ok(await page.locator('.syn-glyph-cycle').evaluateAll(ns=>ns.every(n=>{
            const s=n.firstElementChild;
            return getComputedStyle(s).animationName==='none'&&Math.abs(n.getBoundingClientRect().top-s.firstElementChild.getBoundingClientRect().top)<1;
          })));
        }
        await page.close();
        console.log('PASS',name,width,'18 frame strips, all frames, rest, preference fallbacks, reflow');
      }
    } finally {await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;});

