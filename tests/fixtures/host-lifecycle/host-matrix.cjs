'use strict';
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../../..');
const fixture=__dirname;
const goOrigin=process.env.SYNTYR_GO_FIXTURE;
async function goFragment(renderer,version){
 const response=await fetch(goOrigin+'/fragment?renderer='+renderer+'&version='+version);
 assert.equal(response.status,200);
 return response.text();
}
const {chromium,firefox,webkit}=require(process.env.SYNTYR_PLAYWRIGHT_MODULE || 'playwright');
const ds=fs.readFileSync(process.env.DATASTAR_JS_PATH);
assert.equal(createHash('sha256').update(ds).digest('hex'),'7380e0344b7f937d80ad70ededa1c28578173157ee4748be1850991491d911fd');
const fragment=n=>`<div id="region" data-version="${n}"><label for="remote">City ${n}</label><select id="remote" name="city" required><option value="">Choose</option><option value="native">Native</option></select></div>`;
const page=(host,initial=fragment(1))=>`<!doctype html><html lang="en"><meta charset="utf-8"><link rel="stylesheet" href="/core.css"><link rel="stylesheet" href="/interactions.css"><body class="syn-root" data-host="${host}"><main>${host==='react'?'<div id="root"></div><script type="module" src="/react.mjs"></script>':`<div id="shell"><button id="replace" type="button" ${host!=='datastar'?'hx-get="/swap?renderer='+host+'" hx-target="#region" hx-swap="outerHTML"':'data-on:click="@get(\'/ds-swap\')"'}>Replace</button><form>${initial}</form></div><script ${host!=='datastar'?'src="/htmx.js"':'type="module" src="/datastar.js"'}></script><script type="module" src="/hosts.mjs"></script>`}</main></body></html>`;
const routes={'/controls.mjs':[path.join(root,'integrations/headless/controls.mjs'),'text/javascript'],'/core.css':[path.join(root,'dist/syntyr.core.css'),'text/css'],'/interactions.css':[path.join(root,'integrations/headless/interactions.css'),'text/css'],'/htmx.js':[path.join(root,'docs/vendor/htmx-2.0.11.min.js'),'text/javascript'],'/react.mjs':[process.env.SYNTYR_REACT_BUNDLE,'text/javascript'],'/hosts.mjs':[path.join(fixture,'hosts.mjs'),'text/javascript']};
const server=http.createServer(async(q,r)=>{
 try{
 const url=new URL(q.url,'http://localhost');
 if(routes[url.pathname]){const [f,t]=routes[url.pathname];r.writeHead(200,{'Content-Type':t});return r.end(fs.readFileSync(f));}
 if(url.pathname==='/datastar.js'){r.writeHead(200,{'Content-Type':'text/javascript'});return r.end(ds);}
 if(url.pathname==='/swap'){r.writeHead(200,{'Content-Type':'text/html'});return r.end(['gohtml','templ'].includes(url.searchParams.get('renderer'))?await goFragment(url.searchParams.get('renderer'),2):fragment(2));}
 if(url.pathname==='/ds-swap'){r.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache'});return r.end('event: datastar-patch-elements\ndata: mode outer\ndata: elements '+fragment(2)+'\n\n');}
 const host=url.pathname.slice(1);if(['react','htmx','datastar','gohtml','templ'].includes(host)){r.writeHead(200,{'Content-Type':'text/html'});return r.end(page(host,['gohtml','templ'].includes(host)?await goFragment(host,1):fragment(1)));}
 r.writeHead(404);r.end();
 }catch(error){r.writeHead(500);r.end('Fixture failure');console.error(error);}
});
(async()=>{await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;
for(const [name,engine] of [['chromium',chromium],['firefox',firefox],['webkit',webkit]].filter(([n])=>!process.env.ENGINE||n===process.env.ENGINE)){
 const b=await engine.launch({headless:true});try{
 for(const host of ['react','htmx','datastar',...(goOrigin?['gohtml','templ']:[])]){
 const p=await b.newPage({viewport:{width:320,height:844},forcedColors:'active'});p.setDefaultTimeout(5000);const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
 await p.goto(base+'/'+host);let combo=p.getByRole('combobox',{name:'City 1'});await combo.fill('old');await p.waitForFunction(()=>window.calls.length===1);
 await p.getByRole('button',{name:'Replace'}).click();await p.getByRole('combobox',{name:'City 2'}).waitFor();assert.equal(await p.evaluate(()=>window.calls[0].signal.aborted),true);
 await p.evaluate(()=>window.calls[0].resolve([{value:'stale',label:'Stale'}]));assert.equal(await p.getByRole('option',{name:'Stale'}).count(),0);
 combo=p.getByRole('combobox',{name:'City 2'});await combo.fill('new');await p.waitForFunction(()=>window.calls.length===2);await p.evaluate(()=>window.calls[1].resolve([{value:'fresh',label:'Fresh'}]));await p.getByRole('option',{name:'Fresh',exact:true}).waitFor();await combo.press('ArrowDown');await combo.press('Enter');
 assert.equal(await p.locator('select[name=city]').inputValue(),'fresh');assert.equal(await p.evaluate(()=>new FormData(document.querySelector('form')).get('city')),'fresh');
 assert.equal(await p.getByRole('combobox').count(),1);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
 console.log('PASS',name,host,'actual host replacement, abort, stale rejection, remount, keyboard selection, FormData, forced-colors context');await p.close();
 }
 }finally{await b.close();}
}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
