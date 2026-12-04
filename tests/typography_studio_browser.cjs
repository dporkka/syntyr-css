/* Rendered qualification with the existing optional Playwright test tooling. */
const { chromium, firefox, webkit } = require(process.env.SYNTYR_PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname,'..');
const registry = require('../metadata/typography-registry.v1.json');
const engine = process.argv[2] || 'chromium';
(async()=>{
  const browser = await ({chromium,firefox,webkit}[engine]).launch({headless:true,...(process.env.SYNTYR_BROWSER_EXECUTABLE ? {executablePath:process.env.SYNTYR_BROWSER_EXECUTABLE}: {})});
  try {
    const page = await browser.newPage();
    const errors = [];
    const external = [];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if (!r.url().startsWith('file:')) external.push(r.url())});
    await page.goto(pathToFileURL(path.join(root,'docs/typography-studio.html')).href);
    const counts = await page.evaluate(()=>['fonts','palettes','scales','headings','subheadings'].map(id=>document.getElementById(id).options.length));
    assert.deepEqual(counts,[24,10,7,30,15]);
    assert.equal(await page.locator('.type-example').count(),45);
    let paletteCases=0,scaleCases=0;
    for (const width of [320,390,1440]) {
      await page.setViewportSize({width,height:900});
      for (const [id,tokens] of Object.entries(registry.palettes)) {
        await page.selectOption('#palettes',id);
        const actual = await page.evaluate(()=>{
          const s=document.querySelector('#specimen');
          const rgb=sel=>getComputedStyle(s.querySelector(sel)).color;
          const toHex=str=>'#'+str.match(/\d+/g).slice(0,3).map(v=>Number(v).toString(16).padStart(2,'0')).join('').toUpperCase();
          return {bg:toHex(getComputedStyle(s).backgroundColor),heading:toHex(rgb('#sample-heading')),sub:toHex(rgb('#sample-subheading')),body:toHex(rgb('.syn-type-body')),caption:toHex(rgb('.syn-type-caption')),link:toHex(rgb('.syn-type-link')),overflow:document.documentElement.scrollWidth>innerWidth+1,contrast:document.querySelector('#contrast').textContent};
        });
        for(const [role,token] of Object.entries({bg:'--syn-type-surface',heading:'--syn-text-heading',sub:'--syn-text-subheading',body:'--syn-text-body',caption:'--syn-text-caption',link:'--syn-text-link'})) assert.equal(actual[role],tokens[token],id+':'+role);
        assert.match(actual.contrast,/AA normal text/);
        assert.equal(actual.overflow,false,id+' at '+width);
        paletteCases++;
      }
      for (const id of Object.keys(registry.scales)) {
        await page.selectOption('#scales',id);
        const result=await page.evaluate(()=>{
          const section=document.querySelector('#specimen');
          const style=getComputedStyle(section);
          const probes=['syn-page-title','syn-section-heading','syn-heading','syn-card-heading'].map(name=>{
            const probe=document.createElement('h3');probe.className=name;probe.textContent='Example';section.append(probe);
            const size=parseFloat(getComputedStyle(probe).fontSize);probe.remove();return size;
          });
          return {sizes:probes,overflow:document.documentElement.scrollWidth>innerWidth+1,body:style.fontSize};
        });
        const [a,b,c,d]=result.sizes;
        assert.ok(a>b&&b>c&&c>d,JSON.stringify({id,width,result}));
        assert.equal(result.overflow,false,id+' at '+width);
        scaleCases++;
      }
    }
    for (const [id,tokens] of Object.entries(registry.fonts)) {
      await page.selectOption('#fonts',id);
      const actual=await page.evaluate(()=>[getComputedStyle(document.querySelector('#sample-heading')).fontFamily,getComputedStyle(document.querySelector('.syn-type-body')).fontFamily]);
      assert.ok(actual[0].includes(tokens['--syn-font-display'].split(',')[0].replaceAll('"','')),id+': heading '+actual[0]);
      assert.ok(actual[1].includes(tokens['--syn-font'].split(',')[0].replaceAll('"','')),id+': body '+actual[1]);
    }
    await page.setViewportSize({width:320,height:900});
    for (const id of Object.keys(registry.headings)) {
      await page.selectOption('#headings',id);
      assert.ok((await page.locator('#sample-heading').getAttribute('class')).includes('syn-type-heading--'+id));
      assert.ok((await page.locator('#snippet').inputValue()).includes('syn-type-heading--'+id));
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,id);
    }
    for (const id of Object.keys(registry.subheadings)) {
      await page.selectOption('#subheadings',id);
      assert.ok((await page.locator('#sample-subheading').getAttribute('class')).includes('syn-type-subheading--'+id));
      assert.ok((await page.locator('#snippet').inputValue()).includes('syn-type-subheading--'+id));
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,id);
    }
    await page.setViewportSize({width:320,height:900});
    await page.fill('#specimen-text','<img src=x onerror=alert(1)> '+ 'W'.repeat(160));
    assert.equal(await page.locator('#sample-heading img').count(),0);
    assert.ok((await page.locator('#snippet').inputValue()).includes('&lt;img'));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
    await page.selectOption('#headings','minimal-bold');
    await page.fill('#font-filter','Inter');
    assert.ok(await page.locator('#font-matches option').count()>1);
    await page.selectOption('#font-matches','modern-minimal');
    assert.equal(await page.locator('#fonts').inputValue(),'modern-minimal');
    await page.fill('#font-filter','nonexistent-face-123');
    assert.equal(await page.locator('#font-matches option').count(),1);
    await page.selectOption('#compare-font','academic');
    assert.equal(await page.locator('#comparison').isVisible(),true);
    assert.equal(await page.locator('#comparison').getAttribute('data-syn-font'),'academic');
    assert.ok((await page.locator('#comparison h2').textContent()).includes('<img'));
    assert.equal(await page.locator('#comparison img').count(),0);
    assert.equal(await page.locator('#comparison [id]').count(),0);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
    await page.selectOption('#export-format','json');
    const preset=JSON.parse(await page.locator('#snippet').inputValue());
    assert.equal(preset.font,'modern-minimal');
    assert.ok(preset.heading.startsWith('<img'));
    await page.selectOption('#export-format','dtcg');
    const dtcg=JSON.parse(await page.locator('#snippet').inputValue());
    assert.equal(dtcg.font['font-display'].$type,'fontFamily');
    assert.equal(dtcg.palette['text-heading'].$type,'color');
    assert.ok(dtcg.scale.$extensions['com.syntyr.responsive-css']['type-display']);
    await page.selectOption('#export-format','css');
    assert.ok((await page.locator('#snippet').inputValue()).includes('--syn-font-display:'));
    assert.ok(!(await page.locator('#snippet').inputValue()).includes('<img'));
    await page.selectOption('#export-format','tsx');
    const tsx=await page.locator('#snippet').inputValue();
    assert.ok(tsx.includes('className='));
    assert.ok(!tsx.includes('<img'));
    assert.ok(tsx.includes('\\u003cimg'));
    await page.selectOption('#export-format','html');
    await page.selectOption('#compare-font','');
    assert.equal(await page.locator('#comparison').isVisible(),false);
    await page.addStyleTag({content:'html { font-size: 200%; }'});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'200% text resize');
    assert.deepEqual(errors,[]);
    assert.deepEqual(external,[]);
    const css=fs.readFileSync(path.join(root,'dist/syntyr.core.css'),'utf8');
    await page.setContent('<div class="syn-root" data-syn-theme="studio"><section id="outer" data-syn-text-palette="graphite-dark" data-syn-font="modern-product"><h2 class="syn-type-heading">Parent</h2><section id="reset" data-syn-theme="studio"><h2 class="syn-type-heading">Reset</h2></section><section id="override" data-syn-theme="studio" data-syn-text-palette="pure-minimal"><h2 class="syn-type-heading">Override</h2></section></section></div><div id="host" data-syn-text-palette="graphite-dark"><h2 class="syn-type-heading">Host</h2></div>');
    await page.addStyleTag({content:css});
    const nested=await page.evaluate(()=>Object.fromEntries(['outer','reset','override','host'].map(id=>{const e=document.getElementById(id);return [id,[getComputedStyle(e).backgroundColor,getComputedStyle(e.querySelector('h2')).color]]})));
    assert.deepEqual(nested.outer,['rgb(18, 18, 18)','rgb(250, 250, 250)']);
    assert.deepEqual(nested.override,['rgb(255, 255, 255)','rgb(0, 0, 0)']);
    assert.notEqual(nested.reset[1],nested.outer[1]);
    assert.equal(nested.host[0],'rgba(0, 0, 0, 0)');
    await page.setContent('<section class="syn-root" data-syn-typography="application" style="--syn-font: monospace; --syn-font-ui: serif"><p id="plain">Plain text</p><input id="native" aria-label="Example"><p class="syn-body" id="body">Body</p></section>');
    await page.addStyleTag({content:css});
    assert.deepEqual(await page.evaluate(()=>['plain','native','body'].map(id=>getComputedStyle(document.getElementById(id)).fontFamily)),['serif','serif','serif']);
    console.log('PASS '+engine+': '+paletteCases+' palette/viewport, '+scaleCases+' scale/viewport, 24 font, 45 modifier/export cases; nested scopes, hostile text, no external requests');
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
