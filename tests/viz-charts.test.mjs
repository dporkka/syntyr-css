import test from 'node:test';
import assert from 'node:assert/strict';
import { renderChart, mermaidConfig, renderMermaid, diagramExamples } from '../integrations/viz/charts.mjs';

const data = [{label:'Jan',value:12},{label:'Feb',value:30},{label:'Mar',value:18}];
test('all chart types render named responsive SVG with inspectable values', () => {
  for (const type of ['bar','line','area','donut','scatter','horizontal-bar']) {
    const svg = renderChart({type,title:'Revenue',data});
    assert.match(svg, /<svg[^>]+viewBox="0 0 640 320"[^>]+role="img"/);
    assert.match(svg, /<title>Revenue<\/title>/);
    assert.match(svg, /Jan: 12/);
    assert.doesNotMatch(svg, /NaN|Infinity/);
  }
});
test('chart input is escaped and nonfinite, oversized and invalid values fail closed', () => {
  assert.match(renderChart({type:'bar',title:'<script>',data:[{label:'<x>',value:1}]}), /&lt;script&gt;/);
  for (const value of [NaN, Infinity, -1, '1']) assert.throws(()=>renderChart({type:'donut',title:'x',data:[{label:'x',value}]}));
  assert.throws(()=>renderChart({type:'bar',title:'x',data:Array(101).fill(data[0])}));
  assert.throws(()=>renderChart({type:'other',title:'x',data}));
});
test('zero, equal and negative Cartesian data produce finite geometry', () => {
  for(const type of ['bar','line','area','scatter','horizontal-bar']) {
    assert.doesNotMatch(renderChart({type,title:'x',data:[{label:'x',value:-8},{label:'y',value:0}]}), /NaN|Infinity/);
    assert.doesNotMatch(renderChart({type,title:'x',data:[{label:'x',value:0}]}), /NaN|Infinity/);
  }
  assert.throws(()=>renderChart({type:'donut',title:'x',data:[{label:'x',value:0}]}));
});
test('Mermaid config protects security and uses explicit scoped colors', () => {
  const cfg=mermaidConfig({surface:'#ffffff',text:'#111111',accent:'#3355aa'});
  assert.equal(cfg.securityLevel,'strict');
  assert.equal(cfg.startOnLoad,false);
  assert.equal(cfg.themeVariables.primaryTextColor,'#111111');
  assert.ok(cfg.secure.includes('securityLevel'));
  assert.throws(()=>mermaidConfig({surface:'url(evil)'}));
});
test('Mermaid trusted-source adapter rejects configuration overrides and queues global renderer', async () => {
  const calls=[];
  const engine={initialize(c){calls.push(c.themeVariables.primaryTextColor)}, async render(id,src){calls.push(src);return {svg:'<svg/>',bindFunctions(){throw Error('must not bind')}}}};
  await assert.rejects(renderMermaid(engine,'bad','%%{init: {}}%%\nflowchart TD\nA-->B'));
  await assert.rejects(renderMermaid(engine,'bad','---\nconfig: {}\n---\nflowchart TD\nA-->B'));
  const first=renderMermaid(engine,'first',diagramExamples.flowchart,{text:'#111111'});
  const second=renderMermaid(engine,'second',diagramExamples.sequence,{text:'#222222'});
  assert.deepEqual(await Promise.all([first,second]),['<svg/>','<svg/>']);
  assert.deepEqual(calls,['#111111',diagramExamples.flowchart,'#222222',diagramExamples.sequence]);
  assert.ok(Object.keys(diagramExamples).length>=8);
});
test('scatter supports real numeric x coordinates and rejects mixed axes', () => {
  const data=[{label:'a',value:1,x:5},{label:'b',value:4,x:20},{label:'c',value:3,x:10}];
  const svg=renderChart({type:'scatter',title:'Correlation',data});
  assert.match(svg, /a: 1 \(x: 5\)/);
  assert.match(svg, /<circle cx="64"/);
  assert.match(svg, /<circle cx="616"/);
  assert.throws(()=>renderChart({type:'scatter',title:'Correlation',data:[data[0],{label:'b',value:4}]}));
});
test('XML 1.0 invalid codepoints fail closed while valid unicode survives', () => {
  for(const invalid of ['\u0000','\u000B','\uD800','\uFFFE','\uFFFF']) {
    assert.throws(()=>renderChart({type:'bar',title:'A'+invalid,data}));
    assert.throws(()=>renderChart({type:'bar',title:'A',data:[{label:'A'+invalid,value:1}]}));
  }
  assert.match(renderChart({type:'bar',title:'A & B 😀',data}),/A &amp; B 😀/);
});
test('Mermaid second initialization waits until first render really completes',async()=>{
  let release,entered;const pending=new Promise(r=>release=r),start=new Promise(r=>entered=r);
  const seen=[];
  const engine={initialize(c){seen.push(c.themeVariables.primaryTextColor)},async render(id){if(id==='first'){entered();await pending}return {svg:'<svg/>'}}};
  const a=renderMermaid(engine,'first',diagramExamples.flowchart,{text:'#111111'});
  await start;
  const b=renderMermaid(engine,'second',diagramExamples.sequence,{text:'#222222'});
  try {await new Promise(r=>setImmediate(r));assert.deepEqual(seen,['#111111']);} finally {release()}
  await Promise.all([a,b]);assert.deepEqual(seen,['#111111','#222222']);
});

