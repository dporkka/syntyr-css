'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,firefox}=require('playwright');
const root=path.resolve(__dirname,'..');
async function verify(engine,name){
 const executablePath=process.env['SYNTYR_TEST_'+name.toUpperCase()+'_EXECUTABLE'];
 const browser=await engine.launch({headless:true,...(executablePath?{executablePath}:{})});
 try{
 const p=await browser.newPage({viewport:{width:320,height:800}}),errors=[],external=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!=='http://localhost:8765'){external.push(u.origin);return r.abort();}
 const file=path.resolve(root,'.'+u.pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return r.fulfill({status:404,body:'missing'});
 return r.fulfill({path:file,contentType:file.endsWith('.mjs')?'text/javascript':file.endsWith('.css')?'text/css':'text/html'});});
 await p.goto('http://localhost:8765/examples/geo-basic-editor.html');
 await p.locator('#geo-css').waitFor();await p.locator('#land').fill('#112233');
 assert.match(await p.locator('#geo-css').inputValue(),/--syn-geo-land: #112233/);
 assert.equal(await p.locator('.geo-basic-land').evaluate(e=>getComputedStyle(e).fill),'rgb(17, 34, 51)');
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(name+' free basic editor passed');
 }finally{await browser.close();}
}
(async()=>{await verify(chromium,'chromium');await verify(firefox,'firefox');})().catch(e=>{console.error(e);process.exitCode=1;});
