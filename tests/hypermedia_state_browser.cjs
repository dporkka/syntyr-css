/* Optional Playwright test; no production dependency. */
'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { chromium, firefox } = require(process.env.SYNTYR_PLAYWRIGHT_MODULE || 'playwright');
const root = resolve(__dirname, '..');
const css = name => readFileSync(resolve(root, name), 'utf8');

test('portable request states respect native semantics and HTMX boundaries', async () => {
  const engine = process.env.SYNTYR_BROWSER || 'chromium';
  assert.ok(['chromium', 'firefox'].includes(engine));
  const options = { headless: true };
  if (engine === 'chromium') {
    options.chromiumSandbox = true;
    if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE) options.executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
  } else if (process.env.PLAYWRIGHT_FIREFOX_EXECUTABLE) options.executablePath = process.env.PLAYWRIGHT_FIREFOX_EXECUTABLE;
  const browser = await (engine === 'chromium' ? chromium : firefox).launch(options);
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    await page.setContent(`<style>${css('dist/syntyr.core.css')}${css('dist/syntyr.server.css')}${css('dist/syntyr.semantic.css')}${css('integrations/htmx/syntyr.htmx.css')}</style>
      <form class="syn-root" id="busy" aria-busy="true">
        <button class="syn-button" id="default">Submit</button>
        <input class="syn-button" id="submit" type="submit">
        <input class="syn-button" id="image-submit" type="image" alt="Submit">
        <button class="syn-button" id="empty-type" type="">Submit</button>
        <button class="syn-button" id="invalid-type" type="invalid">Submit</button>
        <button class="syn-button" id="upper-submit" type="SUBMIT">Submit</button>
        <button class="syn-button" id="command" commandfor="native-dialog" command="show-modal">Open</button>
        <button class="syn-button" id="commandfor" commandfor="native-dialog">Open</button>
        <dialog id="native-dialog"></dialog>
        <button class="syn-button" id="reset" type="reset">Reset</button>
        <button class="syn-button" id="ordinary" type="button">Options</button>
        <button class="syn-button" id="disabled" disabled>Disabled</button>
        <button class="syn-button" id="aria-disabled" aria-disabled="true">Disabled</button>
        <button class="syn-button" id="external" form="other">External</button>
        <span class="syn-htmx-indicator" id="indicator">Loading</span>
        <span class="syn-htmx-indicator" id="hidden" hidden>Hidden</span>
        <div class="syn-htmx-indicator" id="until-found" hidden="until-found">Findable</div>
        <select id="custom-select" aria-label="Selection"><option>Example</option></select>
      </form>
      <form id="other"></form>
      <div class="syn-root"><form data-syn-state="loading" id="nested"><button class="syn-button" id="nested-submit" type="submit">Save</button></form></div>
      <div class="syn-root syn-semantic">
        <form aria-busy="true" id="semantic-form">
          <button class="syn-button" data-syn-semantic type="submit" id="semantic-submit">Save</button>
          <button class="syn-button" data-syn-semantic type="submit" id="semantic-disabled" disabled>Disabled</button>
          <button class="syn-button" data-syn-semantic type="button" id="semantic-ordinary">Options</button>
        </form>
      </div>
      <form aria-busy="true"><button class="syn-button" id="outside">Outside</button></form>
      <div class="htmx-request"><section class="syn-root"><span class="syn-htmx-indicator" id="host-indicator">Host indicator</span></section></div>`);
    // Construct the child directly so engines lacking customizable select
    // parsing still exercise the selector against identical DOM structure.
    await page.locator('#custom-select').evaluate(el => {
      const child = document.createElement('button');
      child.className = 'syn-button';
      child.id = 'select-submit';
      child.type = 'submit';
      child.textContent = 'Select trigger';
      el.prepend(child);
    });
    const cursor = id => page.locator('#' + id).evaluate(el => getComputedStyle(el).cursor);
    const display = id => page.locator('#' + id).evaluate(el => getComputedStyle(el).display);
    for (const id of ['default', 'submit', 'nested-submit', 'image-submit', 'empty-type', 'invalid-type', 'upper-submit']) assert.equal(await cursor(id), 'progress', id);
    for (const id of ['reset', 'ordinary', 'external', 'command', 'commandfor', 'select-submit']) assert.equal(await cursor(id), 'pointer', id);
    for (const id of ['disabled', 'aria-disabled']) assert.equal(await cursor(id), 'not-allowed', id);
    assert.equal(await cursor('semantic-submit'), 'progress');
    assert.notEqual(await cursor('semantic-disabled'), 'progress');
    assert.equal(await cursor('semantic-ordinary'), 'pointer');
    await page.locator('#semantic-form').evaluate(el => el.setAttribute('aria-busy','false'));
    assert.equal(await cursor('semantic-submit'), 'pointer');
    assert.notEqual(await cursor('outside'), 'progress');
    assert.equal(await display('indicator'), 'none');
    assert.equal(await display('host-indicator'), 'none');
    await page.locator('#busy').evaluate(el => { el.setAttribute('aria-busy','false'); el.classList.add('htmx-request'); });
    assert.equal(await cursor('default'), 'pointer');
    assert.equal(await display('indicator'), 'inline-flex');
    assert.equal(await display('hidden'), 'none');
    assert.equal(await display('until-found'), 'inline-flex');
    assert.equal(await page.locator('#until-found').getAttribute('hidden'), 'until-found');
    await page.locator('#busy').evaluate(el => el.classList.remove('htmx-request'));
    assert.equal(await display('indicator'), 'none');
    await page.locator('#nested').evaluate(el => { el.outerHTML = '<form id="nested"><button id="nested-submit" class="syn-button">Save</button></form>'; });
    assert.equal(await cursor('nested-submit'), 'pointer');
  } finally {
    await browser.close();
  }
});
