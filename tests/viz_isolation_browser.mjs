import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const bundle=await readFile(process.env.MERMAID_BUNDLE,'utf8');
const module=await readFile(new URL('../integrations/viz/isolation.mjs',import.meta.url));
const server=createServer((req,res)=>{
  if(req.url==='/isolation.mjs'){res.setHeader('Content-Type','text/javascript');res.end(module)}
  else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><html><body><main id="preview"></main></body></html>')}
  else {res.statusCode=404;res.end('missing')}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
try{
  const page=await browser.newPage();
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>requests.push(r.url()));
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  const status=await page.evaluate(async bundle=>{
    const {mountMermaidPreview}=await import('/isolation.mjs');
    const root=document.querySelector('#preview');
    const frame=await mountMermaidPreview(root,bundle,'flowchart TD\nA[Lead] --> B[Quote]');
    let denied=false;
    try{void frame.contentWindow.document.body}catch{denied=true}
    return {sandbox:frame.getAttribute('sandbox'),denied,hostSVG:root.querySelector('svg')!==null};
  },bundle);
  assert.deepEqual(status,{sandbox:'allow-scripts',denied:true,hostSVG:false});
  const child=page.frames().find(f=>f!==page.mainFrame());
  assert.ok(child);
  assert.equal(await child.locator('#diagram svg').count(),1);
  assert.match(await child.locator('#diagram').innerText(),/Lead/);
  const result=await child.evaluate(async()=>{
    let parentDenied=false,networkDenied=false;
    try{void parent.document.body}catch{parentDenied=true}
    try{await fetch('https://example.invalid/probe')}catch{networkDenied=true}
    return {parentDenied,networkDenied,origin:self.origin};
  });
  assert.deepEqual(result,{parentDenied:true,networkDenied:true,origin:'null'});
  assert.ok(requests.every(r=>r.startsWith('http://127.0.0.1:')),requests);
  const denied=await page.evaluate(async bundle=>{
    const {mountMermaidPreview}=await import('/isolation.mjs');
    try{await mountMermaidPreview(document.querySelector('#preview'),bundle,'flowchart TD\nclick A "https://example.invalid"');return false}catch{return true}
  },bundle);
  assert.ok(denied);
  assert.deepEqual(errors,[]);
  console.log('PASS actual Mermaid: opaque iframe origin, parent access denied both directions, network blocked, hostile source denied, no host SVG');
}finally{await browser.close();server.close()}
