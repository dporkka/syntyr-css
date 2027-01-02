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

test('box plot validates ordered five-number summaries and reports all values', () => {
  const points=[{label:'Jan',min:-2,q1:1,median:3,q3:5,max:9}];
  const svg=renderChart({type:'box-plot',title:'Spread',data:points});
  assert.match(svg,/Jan: min -2, Q1 1, median 3, Q3 5, max 9/);
  assert.match(svg,/<rect /);
  assert.throws(()=>renderChart({type:'box-plot',title:'x',data:[{...points[0],median:8}]}),TypeError);
  assert.doesNotMatch(renderChart({type:'box-plot',title:'x',data:[{label:'same',min:2,q1:2,median:2,q3:2,max:2}]}),/NaN|Infinity/);
});
test('treemap areas preserve proportions and zero values remain in text', () => {
  const svg=renderChart({type:'treemap',title:'Inventory',data:[{label:'A',value:3},{label:'B',value:1},{label:'Zero',value:0}]});
  const rects=[...svg.matchAll(/<rect x="[^"]+" y="[^"]+" width="([^"]+)" height="([^"]+)"/g)];
  assert.equal(rects.length,2);
  assert.equal(Number(rects[0][1])*Number(rects[0][2]),3*Number(rects[1][1])*Number(rects[1][2]));
  assert.match(svg,/Zero: 0/);
  assert.throws(()=>renderChart({type:'treemap',title:'x',data:[{label:'a',value:0}]}));
});
test('funnel widths reflect stage count and rejecting increases avoids misleading conversions', () => {
  const svg=renderChart({type:'funnel',title:'Sales',data:[{label:'Lead',value:100},{label:'Quote',value:40},{label:'Won',value:0}]});
  assert.match(svg,/Quote: 40 \(40% of first stage\)/);
  const widths=[...svg.matchAll(/<rect [^>]*width="([^"]+)"/g)].map(m=>Number(m[1]));
  assert.deepEqual(widths,[440,176,0]);
  assert.throws(()=>renderChart({type:'funnel',title:'x',data:[{label:'a',value:1},{label:'b',value:2}]}));
});
test('bubble radius scales by square root of size and reports numeric coordinates', () => {
  const svg=renderChart({type:'bubble',title:'Pipeline',data:[{label:'A',x:0,y:1,size:1},{label:'B',x:10,y:2,size:4},{label:'Zero',x:5,y:5,size:0}]});
  assert.match(svg,/B: x 10, y 2, size 4/);
  const radii=[...svg.matchAll(/<circle [^>]* r="([^"]+)"/g)].map(m=>Number(m[1]));
  assert.deepEqual(radii,[24,12]); // largest rendered first; zero is omitted
  assert.throws(()=>renderChart({type:'bubble',title:'x',data:[{label:'a',x:0,y:1,size:-1}]}));
});
test('multi-series line and area render one path per series including signed values', () => {
  for(const type of ['multi-line','multi-area']) {
    const svg=renderChart({type,title:'Revenue',series:['Direct','Partner'],data:[{label:'Jan',values:[-5,8]},{label:'Feb',values:[10,2]}]});
    assert.match(svg,/Jan: Direct -5, Partner 8/);
    assert.equal((svg.match(/<polyline /g)||[]).length,2);
    assert.equal((svg.match(/<polygon /g)||[]).length,type==='multi-area'?2:0);
    assert.match(svg,/stroke-dasharray="6 4"/);
    assert.doesNotMatch(svg,/NaN|Infinity/);
  }
});
test('radar requires nonnegative values on a shared scale and at least three axes', () => {
  const data=[{label:'Cost',values:[2,4]},{label:'Speed',values:[8,5]},{label:'Quality',values:[6,4]}];
  const svg=renderChart({type:'radar',title:'Comparison',series:['A','B'],data,max:10});
  assert.match(svg,/Scale: 0 to 10/);
  assert.match(svg,/Cost: A 2, B 4/);
  assert.throws(()=>renderChart({type:'radar',title:'x',series:['A','B'],data,max:3}));
  assert.throws(()=>renderChart({type:'radar',title:'x',series:['A','B'],data:data.slice(0,2)}));
});
test('candlesticks preserve OHLC ordering and reject inconsistent prices', () => {
  const data=[{label:'Mon',open:10,high:15,low:8,close:13},{label:'Tue',open:13,high:14,low:9,close:10},{label:'Wed',open:10,high:10,low:10,close:10}];
  const svg=renderChart({type:'candlestick',title:'Price',data});
  assert.match(svg,/Tue: open 13, high 14, low 9, close 10/);
  assert.match(svg,/stroke-dasharray="3 2"/);
  assert.doesNotMatch(svg,/NaN|Infinity/);
  assert.throws(()=>renderChart({type:'candlestick',title:'x',data:[{...data[0],high:9}]}));
});
test('Sankey validates DAG topology and renders proportional link widths', () => {
  const nodes=[{id:'a',label:'Source'},{id:'b',label:'Large'},{id:'c',label:'Small'}];
  const links=[{source:'a',target:'b',value:6},{source:'a',target:'c',value:2}];
  const svg=renderChart({type:'sankey',title:'Flow',nodes,links});
  assert.match(svg,/Source → Large: 6/);
  const widths=[...svg.matchAll(/<path [^>]*stroke-width="([^"]+)"/g)].map(m=>Number(m[1]));
  assert.equal(widths.length,2);
  assert.ok(Math.abs(widths[0]/widths[1]-3)<.001);
  assert.throws(()=>renderChart({type:'sankey',title:'Cycle',nodes,links:[...links,{source:'b',target:'a',value:1}]}),TypeError);
  assert.throws(()=>renderChart({type:'sankey',title:'Unknown',nodes,links:[{source:'a',target:'unknown',value:1}]}),TypeError);
});
test('Gantt dependency links are optional, named and reject missing IDs and cycles', () => {
  const data=[{id:'d',label:'Design',start:'2027-01-01',end:'2027-01-03'},{id:'b',label:'Build',start:'2027-01-03',end:'2027-01-05',dependsOn:['d']}];
  const svg=renderChart({type:'gantt',title:'Plan',data});
  assert.match(svg,/depends on Design/);
  assert.match(svg,/<polyline /);
  assert.throws(()=>renderChart({type:'gantt',title:'x',data:[data[0],{...data[1],dependsOn:['missing']}]}));
  assert.throws(()=>renderChart({type:'gantt',title:'x',data:[{...data[0],dependsOn:['b']},data[1]]}));
});
test('advanced renderers remain finite at extreme and degenerate numeric domains', () => {
  const base={title:'Extreme'};
  const specs=[
    {type:'sankey',nodes:[{id:'x',label:'X'},{id:'y',label:'Y'}],links:[{source:'x',target:'y',value:Number.MIN_VALUE}]},
    {type:'box-plot',data:[{label:'X',min:0,q1:0,median:0,q3:0,max:0}]},
    {type:'bubble',data:[{label:'X',x:0,y:0,size:Number.MIN_VALUE}]},
    {type:'radar',series:['A','B'],data:['X','Y','Z'].map(label=>({label,values:[0,0]})),max:10}
  ];
  for(const spec of specs) assert.doesNotMatch(renderChart({...base,...spec}),/NaN|Infinity/);
});

