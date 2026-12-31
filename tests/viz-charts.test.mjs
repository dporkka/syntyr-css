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
