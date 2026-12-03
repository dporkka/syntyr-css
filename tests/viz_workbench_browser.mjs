import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=resolve('.cloudflare-public');
const headers=await readFile(resolve(root,'_headers'),'utf8');
const csp=headers.match(/Content-Security-Policy: (.+)/)[1];
const mime={'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
  try{
    const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
    if(!path.startsWith(root+'/'))throw Error('invalid');
    res.setHeader('Content-Type',mime[extname(path)]||'application/octet-stream');
    res.setHeader('Content-Security-Policy',csp);
    res.end(await readFile(path));
  }catch{res.statusCode=404;res.end('missing')}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});
try{
  for(const width of [320,1280]){
    const context=await browser.newContext({viewport:{width,height:900},permissions:['clipboard-read','clipboard-write'],acceptDownloads:true,colorScheme:'light'});
    const page=await context.newPage(), errors=[],requests=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    page.on('request',r=>requests.push(r.url()));
    await page.goto(origin+'/tools/viz-workbench.html');
    await page.locator('#chart-preview svg').waitFor();
    assert.equal(await page.locator('#chart-table tbody tr').count(),4);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    for(const type of ['bar','line','area','donut','scatter','horizontal-bar']){
      await page.selectOption('#chart-type',type);
      assert.match(await page.inputValue('#chart-code'),/<svg/);
    }
    await page.emulateMedia({colorScheme:'dark'});
    await page.waitForFunction(()=>document.querySelector('#chart-code').value.includes('#111827'));
    await page.selectOption('#data-format','json');
    await page.fill('#chart-data',JSON.stringify([{label:'<img src=x onerror=alert(1)>',value:7}]));
    assert.equal(await page.locator('#chart-table tbody th').textContent(),'<img src=x onerror=alert(1)>');
    assert.equal(await page.locator('#chart-preview img').count(),0);
    await page.selectOption('#export-format','html');
    assert.match(await page.inputValue('#chart-code'),/<table>/);
    await page.click('#chart-copy');
    await page.waitForFunction(()=>document.querySelector('#chart-export-status').textContent==='Copied.');
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),await page.inputValue('#chart-code'));
    const downloadPromise=page.waitForEvent('download');await page.click('#chart-download');const download=await downloadPromise;
    assert.equal(download.suggestedFilename(),'chart.html');
    assert.match(await readFile(await download.path(),'utf8'),/<table>/);
    await page.fill('#chart-data','invalid');
    assert.equal(await page.isDisabled('#chart-copy'),true);
    assert.equal(await page.inputValue('#chart-code'),'');
    assert.equal(await page.locator('#chart-preview svg').count(),0);
    await page.click('#chart-sample');
    assert.equal(await page.isEnabled('#chart-download'),true);
    await page.selectOption('#export-format','svg');
    const svgDownload=page.waitForEvent('download');await page.click('#chart-download');assert.equal((await svgDownload).suggestedFilename(),'chart.svg');
    for(const value of ['flowchart','sequence','state','class','er','gantt','journey','mindmap','pie','timeline']){
      await page.selectOption('#diagram-type',value);
      assert.ok((await page.inputValue('#diagram-source')).length>10);
    }
    await page.fill('#diagram-source','flowchart TD\nA-->B');
    await page.click('#diagram-copy');
    await page.waitForFunction(()=>document.querySelector('#diagram-status').textContent==='Copied.');
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'flowchart TD\nA-->B');
    assert.deepEqual(errors,[]);
    assert.ok(requests.every(url=>url.startsWith(origin+'/')),requests.join('\n'));
    console.log('PASS width='+width+' six charts, ten templates, local CSP, exact clipboard, downloads, invalidation, hostile labels, system theme, no network');
    await context.close();
  }
}finally{await browser.close();server.close()}