test('Gantt date labels reserve non-overlapping space for every short domain', () => {
  for(let days=1;days<=28;days++) {
    const svg=renderChart({type:'gantt',title:'Schedule',data:[{label:'Task',start:'2027-01-01',end:new Date(Date.UTC(2027,0,1+days)).toISOString().slice(0,10)}]});
    const ticks=[...svg.matchAll(/<text x="([^"]+)"[^>]*text-anchor="middle"[^>]*textLength="([^"]+)"[^>]*>(\d{4}-\d{2}-\d{2})<\/text>/g)];
    assert.equal(ticks.length,Math.min(5,days+1));
    for(let i=1;i<ticks.length;i++) assert.ok(+ticks[i][1]-+ticks[i-1][1]>(+ticks[i][2]+ +ticks[i-1][2])/2);
  }
});

test('histogram numeric ticks keep exact distinguishable boundaries', () => {
  const svg=renderChart({type:'histogram',title:'Narrow range',samples:[999999999900,1000000000000],bins:2});
  for(const value of [999999999900,999999999950,1000000000000]) {
    assert.match(svg,new RegExp('>'+value+'<'));
  }
  assert.doesNotMatch(svg,/>9999999999<|>1000000000</);
});

test('computed and large value axis ticks are compact with exact accessible values', () => {
  const stacked=renderChart({type:'stacked-bar',title:'Stack',series:['A','B'],data:[{label:'x',values:[.1,.2]}]});
  assert.match(stacked, /<title>0\.30000000000000004<\/title>≈0\.3<\/text>/);
  const waterfall=renderChart({type:'waterfall',title:'Change',data:[{label:'x',value:1e12},{label:'y',value:1e12}]});
  assert.match(waterfall,/>2e\+12<\/text>/);
  assert.match(waterfall,/total: 2000000000000/);
});

test('pie fractions retain equal subnormal halves and nearly full dominant slices', () => {
  const chart=(values)=>renderChart({type:'pie',title:'Share',data:values.map((value,i)=>({label:String(i),value}))});
  const halves=chart([Number.MIN_VALUE,Number.MIN_VALUE]);
  assert.match(halves,/M320,153 L320,48 A105,105 0 0,1 320,258 Z/);
  assert.match(halves,/M320,153 L320,258 A105,105 0 0,1 320,48 Z/);
  const dominant=chart([1e9,1]);
  const path=dominant.match(/<path d="([^"]+)"/)[1];
  assert.equal((path.match(/A105,105/g)||[]).length,2);
  assert.match(path,/320,258/);
});

