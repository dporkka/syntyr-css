/* Optional browser proof. NODE_PATH must include Playwright. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const p=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!p.startsWith(root+path.sep)){res.statusCode=403;res.end();return;}
 res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript'})[path.extname(p)]||'application/octet-stream');
 fs.createReadStream(p).on('error',()=>{res.statusCode=404;res.end()}).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{})});
 try{
 const context=await browser.newContext({viewport:{width:320,height:840},permissions:['clipboard-read','clipboard-write']});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const url='http://127.0.0.1:'+server.address().port+'/examples/';
 await page.goto(url+'animation-gallery.html');
 await page.locator('#gallery').waitFor({state:'visible'});
 const expected=await page.evaluate(async()=> (await import('./animation-editor-model.mjs')).presets.length);
 assert.equal(await page.locator('#gallery-cards article').count(),expected);
 assert.equal(await page.locator('#gallery-cards [data-syn-animate]').count(),0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 await page.locator('#gallery-search').fill('PCB');
 assert.equal(await page.locator('#gallery-cards article:visible').count(),10);
 const card=page.locator('[data-preset="electron-comet"]');
 await card.getByRole('button',{name:'Play electron-comet'}).click();
 assert.ok(await card.locator('[data-syn-animate]').count()>0);
 await card.getByRole('button',{name:'Copy electron-comet embed'}).click();
 await card.getByText('Copied to clipboard.').waitFor();
 const text=await page.evaluate(()=>navigator.clipboard.readText());assert.match(text,/stroke-dasharray/);assert.doesNotMatch(text,/<script|<link/);
 await card.getByRole('link',{name:'Customize electron-comet'}).click();
 await page.locator('#editor').waitFor({state:'visible'});
 assert.equal(await page.locator('#preset-options').inputValue(),'electron-comet');
 assert.ok(await page.locator('#preview path').count()>0);
 await page.goto(url+'animation-gallery.html');
 await page.locator('#gallery').waitFor({state:'visible'});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.getByRole('button',{name:'Play fade-in',exact:true}).click();
 assert.equal(await page.locator('[data-preset="fade-in"] [data-syn-animate]').count(),0);
 const states=await page.evaluate(()=>{
 const w=document.getElementById('edge-wrapper'),r=document.getElementById('edge-rail');
 return [w.dataset.synScrollEdges,getComputedStyle(w,'::before').opacity,getComputedStyle(w,'::after').opacity,getComputedStyle(r).scrollSnapType];
 });
 assert.deepEqual(states,['end','0','1','inline']);
 await page.locator('#edge-rail').evaluate(r=>r.scrollLeft=r.scrollWidth);
 await page.waitForFunction(()=>document.getElementById('edge-wrapper').dataset.synScrollEdges==='start');
 assert.deepEqual(await page.locator('#edge-wrapper').evaluate(w=>[getComputedStyle(w,'::before').opacity,getComputedStyle(w,'::after').opacity]),['1','0']);
 const native=await page.evaluate(async()=>{
   const {transitionPage}=await import('../dist/syntyr.animate.mjs');
   let calls=0;
   await transitionPage(()=>{calls++;document.getElementById('gallery-title').textContent='Updated';});
   return [calls,document.getElementById('gallery-title').textContent];
 });
 assert.deepEqual(native,[1,'Updated']);
 await page.emulateMedia({reducedMotion:'no-preference'});
 const enhanced=await page.evaluate(async()=>{
   const {transitionPage}=await import('../dist/syntyr.animate.mjs');
   let calls=0,transitions=0;
   const doc={startViewTransition(update){transitions++;return document.startViewTransition(update);}};
   await transitionPage(()=>{calls++;document.getElementById('gallery-title').textContent='Native transition';},doc);
   return [calls,transitions,document.getElementById('gallery-title').textContent];
 });
 assert.deepEqual(enhanced,[1,1,'Native transition']);
 assert.deepEqual(errors,[]);
 console.log('Gallery '+expected+' presets; 320px reflow, filter, one-shot replay, clipboard, deep link, reduced motion, scroll-snap directional edges and native view transition PASS');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
