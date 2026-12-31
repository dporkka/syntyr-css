/* Maintainer-only regression. Use a locally installed Playwright and axe-core. */
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const engines = require(process.env.SYNTYR_PLAYWRIGHT_MODULE || 'playwright');
const axePath = process.env.SYNTYR_AXE_JS || require.resolve('axe-core/axe.min.js');
const fixture = pathToFileURL(path.resolve(__dirname, '../examples/native-elements.html')).href;
(async () => {
  for (const name of (process.env.SYNTYR_BROWSER ? [process.env.SYNTYR_BROWSER] : ['chromium', 'firefox', 'webkit'])) {
    const browser = await engines[name].launch({headless:true});
    try {
      for (const direction of ['ltr', 'rtl']) {
        const context = await browser.newContext({viewport:{width:390,height:844}, hasTouch:true, javaScriptEnabled:false});
        try {
          const page = await context.newPage();
          await page.goto(fixture);
          await page.evaluate(dir => { document.documentElement.dir = dir; }, direction);
          const sw = page.getByRole('switch',{name:'Email notifications'});
          assert.ok(await sw.isChecked());
          await page.getByText('Email notifications',{exact:true}).tap();
          assert.equal(await sw.isChecked(),false);
          await sw.focus();
          await page.keyboard.press('Space');
          assert.ok(await sw.isChecked());
          const choices = page.locator('input[name="common-view"]');
          await choices.nth(0).focus();
          await page.keyboard.press('ArrowRight');
          assert.ok(await choices.nth(1).isChecked());
          const code = page.locator('#common-code');
          await code.fill('012345');
          assert.equal(await code.inputValue(),'012345');
          assert.ok(await code.evaluate(el=>el.checkValidity()));
          await code.fill('01234');
          assert.equal(await code.evaluate(el=>el.checkValidity()),false);
          await page.locator('#common-tags').selectOption(['design','support']);
          const formData = await page.evaluate(()=>{
            const form = document.createElement('form');
            for(const id of ['common-notifications','common-tags']) {
              form.append(document.getElementById(id));
            }
            return [...new FormData(form).entries()];
          });
          assert.deepEqual(formData,[['notifications','on'],['categories','design'],['categories','support']]);
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
          console.log('PASS',name,direction,'touch, keyboard, native state, form data, reflow; no application JS');
        } finally {await context.close();}
      }
      const page = await browser.newPage({viewport:{width:390,height:844}});
      await page.goto(fixture);
      await page.addScriptTag({path:axePath});
      const result = await page.evaluate(async()=>await axe.run('section[aria-labelledby="common-controls-title"]',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));
      assert.equal(result.violations.length,0,JSON.stringify(result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))));
      console.log('PASS',name,'axe WCAG 2.x A/AA:',result.violations.length,'violations,',result.incomplete.length,'incomplete rules');
      await page.close();
    } finally {await browser.close();}
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