// Enumerate every loop-free directed graph on four labeled vertices. The
// independent oracle searches all possible total orders, not the renderer's
// DFS (Gantt) or in-degree queue (Sankey) algorithms.
test('Gantt and Sankey agree with an exhaustive four-vertex graph model', () => {
  const vertices = ['a', 'b', 'c', 'd'];
  const possibleEdges = vertices.flatMap(source => vertices
    .filter(target => target !== source).map(target => ({source, target, value: 1})));
  const permutations = items => items.length === 0 ? [[]] : items.flatMap((item, i) =>
    permutations(items.filter((_, j) => i !== j)).map(rest => [item, ...rest]));
  const orders = permutations(vertices).map(order => new Map(order.map((id, i) => [id, i])));
  assert.equal(orders.length, 24);
  const nodes = vertices.map(id => ({id, label: id}));
  let ganttAccepted = 0, sankeyAccepted = 0;
  for (let mask = 0; mask < 2 ** possibleEdges.length; mask++) {
    const links = possibleEdges.filter((_, i) => mask & (1 << i));
    const acyclic = orders.some(order => links.every(({source, target}) =>
      order.get(source) < order.get(target)));
    const connectedToEdge = vertices.every(id => links.some(({source, target}) =>
      source === id || target === id));
    const data = nodes.map(node => ({
      ...node, start: '2027-01-01', end: '2027-01-02',
      dependsOn: links.filter(link => link.target === node.id).map(link => link.source)
    }));
    const gantt = {type: 'gantt', title: 'Graph model', data};
    const sankey = {type: 'sankey', title: 'Graph model', nodes, links};
    const context = `edge mask ${mask}`;
    if (acyclic) {
      const output = renderChart(gantt);
      assert.doesNotMatch(output, /NaN|Infinity/, context);
      assert.equal((output.match(/<polyline /g) || []).length, links.length, context);
      for (const {source, target} of links)
        assert.ok(output.includes(`<title>${target} depends on ${source}</title>`), context);
      ganttAccepted++;
    } else {
      assert.throws(() => renderChart(gantt), {name: 'TypeError', message: 'Cyclic Gantt dependencies'}, context);
    }
    if (acyclic && connectedToEdge) {
      const output = renderChart(sankey);
      assert.doesNotMatch(output, /NaN|Infinity/, context);
      assert.equal((output.match(/<path /g) || []).length, links.length, context);
      for (const {source, target} of links)
        assert.ok(output.includes(`<title>${source} → ${target}: 1</title>`), context);
      sankeyAccepted++;
    } else {
      assert.throws(() => renderChart(sankey), TypeError, context);
    }
  }
  // Known counts independently pin the enumeration and its oracle.
  assert.equal(ganttAccepted, 543);
  assert.equal(sankeyAccepted, 458);
});

test('graph depth and identity boundaries reject invalid topology without mutating inputs', () => {
  const nodes = Array.from({length: 100}, (_, i) => Object.freeze({id: String(i), label: String(i)}));
  const tasks = Object.freeze(nodes.map((node, i) => Object.freeze({
    ...node, start: '2027-01-01', end: '2027-01-02',
    dependsOn: Object.freeze(i ? [String(i - 1)] : [])
  })));
  const gantt = Object.freeze({type: 'gantt', title: 'Maximum task chain', data: tasks});
  const output = renderChart(gantt);
  assert.equal((output.match(/<polyline /g) || []).length, 99);
  assert.equal(renderChart(gantt), output);
  assert.throws(() => renderChart({...gantt, data: [{...tasks[0], dependsOn: ['99']}, ...tasks.slice(1)]}),
    {name: 'TypeError', message: 'Cyclic Gantt dependencies'});
  assert.throws(() => renderChart({...gantt, data: [...tasks, {...tasks[0], id: '100'}]}), TypeError);
  for (const data of [
    [tasks[0], tasks[0]],
    [{...tasks[0], dependsOn: ['0']}],
    [tasks[0], {...tasks[1], dependsOn: ['0', '0']}]
  ]) assert.throws(() => renderChart({...gantt, data}), TypeError);

  const chain = count => Object.freeze({
    type: 'sankey', title: 'Stage boundary', nodes: Object.freeze(nodes.slice(0, count)),
    links: Object.freeze(Array.from({length: count - 1}, (_, i) => Object.freeze({
      source: String(i), target: String(i + 1), value: 1
    })))
  });
  const eight = chain(8);
  const svg = renderChart(eight);
  assert.equal((svg.match(/<path /g) || []).length, 7);
  assert.equal(renderChart(eight), svg);
  assert.throws(() => renderChart(chain(9)), {name: 'TypeError', message: 'Sankey supports at most eight stages'});
  for (const links of [
    [...eight.links, eight.links[0]],
    [...eight.links, {source: '0', target: '0', value: 1}],
    [...eight.links, {source: '7', target: '0', value: 1}]
  ]) assert.throws(() => renderChart({...eight, links}), TypeError);
});
