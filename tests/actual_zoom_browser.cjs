'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.SYNTYR_PLAYWRIGHT_MODULE||'playwright');
const os=require('node:os');
const root=path.resolve(__dirname,'..'),w=fs.mkdtempSync(path.join(os.tmpdir(),'syntyr-real-zoom-'));
const ext=path.join(w,'extension');fs.mkdirSync(ext);
fs.writeFileSync(path.join(ext,'manifest.json'),JSON.stringify({manifest_version:3,name:'Local browser zoom fixture',version:'1.0',permissions:['tabs'],background:{service_worker:'worker.js'}}));
fs.writeFileSync(path.join(ext,'worker.js'),'chrome.runtime.onInstalled.addListener(()=>{});');
const files=new Map([['/examples/application-controls.html','text/html'],['/examples/application-controls-demo.mjs','text/javascript'],['/integrations/headless/controls.mjs','text/javascript'],['/integrations/headless/interactions.css','text/css'],['/dist/syntyr.core.css','text/css']]);
const server=http.createServer((req,res)=>{if(!files.has(req.url)){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':files.get(req.url)});fs.createReadStream(path.join(root,req.url)).pipe(res);});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 const context=await chromium.launchPersistentContext(path.join(w,'profile'),{channel:'chromium',headless:true,viewport:null,args:['--window-size=1280,900','--disable-extensions-except='+path.join(w,'extension'),'--load-extension='+path.join(w,'extension')]});
 try{
  await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
  const p=context.pages()[0];await p.goto(base+'/examples/application-controls.html');await p.getByRole('combobox').first().waitFor();
  let sw=context.serviceWorkers()[0];if(!sw)sw=await context.waitForEvent('serviceworker',{timeout:10000});
  const initial=await p.evaluate(()=>({width:innerWidth,dpr:devicePixelRatio}));
  for(const zoom of [1,2,4]){
   const result=await sw.evaluate(async({base,zoom})=>{const tab=(await chrome.tabs.query({})).find(t=>t.url?.startsWith(base));await chrome.tabs.setZoom(tab.id,zoom);return chrome.tabs.getZoom(tab.id);},{base,zoom});
   assert.ok(Math.abs(result-zoom)<1e-6);
   await p.waitForFunction(({dpr,zoom})=>Math.abs(devicePixelRatio/dpr-zoom)<.05,{dpr:initial.dpr,zoom},{timeout:10000});
   const metrics=await p.evaluate(()=>({width:innerWidth,dpr:devicePixelRatio,scroll:document.documentElement.scrollWidth}));
   console.log(JSON.stringify({zoom,...metrics}));
   assert.ok(Math.abs(metrics.width*zoom-initial.width)<=4,'Viewport must shrink at real zoom');
   assert.ok(metrics.scroll<=metrics.width+1,'Horizontal page overflow at actual browser zoom');
   const combo=p.getByRole('combobox').first();await combo.focus();await combo.press('Escape');
   assert.ok(await combo.evaluate(el=>el===document.activeElement));
   console.log('PASS Chromium actual browser tab zoom',zoom*100+'%', 'DPR and CSS viewport verified, no horizontal page overflow, keyboard focus');
  }
 }finally{await context.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{server.close();fs.rmSync(w,{recursive:true,force:true});});
