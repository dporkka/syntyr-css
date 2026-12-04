const {chromium,firefox}=require('playwright');
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}
 res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript','.json':'application/json'})[path.extname(file)]||'application/octet-stream');
 fs.createReadStream(file).on('error',()=>{res.writeHead(404);res.end()}).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{
  for(const [name,engine] of Object.entries({chromium,firefox})){
   const executablePath=process.env[name.toUpperCase()+'_EXECUTABLE'];
   const browser=await engine.launch({headless:true,...(executablePath?{executablePath}:{})});
   try{
    for(const width of [320,1280]){
     const page=await browser.newPage({viewport:{width,height:850}});
     const errors=[];page.on('pageerror',e=>errors.push(e.message));
     await page.goto('http://127.0.0.1:'+server.address().port+'/examples/animation-editor.html?glyph=braille-orbit#glyph-editor');
     await page.locator('#glyph-controls').waitFor({state:'visible'});
     assert.equal(await page.locator('#glyph-preset').inputValue(),'braille-orbit');
     assert.equal(await page.locator('#glyph-preset option').count(),54);
     await page.locator('#glyph-family').selectOption('ascii');
     assert.equal(await page.locator('#glyph-preset option').count(),18);
     await page.locator('#glyph-search').fill('queue');
     assert.equal(await page.locator('#glyph-preset option').count(),1);
     await page.locator('#glyph-load-preset').click();
     await page.locator('#glyph-search').fill('');
     assert.match(await page.locator('#glyph-frames').inputValue(),/>\.\.\./);
     await page.locator('#glyph-status-recipe').selectOption('Searching…');
     assert.equal(await page.locator('#glyph-preview [role=status]').innerText().then(s=>s.includes('Searching…')),true);
     await page.locator('#glyph-frames').fill('<\n>\n&\n{x}');
     await page.locator('#glyph-apply').click();
     await page.locator('#glyph-replay').click();
     await page.locator('#glyph-seek').fill('3');
     assert.equal(await page.locator('#glyph-inspect').textContent(),'&');
     assert.equal(await page.locator('#glyph-preview .syn-glyph-cycle__frame').first().textContent(),'<');
     await page.locator('#glyph-format').selectOption('composition');
     const composition=await page.locator('#glyph-code').inputValue();
     assert.equal(JSON.parse(composition).frames[3],'{x}');
     await page.locator('#glyph-frames').fill('x');
     await page.locator('#glyph-apply').click();
     assert.equal(await page.locator('#glyph-code').inputValue(),'');
     assert.equal(await page.locator('#glyph-copy').isDisabled(),true);
     await page.locator('#glyph-restore-json').evaluate(e=>e.closest('details').open=true);
     await page.locator('#glyph-restore-json').fill(composition);
     await page.locator('#glyph-restore').click();
     assert.equal(await page.locator('#glyph-frames').inputValue(),'<\n>\n&\n{x}');
     await page.emulateMedia({reducedMotion:'reduce'});
     await page.locator('#glyph-replay').click();
     await page.waitForFunction(()=>{const e=document.querySelector('#glyph-preview .syn-glyph-cycle__strip');return e&&getComputedStyle(e).animationName==='none';});
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),JSON.stringify(await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,12).map(e=>[e.tagName,e.id,e.className,e.getBoundingClientRect().right])}))));
     await page.emulateMedia({reducedMotion:'no-preference'});
     await page.locator('#glyph-generator summary').click();
     await page.locator('#glyph-gen-family').selectOption('braille');
     await page.locator('#glyph-gen-pattern').selectOption('ripple');
     await page.locator('#glyph-gen-seed').fill('42');
     await page.locator('#glyph-generate').click();
     const generated=await page.locator('#glyph-frames').inputValue();
     assert.equal(generated.split('\n\n').length,8);
     await page.locator('#glyph-generate').click();
     assert.equal(await page.locator('#glyph-frames').inputValue(),generated);
     const geometry=await page.locator('#glyph-preview .syn-glyph-cycle').evaluate(n=>{
       const strip=n.firstElementChild, frames=[...strip.children], a=strip.getAnimations()[0];
       a.pause();const duration=a.effect.getComputedTiming().duration;
       return frames.map((f,i)=>{a.currentTime=(i+.5)*duration/frames.length;return [Math.abs(n.getBoundingClientRect().top-f.getBoundingClientRect().top),Math.abs(n.getBoundingClientRect().height-f.getBoundingClientRect().height)]});
     });
     assert.ok(geometry.every(([offset,height])=>offset<1&&height<1),JSON.stringify(geometry));
     await page.emulateMedia({reducedMotion:'reduce'});
     await page.waitForFunction(()=>{const e=document.querySelector('#glyph-preview .syn-glyph-cycle__strip');return e&&getComputedStyle(e).animationName==='none';});
     await page.locator('#glyph-visual summary').click();
     await page.locator('#glyph-frames').fill('⠁\n⠂\n⠄\n⡀');
     await page.locator('#glyph-apply').click();
     const dot=page.locator('#glyph-dot-grid button').nth(1);
     await dot.focus();await page.keyboard.press('Space');
     assert.equal(await dot.getAttribute('aria-pressed'),'true');
     assert.equal((await page.locator('#glyph-frames').inputValue()).split('\n')[0],'⠉');
     await page.locator('#glyph-frame-duplicate').click();
     assert.equal(await page.locator('#glyph-edit-frame option').count(),5);
     assert.equal(await page.locator('#glyph-code').inputValue(),'');
     await page.locator('#glyph-frame-delete').click();
     assert.equal(await page.locator('#glyph-edit-frame option').count(),4);
     await page.locator('#glyph-edit-frame').selectOption('0');
     await page.locator('#glyph-dot-clear').click();
     assert.equal((await page.locator('#glyph-frames').inputValue()).split('\n')[0],'⠀');
     await page.locator('#glyph-dot-fill').click();
     assert.equal((await page.locator('#glyph-frames').inputValue()).split('\n')[0],'⣿');
     await page.locator('#glyph-transform').selectOption('invert');
     await page.locator('#glyph-transform-apply').click();
     assert.equal((await page.locator('#glyph-frames').inputValue()).split('\n')[0],'⠀');
     await page.locator('#glyph-format').selectOption('svg');
     const svg=await page.locator('#glyph-code').inputValue();
     assert.match(svg,/steps\(4,end\)/);
     const asset=await browser.newPage();
     await asset.setContent(svg);
     await asset.emulateMedia({reducedMotion:'reduce'});
     assert.equal(await asset.locator('.syn-glyph-svg-strip').evaluate(n=>getComputedStyle(n).animationName),'none');
     await asset.emulateMedia({reducedMotion:'no-preference'});
     const svgPositions=await asset.locator('.syn-glyph-svg-strip').evaluate(n=>{
       const a=n.getAnimations()[0];a.pause();const duration=a.effect.getComputedTiming().duration;
       return [...n.children].map((f,i)=>{a.currentTime=(i+.5)*duration/n.children.length;return f.getBoundingClientRect().top;});
     });
     assert.ok(svgPositions.every(y=>Math.abs(y-svgPositions[0])<1),JSON.stringify(svgPositions));
     await asset.close();
     const download=page.waitForEvent('download');
     await page.locator('#glyph-gif-download').click();
     const file=await download;
     assert.equal(file.suggestedFilename(),'syntyr-glyph.gif');
     assert.equal(fs.readFileSync(await file.path()).subarray(0,6).toString(),'GIF89a');
     await page.locator('#glyph-format').selectOption('sheet');
     assert.match(await page.locator('#glyph-code').inputValue(),/^<svg /);
     await page.locator('#glyph-format').selectOption('tsx');
     assert.match(await page.locator('#glyph-code').inputValue(),/as CSSProperties/);
     await page.locator('#glyph-gen-pattern').selectOption('plasma');
     await page.locator('#glyph-generate').click();
     await page.locator('#glyph-gen-pattern').selectOption('orbit');
     await page.locator('#glyph-union').click();
     assert.equal(await page.locator('#glyph-edit-frame option').count(),8);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'visual editor reflow');
     assert.deepEqual(errors,[]);
     await page.close();
     console.log('PASS',name,width,'catalog filter, custom frames, status recipe, timeline, invalidation, JSON roundtrip, reduced motion, reflow, keyboard dot editing, draft operations, transformations, SVG animation/TSX/GIF download, layer union');
    }
   }finally{await browser.close()}
  }
 }finally{server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
