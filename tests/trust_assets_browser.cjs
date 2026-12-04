const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  const target = path.resolve(root, '.' + new URL(req.url, 'http://localhost').pathname);
  if (!target.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  const mime = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.svg':'image/svg+xml'};
  res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'");
  res.setHeader('Content-Type', mime[path.extname(target)] || 'application/octet-stream');
  fs.createReadStream(target).on('error', () => { res.statusCode=404; res.end(); }).pipe(res);
});
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  let browser;
  try {
    browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_PATH || undefined});
    const context = await browser.newContext({viewport:{width:320,height:800}, permissions:['clipboard-read','clipboard-write']});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(origin + '/docs/trust-assets.html');
    assert.equal(await page.locator('.asset-card:visible').count(), 36);
    assert.equal(await page.locator('.asset-card img').evaluateAll(imgs => imgs.filter(i => i.complete && i.naturalWidth > 0).length), 72);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.locator('#asset-search').fill('30-day');
    assert.equal(await page.locator('.asset-card:visible').count(), 1);
    const card = page.locator('.asset-card:visible');
    await card.locator('summary').first().click();
    const expected = await card.locator('textarea').first().inputValue();
    await card.getByRole('button', {name:'Copy HTML'}).click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), expected);
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {value:{writeText:async()=>{throw Error('blocked')}}}));
    await card.getByRole('button', {name:'Copy SVG'}).click();
    assert.match(await page.locator('#asset-status').textContent(), /Text selected/);
    await page.locator('#asset-search').fill('no match 123');
    assert.equal(await page.locator('.asset-card:visible').count(), 0);
    await page.locator('#asset-search').fill('');
    assert.equal(await page.locator('.asset-card:visible').count(), 36);
    await page.locator('#asset-editor').waitFor({state:'visible'});
    await page.locator('#edit-shape').selectOption('shield');
    await page.locator('#edit-theme').selectOption('dark');
    await page.locator('#edit-label').fill('Garantia de satisfação');
    await page.locator('#edit-preview').evaluate(i=>i.decode());
    assert.match(await page.locator('#edit-code').inputValue(), /Garantia de satisfação/);
    assert.match(await page.locator('#bar-code').inputValue(), /credit-card-badge-dark.svg/);
    for(const ext of ['svg','png','webp']) {
      const event=page.waitForEvent('download');
      await page.locator('[data-export="'+ext+'"]').click();
      const d=await event;
      assert.match(d.suggestedFilename(),new RegExp('\\.'+ext+'$'));
      const bytes=fs.readFileSync(await d.path());
      if(ext==='png') {assert.equal(bytes.readUInt32BE(16),400);assert.equal(bytes.readUInt32BE(20),400);}
      if(ext==='webp') {assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');}
      if(ext==='svg') assert.match(bytes.toString(),/Garantia de satisfação/);
    }
    await page.locator('#edit-locale').selectOption('pt-BR');
    assert.equal(await page.locator('#edit-label').inputValue(),'Garantia de reembolso');
    await page.locator('#collection-layout').selectOption('pricing');
    await page.locator('#collection-preset').click();
    assert.match(await page.locator('#collection-html').inputValue(),/Teste gratuito/);
    assert.match(await page.locator('#collection-html').inputValue(),/assets\/free-trial.svg/);
    const files={};
    for(const [button,ext] of [['collection-zip','zip'],['collection-sprite','svg'],['collection-json','json']]){
      const event=page.waitForEvent('download'); await page.locator('#'+button).click();
      const d=await event;const bytes=fs.readFileSync(await d.path());files[ext]=bytes;
      if(ext==='zip') {assert.equal(bytes.readUInt32LE(0),0x04034b50);assert.ok(bytes.includes(Buffer.from('LICENSE')));assert.ok(bytes.includes(Buffer.from('Teste gratuito')));}
      if(ext==='svg') assert.match(bytes.toString(),/syn-trust-free-trial/);
      if(ext==='json') assert.equal(JSON.parse(bytes).locale,'pt-BR');
    }
    // The order in a portable collection is part of its serialized state.
    const reversed = JSON.parse(files.json);
    reversed.ids.reverse();
    await page.locator('#collection-import').setInputFiles({name:'reordered.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(reversed))});
    await page.waitForFunction(()=>document.querySelector('#collection-status').textContent==='Collection restored.');
    const actualOrder = await page.locator('#collection-html').inputValue();
    assert.deepEqual([...actualOrder.matchAll(/src="assets\/([^"]+)\.svg"/g)].map(m=>m[1]),reversed.ids);
    const restoredDownload=page.waitForEvent('download');
    await page.locator('#collection-json').click();
    assert.deepEqual(JSON.parse(fs.readFileSync(await (await restoredDownload).path())).ids,reversed.ids);
    for(const [format,button] of [['png','collection-png'],['webp','collection-webp']]){
      const event=page.waitForEvent('download');await page.locator('#'+button).click();
      const download=await event;const bytes=fs.readFileSync(await download.path());
      const entries=new Map();
      for(let offset=0;bytes.readUInt32LE(offset)===0x04034b50;){
        const size=bytes.readUInt32LE(offset+18),nameLength=bytes.readUInt16LE(offset+26),extra=bytes.readUInt16LE(offset+28);
        const start=offset+30+nameLength+extra;
        entries.set(bytes.toString('utf8',offset+30,offset+30+nameLength),bytes.subarray(start,start+size));offset=start+size;
      }
      assert.deepEqual([...entries.keys()].filter(x=>x.startsWith('assets/')),reversed.ids.map(id=>'assets/'+id+'.'+format));
      assert.ok(entries.has('LICENSE'));assert.ok(entries.has('README.txt'));
      assert.deepEqual(JSON.parse(entries.get('collection.json')).ids,reversed.ids);
      for(const id of reversed.ids){
        const data=entries.get('assets/'+id+'.'+format);
        if(format==='png'){assert.equal(data.readUInt32BE(16),400);assert.equal(data.readUInt32BE(20),400);}
        else {assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WEBP');}
      }
    }
    for(const ext of ['jsx','tsx']){
      const event=page.waitForEvent('download');await page.locator('#collection-'+ext).click();
      const d=await event;assert.equal(d.suggestedFilename(),'TrustCollection.'+ext);
      const source=fs.readFileSync(await d.path(),'utf8');
      assert.match(source,/MIT License/);assert.match(source,/Copyright/);
      assert.match(source,/export default function TrustCollection/);assert.match(source,/data:image\/svg\+xml/);
      assert.doesNotMatch(source,/dangerouslySetInnerHTML/);
    }
    await page.locator('#edit-locale').selectOption('de');
    await page.locator('#collection-import').setInputFiles({name:'collection.json',mimeType:'application/json',buffer:files.json});
    await page.waitForFunction(()=>document.querySelector('#collection-status').textContent==='Collection restored.');
    assert.equal(await page.locator('#edit-locale').inputValue(),'pt-BR');
    await page.locator('#collection-import').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"ids":["../x"]}')});
    await page.waitForFunction(()=>document.querySelector('#collection-status').textContent==='Invalid collection');
    assert.equal(await page.locator('#edit-locale').inputValue(),'pt-BR');
    await page.locator('#edit-label').fill('');
    assert.equal(await page.locator('[data-export="svg"]').isDisabled(),true);
    assert.deepEqual(errors, []);
    const noJS = await browser.newContext({javaScriptEnabled:false});
    const plain = await noJS.newPage();
    await plain.goto(origin + '/docs/trust-assets.html');
    assert.equal(await plain.locator('.asset-card:visible').count(), 36);
    await plain.locator('summary').first().click();
    assert.match(await plain.locator('textarea:visible').first().inputValue(), /<img/);
    console.log('PASS: baseline gallery, mobile, CSP-safe editor, localized text, dark shield, responsive trust bar, SVG/PNG/WebP downloads, localized collection ZIP/sprite/JSON and guarded restoration');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
