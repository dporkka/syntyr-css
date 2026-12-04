'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const http = require('node:http');
const fs = require('node:fs');
const engines = require(process.env.SYNTYR_PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname,'..');
const files = new Map([
  ['/examples/application-controls.html','text/html'],
  ['/examples/application-controls-demo.mjs','text/javascript'],
  ['/integrations/headless/controls.mjs','text/javascript'],
  ['/integrations/headless/interactions.css','text/css'],
  ['/dist/syntyr.core.css','text/css']
]);
const server=http.createServer((req,res)=>{
  if(!files.has(req.url)){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'content-type':files.get(req.url)});
  fs.createReadStream(path.join(root,req.url)).pipe(res);
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const fixture=process.env.SYNTYR_FIXTURE_URL || 'http://127.0.0.1:'+server.address().port+'/examples/application-controls.html';
  for(const name of (process.env.SYNTYR_BROWSER?[process.env.SYNTYR_BROWSER]:['chromium','firefox','webkit'])){
    const browser=await engines[name].launch({headless:true});
    try{
      const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
      const page=await context.newPage();
      const errors=[]; page.on('pageerror',e=>errors.push(e.message));
      await page.goto(fixture);
      // Reusable controllers must mount explicitly and restore their original DOM on destroy.
      await page.evaluate(async()=>{
        const {enhanceCommandPalette,enhanceResizableWorkspace}=await import('/integrations/headless/controls.mjs');
        const host=document.createElement('section');host.id='lifecycle-fixture';
        host.innerHTML='<button type="button" data-command-open hidden>Open test palette</button><dialog data-command-dialog aria-label="Test palette"><input data-command-query aria-label="Query"><p data-command-status></p><ul><li><a data-command-item href="#test-dest">Destination</a></li></ul><p data-command-empty hidden>No matches</p><button type="button" data-command-close>Close</button></dialog><section data-syn-resizable><div class="syn-resizable-workspace__panes"><div id="leading-pane">Leading</div><div class="syn-resizable-workspace__separator" hidden tabindex="-1" role="separator" aria-label="Resize" aria-controls="leading-pane" aria-valuemin="20" aria-valuemax="70" aria-valuenow="35"></div><div>Trailing</div></div></section>';
        document.querySelector('main').append(host);
        const dialog=host.querySelector('dialog'),trigger=host.querySelector('[data-command-open]'),workspace=host.querySelector('[data-syn-resizable]');
        window.paletteLifecycle=enhanceCommandPalette(dialog,{trigger});
        window.resizeLifecycle=enhanceResizableWorkspace(workspace);
        if(enhanceCommandPalette(dialog,{trigger})!==window.paletteLifecycle||enhanceResizableWorkspace(workspace)!==window.resizeLifecycle)throw Error('mount not idempotent');
      });
      await page.getByRole('button',{name:'Open test palette'}).click();
      assert.ok(await page.getByRole('dialog',{name:'Test palette'}).isVisible());
      await page.evaluate(()=>window.paletteLifecycle.destroy());
      assert.equal(await page.locator('#lifecycle-fixture dialog').evaluate(el=>el.open),false);
      assert.ok(await page.locator('#lifecycle-fixture [data-command-open]').evaluate(el=>el.hidden));
      const grip=page.locator('#lifecycle-fixture [role=separator]');
      await grip.focus();await grip.press('End');assert.equal(await grip.getAttribute('aria-valuenow'),'70');
      await page.evaluate(()=>window.resizeLifecycle.destroy());
      assert.equal(await grip.getAttribute('aria-valuenow'),'35');
      assert.equal(await grip.getAttribute('tabindex'),'-1');
      assert.ok(await grip.evaluate(el=>el.hidden));
      await page.evaluate(()=>document.querySelector('#lifecycle-fixture').remove());
      // Native list fallback becomes an explicit single-selection tree.
      await page.evaluate(async()=>{
        const {enhanceTreeview}=await import('/integrations/headless/controls.mjs');
        const root=document.createElement('ul');root.id='tree-fixture';root.className='syn-treeview';root.setAttribute('aria-label','Resource selection');
        root.innerHTML='<li><span>North</span><ul><li><span>Billboards</span></li><li><span>Campaigns</span></li></ul></li><li><span>South</span><ul><li><span>Inventory</span></li></ul></li>';
        document.querySelector('main').append(root);
        window.treeEvents=[];root.addEventListener('syntyr:tree-select',e=>window.treeEvents.push(e.detail.item.textContent.trim()));
        window.treeController=enhanceTreeview(root);
      });
      const tree=page.getByRole('tree',{name:'Resource selection'});
      const north=tree.getByRole('treeitem',{name:'North',exact:true});
      const billboards=tree.getByRole('treeitem',{name:'Billboards',exact:true});
      const campaigns=tree.getByRole('treeitem',{name:'Campaigns',exact:true});
      const south=tree.getByRole('treeitem',{name:'South',exact:true});
      await north.focus();
      assert.equal(await north.getAttribute('aria-expanded'),'false');
      await north.press('ArrowRight');assert.equal(await north.getAttribute('aria-expanded'),'true');
      await north.press('ArrowRight');assert.ok(await billboards.evaluate(el=>el===document.activeElement));
      await billboards.press('ArrowDown');assert.ok(await campaigns.evaluate(el=>el===document.activeElement));
      await campaigns.press('Space');assert.equal(await campaigns.getAttribute('aria-selected'),'true');
      assert.deepEqual(await page.evaluate(()=>window.treeEvents),['Campaigns']);
      await campaigns.press('ArrowLeft');assert.ok(await north.evaluate(el=>el===document.activeElement));
      await north.press('ArrowLeft');assert.equal(await north.getAttribute('aria-expanded'),'false');
      await north.press('End');assert.ok(await south.evaluate(el=>el===document.activeElement));
      await south.press('Enter');assert.equal(await south.getAttribute('aria-selected'),'true');
      assert.equal(await tree.locator('[aria-selected=true]').count(),1);
      await south.press('Home');assert.ok(await north.evaluate(el=>el===document.activeElement));
      await north.press('s');assert.ok(await south.evaluate(el=>el===document.activeElement));
      await south.click();assert.equal(await south.getAttribute('aria-expanded'),'true');
      await tree.getByRole('treeitem',{name:'Inventory',exact:true}).click();
      assert.equal(await tree.getByRole('treeitem',{name:'Inventory',exact:true}).getAttribute('aria-selected'),'true');
      if(process.env.SYNTYR_AXE_JS){await page.addScriptTag({path:process.env.SYNTYR_AXE_JS});const audit=await page.evaluate(async()=>axe.run('#tree-fixture',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));assert.equal(audit.violations.length,0,JSON.stringify(audit.violations));console.log('TREE AXE',name,JSON.stringify({violations:audit.violations.length,incomplete:audit.incomplete.map(v=>v.id)}));}
      await page.evaluate(()=>window.treeController.destroy());
      assert.equal(await page.locator('#tree-fixture').getAttribute('role'),null);
      assert.equal(await page.locator('#tree-fixture [hidden]').count(),0);
      assert.equal(await page.locator('#tree-fixture [tabindex]').count(),0);
      await page.evaluate(()=>document.querySelector('#tree-fixture').remove());
      // Free-form tags preserve the native named text control and block duplicates.
      await page.evaluate(async()=>{
        const {enhanceTagInput}=await import('/integrations/headless/controls.mjs');
        const form=document.createElement('form');form.id='tag-form';
        form.innerHTML='<label for="free-tags">Tags</label><input id="free-tags" name="tags" required value="alpha" class="syn-input"><button type="submit">Save tags</button><button type="reset">Reset tags</button>';
        document.querySelector('main').append(form);
        form.addEventListener('submit',e=>{e.preventDefault();form.dataset.submitted=JSON.stringify([...new FormData(form)]);});
        window.tagController=enhanceTagInput(form.querySelector('input'),{maxTags:3,maxTagLength:12});
      });
      const tagsInput=page.getByRole('textbox',{name:'Tags',exact:true});
      await tagsInput.fill('alpha, beta');
      await page.getByRole('button',{name:'Remove alpha',exact:true}).click();
      assert.equal(await tagsInput.inputValue(),'beta');
      await tagsInput.fill('beta, beta');
      await page.getByRole('button',{name:'Save tags'}).click();
      assert.equal(await page.locator('#tag-form').getAttribute('data-submitted'),null);
      assert.equal(await tagsInput.evaluate(el=>el.validity.customError),true);
      for(const invalid of ['   ','beta,,gamma','one,two,three,four','1234567890123']){
        await tagsInput.fill(invalid);
        assert.equal(await tagsInput.evaluate(el=>el.checkValidity()),false,invalid);
      }
      await tagsInput.fill('<img src=x>, beta');
      assert.equal(await page.locator('#tag-form img').count(),0);
      await page.getByRole('button',{name:'Remove <img src=x>',exact:true}).click();
      assert.equal(await tagsInput.inputValue(),'beta');
      await tagsInput.fill('beta, gamma');
      await page.getByRole('button',{name:'Save tags'}).click();
      assert.equal(await page.locator('#tag-form').getAttribute('data-submitted'),'[["tags","beta, gamma"]]');
      await page.getByRole('button',{name:'Reset tags'}).click();
      await page.getByRole('button',{name:'Remove alpha',exact:true}).waitFor();
      await page.evaluate(()=>window.tagController.destroy());
      assert.ok(await tagsInput.isVisible());
      assert.equal(await page.getByRole('button',{name:'Remove alpha',exact:true}).count(),0);
      await page.evaluate(()=>document.querySelector('#tag-form').remove());
      // Required native select: accessible name, description, invalid focus, and real form serialization.
      await page.evaluate(async()=>{
        const {enhanceCombobox}=await import('/integrations/headless/controls.mjs');
        const form=document.createElement('form');
        form.id='required-choice-form';
        form.innerHTML='<span id="required-choice-label">Required city</span><p id="required-choice-help">Select a supported city.</p><select id="required-choice" name="city" required aria-labelledby="required-choice-label" aria-describedby="required-choice-help"><option value="">Choose</option><option value="rome">Rome</option></select><button type="submit">Save required choice</button><button type="reset">Reset required choice</button>';
        document.querySelector('main').append(form);
        form.addEventListener('submit',e=>{e.preventDefault();form.dataset.submitted=JSON.stringify([...new FormData(form)]);});
        window.requiredChoice=enhanceCombobox(form.querySelector('select'));
      });
      const required=page.getByRole('combobox',{name:'Required city'});
      assert.equal(await required.getAttribute('aria-describedby'),'required-choice-help');
      assert.equal(await required.getAttribute('aria-required'),'true');
      await page.getByRole('button',{name:'Save required choice'}).click();
      assert.equal(await page.locator('#required-choice-form').getAttribute('data-submitted'),null);
      assert.ok(await required.evaluate(el=>el===document.activeElement));
      await required.fill('Rome');await required.press('ArrowDown');await required.press('Enter');
      await page.getByRole('button',{name:'Save required choice'}).click();
      assert.equal(await page.locator('#required-choice-form').getAttribute('data-submitted'),'[["city","rome"]]');
      await page.evaluate(()=>delete document.querySelector('#required-choice-form').dataset.submitted);
      await required.fill('Unmatched');
      await page.getByRole('button',{name:'Save required choice'}).click();
      assert.equal(await page.locator('#required-choice-form').getAttribute('data-submitted'),null);
      await required.press('Escape');
      assert.equal(await required.inputValue(),'Rome');
      await page.getByRole('button',{name:'Reset required choice'}).click();
      await page.waitForFunction(()=>document.querySelector('#required-choice-form input[role=combobox]').value==='Choose');
      await page.evaluate(()=>{window.requiredChoice.destroy();});
      assert.ok(await page.locator('#required-choice').isVisible());
      assert.equal(await page.locator('#required-choice').evaluate(el=>el.validity.valueMissing),true);
      await page.evaluate(()=>document.querySelector('#required-choice-form').remove());
      const combo=page.getByRole('combobox',{name:'City'});
      await combo.fill('ber');
      assert.equal(await page.getByRole('option',{name:'Berlin'}).count(),1);
      await combo.press('ArrowDown'); await combo.press('Enter');
      assert.equal(await page.locator('#city').inputValue(),'berlin');
      assert.equal(await combo.inputValue(),'Berlin');
      await page.evaluate(()=>{document.querySelector('form').addEventListener('submit',e=>{e.preventDefault();document.body.dataset.submitted='yes';});});
      await combo.fill('nothing'); await combo.press('Enter');
      assert.equal(await page.locator('body').getAttribute('data-submitted'),null);
      await combo.fill('nothing'); await combo.press('Escape');
      assert.equal(await combo.inputValue(),'Berlin');
      const filter=page.getByRole('searchbox',{name:'Filter categories'});
      await filter.fill('eng'); await page.getByRole('button',{name:'Add Engineering'}).tap();
      assert.deepEqual(await page.locator('#categories').evaluate(el=>[...el.selectedOptions].map(o=>o.value)),['engineering']);
      await page.getByRole('button',{name:'Remove Engineering'}).click();
      assert.equal(await page.locator('#categories').evaluate(el=>el.selectedOptions.length),0);
      const overview=page.getByRole('tab',{name:'Overview'}), details=page.getByRole('tab',{name:'Details'});
      await overview.focus(); await overview.press('ArrowRight');
      assert.equal(await details.getAttribute('aria-selected'),'true');
      assert.ok(await page.getByRole('tabpanel',{name:'Details'}).isVisible());
      await page.evaluate(()=>document.documentElement.dir='rtl');
      await details.press('ArrowRight');
      assert.equal(await overview.getAttribute('aria-selected'),'true');
      const tooltip=page.getByRole('tooltip');
      await page.getByRole('button',{name:'Format help'}).focus();
      assert.ok(await tooltip.isVisible()); await page.keyboard.press('Escape'); assert.equal(await tooltip.isVisible(),false);
      await page.getByRole('button',{name:'Show password'}).click();
      assert.equal(await page.locator('#password').getAttribute('type'),'text');
      await page.getByRole('button',{name:'Hide password'}).click();
      assert.equal(await page.locator('#password').getAttribute('type'),'password');
      await page.getByRole('button',{name:'Increase quantity'}).click();
      assert.equal(await page.locator('#quantity').inputValue(),'2');
      await page.getByRole('button',{name:'Increase quantity'}).click();
      assert.equal(await page.locator('#quantity').inputValue(),'2');
      await page.getByRole('button',{name:'Notify'}).click();
      await page.getByRole('button',{name:'Notify'}).click();
      assert.equal(await page.locator('.syn-toast').count(),2);
      await page.getByRole('button',{name:'Dismiss Example notification'}).first().click();
      assert.equal(await page.locator('.syn-toast').count(),1);
      await page.getByRole('button',{name:'Reset'}).click();
      await page.waitForFunction(()=>document.querySelector('input[role=combobox]').value==='London');
      await page.evaluate(async()=>{
        const {enhanceCombobox,enhancePassword}=await import('/integrations/headless/controls.mjs');
        const select=document.getElementById('city');
        const first=enhanceCombobox(select);first.destroy();
        const second=enhanceCombobox(select);first.destroy();
        if(enhanceCombobox(select)!==second)throw Error('stale teardown');
        second.destroy();
        if(select.hidden)throw Error('fallback not restored');
      });
      assert.ok(await page.locator('#city').isVisible());
      assert.deepEqual(errors,[]);
      if(process.env.SYNTYR_AXE_JS){
        await page.addScriptTag({path:process.env.SYNTYR_AXE_JS});
        const audit=await page.evaluate(async()=>await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));
        assert.equal(audit.violations.length,0,JSON.stringify(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))));
        console.log('AXE',name,JSON.stringify({violations:audit.violations.length,incomplete:audit.incomplete.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))}));
      }
      await context.close();
      const native=await browser.newContext({javaScriptEnabled:false});
      const fallback=await native.newPage(); await fallback.goto(fixture);
      assert.ok(await fallback.locator('#city').isVisible());
      assert.ok(await fallback.locator('#categories').isVisible());
      assert.equal(await fallback.locator('#project-tags').inputValue(),'design, review');
      assert.equal(await fallback.locator('#project-tags').getAttribute('name'),'tags');
      assert.equal(await fallback.locator('#resource-tree').getAttribute('role'),null);
      assert.ok(await fallback.getByText('Digital screens',{exact:true}).isVisible());
      assert.ok(await fallback.locator('#overview-panel').isVisible());
      assert.ok(await fallback.locator('#details-panel').isVisible());
      assert.equal(await fallback.locator('#password').getAttribute('type'),'password');
      await native.close();
      console.log('PASS',name,'selection, tags, tabs, RTL, tooltip, password, number, toast, no-JS fallback');
    }finally{await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
