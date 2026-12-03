'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium,firefox}=require('playwright');
const css=['core','geo'].map(n=>fs.readFileSync(path.join(__dirname,'../dist/syntyr.'+n+'.css'),'utf8')).join('\n');
async function verify(engine,name){
 const executablePath=process.env['SYNTYR_TEST_'+name.toUpperCase()+'_EXECUTABLE'];
 const browser=await engine.launch({headless:true,...(executablePath?{executablePath}:{})});
 try{
 const p=await browser.newPage({viewport:{width:1000,height:800}});
 await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style><main class="syn-root syn-geo-shell"><div class="syn-geo-inspection"><div class="syn-geo-viewport"><div class="syn-geo-map"></div></div><aside class="syn-geo-inspector" aria-label="Selected location"><article class="syn-geo-callout syn-geo-rich-card"><svg class="syn-geo-card-media" viewBox="0 0 100 50" aria-label="Synthetic preview"><rect width="100" height="50"/></svg><h2>Site A</h2><p>Available · $125</p><div class="syn-geo-card-actions"><a href="#detail">Details</a><button type="button">Save</button></div></article></aside></div><p id="detail">Details</p></main>');
 const measure=()=>p.evaluate(()=>{const a=document.querySelector('.syn-geo-viewport').getBoundingClientRect(),b=document.querySelector('.syn-geo-inspector').getBoundingClientRect();return {side:b.left>=a.right-1,stack:b.top>=a.bottom-1,overflow:document.documentElement.scrollWidth>innerWidth,media:getComputedStyle(document.querySelector('.syn-geo-card-media')).aspectRatio,action:document.querySelector('.syn-geo-card-actions button').getBoundingClientRect().height}});
 let m=await measure();assert(m.side,'wide inspector must be adjacent');assert(m.action>=44);assert.equal(m.media,'16 / 9');
 await p.setViewportSize({width:320,height:800});m=await measure();assert(m.stack,'narrow inspector follows map without covering attribution');assert(!m.overflow);
 await p.getByRole('button',{name:'Save'}).focus();assert.equal(await p.getByRole('button',{name:'Save'}).evaluate(e=>getComputedStyle(e).outlineStyle),'solid');
 await p.emulateMedia({forcedColors:'active'});assert.equal(await p.locator('.syn-geo-inspector').evaluate(e=>getComputedStyle(e).borderStyle),'solid');
 console.log(name+' inspector passed');
 }finally{await browser.close();}
}
(async()=>{await verify(chromium,'chromium');await verify(firefox,'firefox');})().catch(e=>{console.error(e);process.exitCode=1;});
