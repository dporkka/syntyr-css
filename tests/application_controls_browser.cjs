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
      // Host-supplied async options: abort, stale-response rejection, validation and fallback.
      await page.evaluate(async()=>{
        const {enhanceCombobox}=await import('/integrations/headless/controls.mjs');
        const form=document.createElement('form');form.id='async-form';
        form.innerHTML='<label for="async-choice">Remote city</label><select id="async-choice" name="city" required><option value="">Choose</option><option value="rome">Rome</option></select><button type="submit">Save remote</button><button type="reset">Reset remote</button>';
        document.querySelector('main').append(form);
        form.addEventListener('submit',e=>{e.preventDefault();form.dataset.submitted=JSON.stringify([...new FormData(form)]);});
        window.searchCalls=[];
        window.asyncChoice=enhanceCombobox(form.querySelector('select'),{search:(query,{signal})=>new Promise((resolve,reject)=>window.searchCalls.push({query,signal,resolve,reject})),minChars:1,debounceMs:0});
      });
      const remote=page.getByRole('combobox',{name:'Remote city'});
      await remote.fill('a');
      await page.waitForFunction(()=>window.searchCalls.length===1,{},{timeout:1500});
      await remote.fill('ab');
      await page.waitForFunction(()=>window.searchCalls.length===2);
      assert.ok(await page.evaluate(()=>window.searchCalls[0].signal.aborted));
      await page.evaluate(()=>window.searchCalls[1].resolve([{value:'ab',label:'Abu Dhabi'}]));
      await page.getByRole('option',{name:'Abu Dhabi'}).waitFor();
      await page.evaluate(()=>window.searchCalls[0].resolve([{value:'old',label:'Old result'}]));
      assert.equal(await page.getByRole('option',{name:'Old result'}).count(),0);
      await remote.press('ArrowDown');await remote.press('Enter');
      assert.equal(await page.locator('#async-choice').inputValue(),'ab');
      await page.getByRole('button',{name:'Save remote'}).click();
      assert.equal(await page.locator('#async-form').getAttribute('data-submitted'),'[["city","ab"]]');
      await page.evaluate(()=>delete document.querySelector('#async-form').dataset.submitted);
      await remote.fill('missing');
      await page.waitForFunction(()=>window.searchCalls.length===3);
      await page.getByRole('button',{name:'Save remote'}).click();
      assert.equal(await page.locator('#async-form').getAttribute('data-submitted'),null);
      await remote.press('Escape');
      assert.ok(await page.evaluate(()=>window.searchCalls[2].signal.aborted));
      assert.equal(await remote.inputValue(),'Abu Dhabi');
      await remote.fill('bad');
      await page.waitForFunction(()=>window.searchCalls.length===4);
      await page.evaluate(()=>window.searchCalls[3].reject(new Error('sensitive transport detail')));
      await page.getByText('Search unavailable. Try again.',{exact:true}).waitFor();
      assert.equal(await page.getByText('sensitive transport detail').count(),0);
      await remote.fill('duplicate');
      await page.waitForFunction(()=>window.searchCalls.length===5);
      await page.evaluate(()=>window.searchCalls[4].resolve([{value:'dup',label:'One'},{value:'dup',label:'Two'}]));
      await page.getByText('Search unavailable. Try again.',{exact:true}).waitFor();
      await remote.fill('reset');
      await page.waitForFunction(()=>window.searchCalls.length===6);
      await page.getByRole('button',{name:'Reset remote'}).click();
      await page.waitForFunction(()=>document.querySelector('#async-form input[role=combobox]').value==='Choose');
      assert.ok(await page.evaluate(()=>window.searchCalls[5].signal.aborted));
      assert.equal(await page.locator('#async-choice option[value=ab]').count(),0);
      await page.evaluate(()=>window.searchCalls[5].resolve([{value:'reset',label:'Stale reset'}]));
      assert.equal(await page.getByRole('option',{name:'Stale reset'}).count(),0);
      await remote.fill('ab');
      await page.waitForFunction(()=>window.searchCalls.length===7);
      await page.evaluate(()=>window.searchCalls[6].resolve([{value:'ab',label:'Abu Dhabi'}]));
      await page.getByRole('option',{name:'Abu Dhabi'}).waitFor();
      await remote.press('ArrowDown');await remote.press('Enter');
      await remote.fill('late');
      await page.waitForFunction(()=>window.searchCalls.length===8);
      await page.evaluate(()=>window.asyncChoice.destroy());
      await page.evaluate(()=>window.searchCalls[7].resolve([{value:'late',label:'Late result'}]));
      assert.ok(await page.locator('#async-choice').isVisible());
      assert.equal(await page.locator('#async-choice').inputValue(),'ab');
      assert.ok(await page.evaluate(()=>window.searchCalls[7].signal.aborted));
      await page.evaluate(()=>document.querySelector('#async-form').remove());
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
      await page.clock.install();
      await page.evaluate(async()=>{
        const {createToastRegion}=await import('/integrations/headless/controls.mjs');
        const group=document.createElement('div');group.id='timing-toasts';
        document.querySelector('main').append(group);
        document.querySelector('#notify').focus();
        window.timingRegion=createToastRegion(group);
        window.timingRegion.notify('Timed',{duration:5000});
        window.timingRegion.notify('Persistent error',{tone:'error',duration:5000});
      });
      const timed=page.getByRole('button',{name:'Dismiss Timed'});
      await timed.focus();
      await page.clock.runFor(6000);
      assert.ok(await timed.isVisible());
      await page.getByRole('button',{name:'Notify'}).focus();
      await page.clock.runFor(5001);
      assert.equal(await timed.count(),0);
      const errorToast=page.getByRole('button',{name:'Dismiss Persistent error'});
      assert.ok(await errorToast.isVisible());
      await errorToast.focus();await errorToast.press('Enter');
      assert.ok(await page.getByRole('button',{name:'Notify'}).evaluate(el=>el===document.activeElement));
      await page.evaluate(()=>{window.timingRegion.notify('Repeat');window.timingRegion.notify('Repeat');});
      assert.equal(await page.locator('#timing-toasts [role=status]').textContent(),'Repeat (4)');
      await page.evaluate(()=>{window.timingRegion.destroy();document.querySelector('#timing-toasts').remove();});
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
      assert.ok(await fallback.locator('#overview-panel').isVisible());
      assert.ok(await fallback.locator('#details-panel').isVisible());
      assert.equal(await fallback.locator('#password').getAttribute('type'),'password');
      await native.close();
      console.log('PASS',name,'async abort/race/error, required selection, free tags, tabs, RTL, tooltip, password, number, toast clock/focus, no-JS fallback');
    }finally{await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
