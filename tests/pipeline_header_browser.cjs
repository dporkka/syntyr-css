const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require(process.env.SYNTYR_PLAYWRIGHT_MODULE || 'playwright');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const core=fs.readFileSync(path.join(root,'dist/syntyr.core.css'),'utf8'),recipes=fs.readFileSync(path.join(root,'dist/syntyr.recipes.css'),'utf8');
const themes=['studio','grid','noir','minimal'];
const densities=['compact','comfortable','spacious'];
const variants=['accent','success','warning','danger'];
function markup(theme,density){return '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+core+'</style><style>'+recipes+'</style></head><body class="syn-root" data-syn-theme="'+theme+'" style="margin:0"><main><div class="syn-pipeline" data-syn-density="'+density+'" tabindex="0" aria-label="Synthetic stages">'+variants.map((v,i)=>'<section class="syn-pipeline-lane" aria-labelledby="stage-'+i+'"><header class="syn-pipeline-lane-header syn-pipeline-lane-header--'+v+'"><h2 id="stage-'+i+'" class="syn-heading">Long stage '+v+' '+('example ').repeat(3)+'</h2><span>2 records</span></header><ul class="syn-pipeline-list"><li class="syn-pipeline-card"><a href="#stage-'+i+'">Synthetic deal</a></li></ul></section>').join('')+'</div></main></body></html>';}
(async()=>{const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,headless:true,chromiumSandbox:true});
try{
 const page=await browser.newPage({offline:true,viewport:{width:320,height:844}});
 const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});await page.route(/^https?:\/\//,r=>r.abort());
 for(const theme of themes){const pad=[];
 for(const density of densities){
  await page.setContent(markup(theme,density));
  const a=await page.locator('.syn-pipeline-lane-header').evaluateAll(nodes=>nodes.map(n=>{const st=getComputedStyle(n),h=n.querySelector('h2'),hs=getComputedStyle(h);const lum=s=>{const v=s.match(/\d+(?:\.\d+)?/g).slice(0,3).map(Number).map(x=>{let a=x/255;return a<=.04045?a/12.92:((a+.055)/1.055)**2.4});return v[0]*.2126+v[1]*.7152+v[2]*.0722};const contrast=(x,y)=>(Math.max(lum(x),lum(y))+.05)/(Math.min(lum(x),lum(y))+.05);return {border:st.borderTopWidth,edge:st.borderTopColor,padding:parseFloat(st.paddingTop),font:hs.fontSize,overflow:n.scrollWidth>n.clientWidth+1,ratio:contrast(st.backgroundColor,hs.color)}}));
  assert.ok(a.every(x=>x.border==='3px'),'semantic header top border is missing');assert.equal(new Set(a.map(x=>x.edge)).size,4,'semantic edges must be distinct');assert.ok(a.every(x=>!x.overflow&&x.ratio>=4.5),JSON.stringify(a));pad.push({padding:a[0].padding,font:a[0].font});const reflow=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);assert.ok(reflow,'page overflow');console.log('PASS',theme,density,'min contrast',Math.min(...a.map(x=>x.ratio)).toFixed(2));
 }
 assert.ok(pad[0].padding<pad[1].padding&&pad[1].padding<pad[2].padding,JSON.stringify(pad));assert.equal(new Set(pad.map(x=>x.font)).size,1,'density must not alter font size');
 }
 await page.setViewportSize({width:1440,height:900});await page.setContent(markup('studio','comfortable'));await page.emulateMedia({forcedColors:'active'});assert.equal(await page.evaluate(()=>matchMedia('(forced-colors: active)').matches),true);assert.equal(await page.locator('.syn-pipeline-lane-header').first().evaluate(n=>getComputedStyle(n).borderTopWidth),'3px');assert.equal(errors.length,0);assert.equal(requests.length,0);console.log('PASS desktop forced colors, native links, no external HTTP or page errors');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
