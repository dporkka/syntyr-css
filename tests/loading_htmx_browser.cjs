/* Real browser + vendored HTMX 2.0.11, isolated loopback fixture only.
   Optional developer dependency: puppeteer. No browser downloads required. */
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const puppeteer=require('puppeteer');
const root=path.resolve(__dirname,'..');
const engine=process.env.LOADING_BROWSER||'chrome';
const executablePath=process.env.LOADING_BROWSER_EXECUTABLE;
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="htmx-config" content='{"includeIndicatorStyles":false}'><link rel="stylesheet" href="/dist/syntyr.core.css"><link rel="stylesheet" href="/dist/syntyr.motion.css"><link rel="stylesheet" href="/integrations/htmx/syntyr.htmx.css"><script defer src="/docs/vendor/htmx-2.0.11.min.js"></script><script defer src="/fixture.js"></script></head><body class="syn-root"><button class="syn-button" id="load" hx-get="/result" hx-target="#results" hx-indicator="#indicator" hx-disabled-elt="this">Load results</button><button id="fail" hx-get="/failure" hx-target="#results" hx-indicator="#indicator">Retry</button><p id="status" role="status">Ready</p><div id="indicator" class="syn-htmx-indicator"><span class="syn-loader syn-loader--ring" aria-hidden="true"></span><span class="syn-skeleton syn-skeleton--shimmer" aria-hidden="true"></span></div><section id="results" aria-busy="false">Old results</section></body></html>`;
const script=`document.addEventListener('htmx:beforeRequest',()=>{document.querySelector('#results').setAttribute('aria-busy','true');document.querySelector('#status').textContent='Loading results';});document.addEventListener('htmx:afterRequest',e=>{document.querySelector('#results').setAttribute('aria-busy','false');document.querySelector('#status').textContent=e.detail.successful?'Results ready':'Request failed';});`;
let pending;
const server=http.createServer((req,res)=>{
  const route=new URL(req.url,'http://localhost').pathname;
  if(route==='/fixture'){res.setHeader('Content-Type','text/html');res.end(html);return;}
  if(route==='/fixture.js'){res.setHeader('Content-Type','text/javascript');res.end(script);return;}
  if(route==='/result'||route==='/failure'){
    pending=()=>{res.statusCode=route==='/result'?200:503;res.setHeader('Content-Type','text/html');res.end(route==='/result'?'<p>New results</p>':'Unavailable');};
    return;
  }
  const p=path.resolve(root,'.'+route);
  if(!p.startsWith(root+path.sep)){res.statusCode=403;res.end();return;}
  res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript'})[path.extname(p)]||'application/octet-stream');
  fs.createReadStream(p).on('error',()=>{res.statusCode=404;res.end()}).pipe(res);
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const browser=await puppeteer.launch({browser:engine,headless:true,...(executablePath?{executablePath}:{}),...(engine==='firefox'?{extraPrefsFirefox:{'ui.prefersReducedMotion':0}}:{})});
  try{
    const page=await browser.newPage();
    const base='http://127.0.0.1:'+server.address().port;
    const errors=[];page.on('pageerror',e=>errors.push(String(e)));
    await page.goto(base+'/fixture');
    await page.waitForFunction(()=>typeof htmx==='object');
    const state=()=>page.evaluate(()=>({busy:document.querySelector('#results').getAttribute('aria-busy'),status:document.querySelector('#status').textContent,display:getComputedStyle(document.querySelector('#indicator')).display,disabled:document.querySelector('#load').disabled}));
    assert.deepEqual(await state(),{busy:'false',status:'Ready',display:'none',disabled:false});
    for(const [id,success] of [['load',true],['fail',false]]){
      pending=null;
      await page.click('#'+id);
      await page.waitForFunction(()=>document.querySelector('#indicator').classList.contains('htmx-request')&&document.querySelector('#results').getAttribute('aria-busy')==='true');
      assert.equal((await state()).display,'inline-flex');
      assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('.syn-loader')).animationName),'syn-loader-spin');
      if(success) assert.equal((await state()).disabled,true);
      assert.equal(typeof pending,'function');
      pending();pending=null;
      await page.waitForFunction(()=>!document.querySelector('#indicator').classList.contains('htmx-request')&&document.querySelector('#results').getAttribute('aria-busy')==='false');
      assert.deepEqual(await state(),{busy:'false',status:success?'Results ready':'Request failed',display:'none',disabled:false});
      assert.match(await page.$eval('#results',n=>n.textContent),/New results/);
    }
    await page.goto(base+'/examples/animation-gallery.html');
    await page.waitForFunction(()=>!document.querySelector('#loading-controls').hidden);
    assert.equal(await page.$$eval('[data-loading-id]',nodes=>nodes.length),23);
    await page.evaluate(()=>{const n=document.querySelector('#loading-kind');n.value='kit';n.dispatchEvent(new Event('change'));});
    assert.equal(await page.$$eval('[data-loading-id]:not([hidden])',nodes=>nodes.length),7);
    await page.evaluate(()=>{const n=document.querySelector('#loading-search');n.value='search results';n.dispatchEvent(new Event('input'));});
    assert.equal(await page.$$eval('[data-loading-id]:not([hidden])',nodes=>nodes.length),1);
    await page.evaluate(()=>{const n=document.querySelector('#loading-kind');n.value='';n.dispatchEvent(new Event('change'));const s=document.querySelector('#loading-search');s.value='';s.dispatchEvent(new Event('input'));});
    await page.click('[data-loading-id=ring] .loading-preview summary');
    assert.equal(await page.$eval('[data-loading-id=ring] .syn-loader',n=>getComputedStyle(n).animationName),'syn-loader-spin');
    await page.goto(base+'/examples/animation-timeline.html');
    await page.waitForFunction(()=>!document.querySelector('#timeline-editor').hidden);
    await page.evaluate(()=>{const r=document.querySelector('#timeline-recipe');r.value='enter-hold-exit';document.querySelector('#load-recipe').click();document.querySelector('#timeline-play').click();});
    for(const [time,count] of [[600,3],[100,6],[0,6]]){
      const result=await page.evaluate(time=>{const n=document.querySelector('#timeline-seek');n.value=time;n.dispatchEvent(new Event('input'));return document.querySelector('#timeline-preview').getAnimations({subtree:true}).map(a=>a.currentTime);},time);
      assert.equal(result.length,count);assert.ok(result.every(v=>v===time));
    }
    assert.deepEqual(errors,[]);
    console.log('PASS '+engine+' real HTMX success/error lifecycle, indicator visibility, busy and disabled state, catalog filtering, motion, timeline seek/rewind, no page errors');
  } finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;if(pending)pending();server.close()});
