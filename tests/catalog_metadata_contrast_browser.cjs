/* Developer-only: documentation badge contrast, not component certification. */
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined});
try{
 let cases=0,min=Infinity;
 for(const width of [320,1280]){
 const page=await browser.newPage({viewport:{width,height:800},reducedMotion:'reduce'});
 await page.goto(pathToFileURL(path.resolve(__dirname,'../docs/catalog.html')).href);
 for(const mode of ['published-alpha4','source-alpha5']){
 await page.locator('#catalog-release-filter').selectOption(mode);
 await page.waitForFunction(mode=>{
 const link=document.querySelector('#catalog-framework-stylesheet');
 return link.sheet&&link.sheet.href.includes(mode==='published-alpha4'?'site-releases/0.3.0-alpha.4/':'/dist/');
 },mode);
 const values=await page.locator('.catalog-card:not([hidden]) > .catalog-card-top > .syn-badge').evaluateAll(nodes=>{
 const rgb=s=>s.match(/[\d.]+/g).map(Number);
 const lum=a=>a.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((x,y,i)=>x+y*[.2126,.7152,.0722][i],0);
 return nodes.map(n=>{const s=getComputedStyle(n),fg=rgb(s.color),bg=rgb(s.backgroundColor);return {text:n.textContent,opaque:bg.length===3||bg[3]===1,ratio:(Math.max(lum(fg),lum(bg))+.05)/(Math.min(lum(fg),lum(bg))+.05),image:s.backgroundImage};});
 });
 assert.ok(values.length);
 for(const v of values){assert.ok(v.opaque&&v.image==='none'&&v.ratio>=7,JSON.stringify({mode,width,...v}));min=Math.min(min,v.ratio);cases++;}
 }
 await page.close();
 }
 console.log('PASS',cases,'badge states, opaque surface and minimum contrast',min.toFixed(3)+':1');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
