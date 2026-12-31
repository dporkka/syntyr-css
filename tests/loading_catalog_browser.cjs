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
  try {
    const context=await browser.newContext({viewport:{width:320,height:840},permissions:['clipboard-read','clipboard-write']});
    const page=await context.newPage(), errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:'+server.address().port+'/examples/animation-gallery.html');
    await page.locator('#loading-controls').waitFor({state:'visible'});
    assert.equal(await page.locator('[data-loading-id]:visible').count(),23);
    await page.locator('#loading-kind').selectOption('kit');
    assert.equal(await page.locator('[data-loading-id]:visible').count(),7);
    await page.locator('#loading-search').fill('search results');
    assert.equal(await page.locator('[data-loading-id]:visible').count(),1);
    await page.locator('#loading-search').fill('');
    await page.locator('#loading-kind').selectOption('');
    const ring=page.locator('[data-loading-id=ring]'), progress=page.locator('[data-loading-id=progress]');
    await ring.locator('.loading-preview summary').click();
    await page.locator('#loading-size').selectOption('2em');
    await page.locator('#loading-speed').selectOption('2.5s');
    assert.equal(await ring.locator('.syn-loader').evaluate(n=>getComputedStyle(n).animationDuration),'2.5s');
    await ring.getByRole('button',{name:'Copy HTML for Ring spinner'}).click();
    await ring.getByText('Copied HTML. Use Syntyr core and motion CSS.').waitFor();
    const copied=await page.evaluate(()=>navigator.clipboard.readText());
    assert.match(copied,/--syn-loader-size: 2em/);
    assert.match(copied,/--syn-loader-duration: 2.5s/);
    assert.match(copied,/role="status"/);
    await page.locator('#loading-color').selectOption('custom');
    await page.locator('#loading-custom-color').fill('#336699');
    await page.locator('#loading-easing').selectOption('ease-out');
    await page.locator('#loading-stroke').selectOption('1.5');
    assert.equal(await ring.locator('.syn-loader').evaluate(n=>getComputedStyle(n).color),'rgb(51, 102, 153)');
    assert.equal(await ring.locator('.syn-loader').evaluate(n=>getComputedStyle(n).animationTimingFunction),'ease-out');
    assert.equal(await ring.locator('.syn-loader').evaluate(n=>n.style.getPropertyValue('--syn-loader-stroke')),'1.5');
    await page.locator('#loading-copy-sprite').click();
    await page.locator('#loading-export-status').getByText('Copied export.').waitFor();
    const sprite=await page.evaluate(()=>navigator.clipboard.readText());
    assert.match(sprite,/id="syn-loading-arc"/);
    assert.match(sprite,/id="syn-loading-refresh"/);
    assert.match(sprite,/id="syn-loading-ticks"/);
    assert.equal((sprite.match(/<symbol/g)||[]).length,3);
    assert.doesNotMatch(sprite,/<script|<foreignObject|<image|onload=/i);
    await page.locator('#loading-kind').selectOption('kit');
    await page.locator('#loading-copy-visible').click();
    await page.waitForFunction(()=>document.querySelector('#loading-export-source').value.includes('<!-- product -->'));
    const batch=await page.evaluate(()=>navigator.clipboard.readText());
    assert.match(batch,/<!-- crm -->/);
    assert.match(batch,/<!-- map -->/);
    assert.doesNotMatch(batch,/<!-- ring -->/);
    await page.locator('#loading-kind').selectOption('');
    const transition=page.locator('#loading-transition-region');
    assert.equal(await transition.getAttribute('aria-busy'),'false');
    await page.locator('#loading-transition-toggle').click();
    assert.equal(await transition.getAttribute('aria-busy'),'true');
    assert.equal(await page.locator('#loading-transition-placeholder').isVisible(),true);
    await page.locator('#loading-transition-toggle').click();
    assert.equal(await transition.getAttribute('aria-busy'),'false');
    assert.equal(await page.locator('#loading-transition-content').isVisible(),true);
    assert.equal(await page.locator('#loading-transition-content').getAttribute('data-syn-animate'),'fade-in');
    await ring.locator('.loading-preview summary').click();

    await progress.locator('.loading-preview summary').click();
    await page.waitForFunction(()=>!document.querySelector('[data-loading-id=ring] .loading-preview').open);
    assert.equal(await progress.locator('.syn-loader').evaluate(n=>getComputedStyle(n,'::before').animationName),'syn-loader-travel');
    for(const [id,pseudo,name] of [['orbital',null,'syn-loader-spin'],['dual-ring','::before','syn-loader-spin'],['ripple','::before','syn-loader-ripple'],['hourglass',null,'syn-loader-spin']]){
      const card=page.locator('[data-loading-id='+id+']');
      await card.locator('.loading-preview summary').click();
      assert.equal(await card.locator('.syn-loader').evaluate((n,p)=>getComputedStyle(n,p).animationName,pseudo),name);
    }
    await progress.locator('.loading-preview summary').click();
    await page.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await progress.locator('.syn-loader').evaluate(n=>getComputedStyle(n,'::before').animationName),'none');
    for(const id of ['page','dashboard','table','search-results','product','crm','map']){
      await page.locator('[data-loading-id='+id+'] .loading-preview summary').click();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,id);
    }
    assert.deepEqual(errors,[]);
    const noJS=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:840}});
    try {
      const staticPage=await noJS.newPage();
      await staticPage.goto('http://127.0.0.1:'+server.address().port+'/examples/animation-gallery.html');
      assert.equal(await staticPage.locator('[data-loading-id]').count(),23);
      const card=staticPage.locator('[data-loading-id=table]');
      await card.locator('.loading-source summary').click();
      assert.match(await card.locator('code').textContent(),/aria-busy="true"/);
      assert.equal(await staticPage.locator('#loading-controls').isVisible(),false);
    } finally {await noJS.close();}
    console.log('PASS 23 examples, category/search, configured clipboard, single preview, progress/reduced motion, seven mobile layouts, zero page errors');
  } finally {await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
