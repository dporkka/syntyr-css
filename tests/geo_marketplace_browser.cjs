// Maintainer-only, offline browser contract; external Playwright.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, firefox } = require('playwright');
const root = path.resolve(__dirname, '..');
const css = ['core', 'geo'].map(n => fs.readFileSync(path.join(root, 'dist', 'syntyr.' + n + '.css'), 'utf8')).join('\n');
async function verify(engine, name) {
  const executablePath = process.env["SYNTYR_TEST_" + name.toUpperCase() + "_EXECUTABLE"];
  const browser = await engine.launch({headless: true, ...(executablePath ? {executablePath} : {})});
  try {
    const page = await browser.newPage({viewport: {width: 320,height: 800}});
    await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><style>'+css+'</style><main class="syn-root syn-geo-shell syn-geo-palette-light"><div class="syn-geo-viewport"><div class="syn-geo-marker-layer"><button id="dot" class="syn-geo-marker" data-syn-selected="true" style="--syn-geo-x:40%;--syn-geo-y:40%" aria-label="Site A"></button><button id="pill" class="syn-geo-marker" data-syn-selected="true" style="--syn-geo-x:60%;--syn-geo-y:40%" aria-label="Available site B, $125"><span class="syn-geo-marker-pill">$125</span></button></div><div class="syn-geo-overlay"><div class="syn-geo-controls"><div class="syn-geo-control-group syn-geo-control-group--row"><button class="syn-geo-control" aria-pressed="true">Street</button><button class="syn-geo-control" disabled>Satellite</button></div></div></div></div></main>');
    const state = await page.evaluate(() => {
      const dot = document.querySelector('#dot'), pill = document.querySelector('#pill'), label = pill.firstElementChild;
      return {dotGlyph: getComputedStyle(dot, '::before').display, pillGlyph: getComputedStyle(pill, '::before').display,
        pillWidth:pill.getBoundingClientRect().width,pillHeight:pill.getBoundingClientRect().height,
        pillRing:getComputedStyle(label).boxShadow, pillZ:Number(getComputedStyle(pill).zIndex),dotZ:Number(getComputedStyle(dot).zIndex),
        controls:getComputedStyle(document.querySelector('.syn-geo-control-group')).flexDirection,
        land:getComputedStyle(document.querySelector('main')).getPropertyValue('--syn-geo-land').trim(),
        overflow:document.documentElement.scrollWidth > document.documentElement.clientWidth};
    });
    assert.equal(state.dotGlyph,'block');
    assert.equal(state.pillGlyph,'none','pill must replace the default glyph');
    assert(state.pillHeight>=44 && state.pillWidth>=44);
    assert.notEqual(state.pillRing,'none');
    assert(state.pillZ > state.dotZ,'static pill above selected dot');
    assert.equal(state.controls,'row');
    assert.equal(state.land,'#f1f2ed');
    assert.equal(state.overflow,false);
    const palettes = await page.evaluate(() => ['light','midnight','monochrome','contrast'].map(n => {
      const shell = document.querySelector('main');
      shell.className = 'syn-root syn-geo-shell syn-geo-palette-'+n;
      return getComputedStyle(shell).getPropertyValue('--syn-geo-land').trim();
    }));
    assert.equal(new Set(palettes).size,4);
    await page.locator('#pill').focus();
    assert.equal(await page.locator('#pill').evaluate(e=>getComputedStyle(e).outlineStyle),'solid');
    await page.emulateMedia({forcedColors:'active'});
    assert.equal(await page.locator('.syn-geo-marker-pill').evaluate(e=>getComputedStyle(e).outlineStyle),'solid');
    console.log(name+' marketplace contract passed');
  } finally { await browser.close(); }
}
(async()=>{await verify(chromium,'chromium');await verify(firefox,'firefox');})().catch(e=>{console.error(e);process.exitCode=1;});