test('chart display labels cannot split valid astral Unicode at truncation boundaries', () => {
  for (const [type, limit] of [['bar',10],['horizontal-bar',8],['donut',14]]) {
    const label = 'A'.repeat(limit-1)+'😀suffix';
    const svg = renderChart({type,title:'Unicode boundary',data:[{label,value:1}]});
    assert.doesNotMatch(svg, /[\uD800-\uDFFF]/u, type);
    assert.match(svg, new RegExp('A'.repeat(limit-1)+'😀'));
  }
});

test('native Gantt uses UTC calendar intervals, progress and milestone shapes', () => {
  const data = [
    {label:'Design',start:'2026-12-30',end:'2027-01-03',progress:50},
    {label:'Launch <now>',start:'2027-01-08',end:'2027-01-08'}
  ];
  const svg = renderChart({type:'gantt',title:'Release',data});
  assert.match(svg, /Design: 2026-12-30 to 2027-01-03 \(50% complete\)/);
  assert.match(svg, /Launch &lt;now&gt;: 2027-01-08 \(milestone\)/);
  assert.match(svg, /<polygon /);
  assert.match(svg, /width="192"/); // four days in a nine-day domain, 432px wide
  assert.match(svg, /width="96"/); // 50% completion of the four-day task
  assert.doesNotMatch(svg, /NaN|Infinity|<now>/);
  for (const task of [
    {label:'X',start:'2027-02-29',end:'2027-03-01'},
    {label:'X',start:'2027-01-02',end:'2027-01-01'},
    {label:'X',start:'2027-01-01T00:00Z',end:'2027-01-02'},
    {label:'X',start:'2027-01-01',end:'2027-01-02',progress:101},
    {label:'X',start:'2027-01-01',end:'2027-01-02',progress:'50'},
    {label:'X',start:'2027-01-01',end:'2027-01-01',progress:50}
  ]) assert.throws(()=>renderChart({type:'gantt',title:'Release',data:[task]}));
  assert.doesNotMatch(renderChart({type:'gantt',title:'Milestone',data:[data[1]]}), /NaN|Infinity/);
});
test('pie handles a complete circle and zero slices and rejects negative totals', () => {
  const svg = renderChart({type:'pie',title:'Share',data:[{label:'All',value:1},{label:'None',value:0}]});
  assert.match(svg, /<circle /);
  assert.match(svg, /None: 0/);
  assert.match(renderChart({type:'pie',title:'Share',data}), /<path /);
  assert.throws(()=>renderChart({type:'pie',title:'x',data:[{label:'x',value:-1}]}));
});
test('waterfall includes cumulative values, negative deltas and connectors', () => {
  const svg = renderChart({type:'waterfall',title:'Change',data:[{label:'Open',value:10},{label:'Loss',value:-15},{label:'Gain',value:2}]});
  assert.match(svg, /Loss: -15 \(total: -5\)/);
  assert.match(svg, /Gain: 2 \(total: -3\)/);
  assert.match(svg, /stroke-dasharray="4 3"/);
  assert.doesNotMatch(svg, /NaN|Infinity/);
});
test('histogram counts boundary samples once, including the maximum', () => {
  const svg = renderChart({type:'histogram',title:'Latency',samples:[0,1,2,3,4],bins:2});
  assert.match(svg, /\[0, 2\): 2; \[2, 4\]: 3/);
  assert.doesNotMatch(renderChart({type:'histogram',title:'Constant',samples:[5,5],bins:3}), /NaN|Infinity/);
  for (const spec of [{samples:[]},{samples:[NaN]},{samples:[1],bins:0},{samples:[1],bins:2.5},{samples:[1],bins:101}])
    assert.throws(()=>renderChart({type:'histogram',title:'x',...spec}));
});
test('grouped and stacked bars share categories; stacks separate positive and negative totals', () => {
  const data = [{label:'Jan',values:[10,-5,3]},{label:'Feb',values:[-8,1,2]}];
  for (const type of ['grouped-bar','stacked-bar']) {
    const svg=renderChart({type,title:'Revenue',series:['A','B','C'],data});
    assert.match(svg,/Jan: A 10, B -5, C 3/);
    assert.doesNotMatch(svg,/NaN|Infinity/);
    assert.equal((svg.match(/<rect /g)||[]).length,9); // six marks, three legend keys
  }
  for (const bad of [{series:['A','A'],data},{series:['A'],data},{series:['A','B','C'],data:[{label:'x',values:[1,NaN,3]}]}])
    assert.throws(()=>renderChart({type:'stacked-bar',title:'x',...bad}));
});

test('extended inputs reject sparse arrays and unsafe labels', () => {
  for (const spec of [
    {type:'histogram',samples:Array(3)},
    {type:'gantt',data:Array(3)},
    {type:'grouped-bar',series:['A','B'],data:[{label:'x',values:Array(2)}]},
    {type:'stacked-bar',series:['A','B'],data:Array(3)},
    {type:'gantt',data:[{label:'x\u0000',start:'2027-01-01',end:'2027-01-02'}]}
  ]) assert.throws(()=>renderChart({title:'x',...spec}),TypeError);
});
