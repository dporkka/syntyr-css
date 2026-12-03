import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const engine=await readFile(process.env.ECHARTS_BUNDLE);
const adapter=await readFile(new URL('../integrations/viz/echarts.mjs',import.meta.url));
const server=createServer((req,res)=>{
  if(req.url==='/engine.js'||req.url==='/adapter.mjs'){res.setHeader('Content-Type','text/javascript');res.end(req.url==='/engine.js'?engine:adapter)}
  else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><html><body><div id="chart" style="width:720px;height:440px"></div><script src="/engine.js"></script></body></html>')}
  else {res.statusCode=404;res.end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
try{
  const page=await browser.newPage();
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  const result=await page.evaluate(async()=>{
    const {buildEChartsOption}=await import('/adapter.mjs');
    const data=[{name:'First',value:80},{name:'Second',value:50}];
    const specs=[
      {type:'grouped-bar',title:'Revenue',categories:['Jan','Feb'],series:[{name:'Prior',values:[2,3]},{name:'Current',values:[4,5]}]},
      {type:'funnel',title:'Pipeline',data},
      {type:'sankey',title:'Flow',nodes:['A','B','C'],links:[{source:'A',target:'B',value:3},{source:'B',target:'C',value:2}]},
      {type:'treemap',title:'Mix',data}
    ];
    const results=[];
    for(const theme of ['light','dark'])for(const spec of specs){
      const target=document.querySelector('#chart');
      const chart=echarts.init(target,null,{renderer:'svg'});
      try{
        chart.setOption(buildEChartsOption(spec,theme));
        const svg=target.querySelector('svg');
        results.push({theme,type:spec.type,svg:!!svg,paths:svg?.querySelectorAll('path,rect,text').length||0,series:chart.getOption().series[0].type});
      }finally{chart.dispose()}
    }
    return results;
  });
  assert.equal(result.length,8);for(const x of result){assert.ok(x.svg&&x.paths>4,x.type);console.log(x.theme,x.type,x.series,x.paths)}
  assert.deepEqual(errors,[]);assert.ok(requests.every(x=>x.startsWith('http://127.0.0.1:')));
  console.log('PASS 8 actual ECharts SVG renders; no external requests or page errors');
}finally{await browser.close();server.close()}
