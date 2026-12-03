import test from 'node:test';
import assert from 'node:assert/strict';
import {buildEChartsOption} from '../integrations/viz/echarts.mjs';
test('grouped bars preserve labels, order and series without implicit stacking',()=>{
  const result=buildEChartsOption({type:'grouped-bar',title:'Revenue',categories:['Jan','Feb'],series:[{name:'Prior',values:[2,3]},{name:'Current',values:[4,5]}]},'dark');
  assert.deepEqual(result.xAxis.data,['Jan','Feb']);
  assert.deepEqual(result.series.map(s=>s.data),[[2,3],[4,5]]);
  assert.ok(result.series.every(s=>s.type==='bar'&&!s.stack));
  assert.equal(result.tooltip.renderMode,'richText');
});
test('funnel preserves stage order; treemap retains exact values',()=>{
  const data=[{name:'First',value:80},{name:'Second',value:50}];
  const f=buildEChartsOption({type:'funnel',title:'Pipeline',data});
  assert.equal(f.series[0].sort,'none');assert.deepEqual(f.series[0].data,data);
  const t=buildEChartsOption({type:'treemap',title:'Mix',data});
  assert.deepEqual(t.series[0].data,data);
});
test('Sankey rejects unknown nodes, duplicate edges and cycles',()=>{
  const spec={type:'sankey',title:'Flow',nodes:['A','B','C'],links:[{source:'A',target:'B',value:3},{source:'B',target:'C',value:2}]};
  assert.deepEqual(buildEChartsOption(spec).series[0].links,spec.links);
  for(const links of [[{source:'A',target:'D',value:1}],[spec.links[0],spec.links[0]],[...spec.links,{source:'C',target:'A',value:1}]])assert.throws(()=>buildEChartsOption({...spec,links}));
});
test('validation rejects malformed, unbounded and injection-shaped options',()=>{
  const valid={type:'funnel',title:'x',data:[{name:'A',value:2}]};
  for(const value of [-1,NaN,Infinity,'2'])assert.throws(()=>buildEChartsOption({...valid,data:[{name:'A',value}]}));
  assert.throws(()=>buildEChartsOption({...valid,data:Array(101).fill(valid.data[0])}));
  assert.throws(()=>buildEChartsOption({...valid,data:[{name:'A',value:0}]}));
  assert.throws(()=>buildEChartsOption({...valid,data:[{name:'A',value:2},{name:'A',value:3}]}));
  assert.throws(()=>buildEChartsOption({type:'grouped-bar',title:'x',categories:['A','B'],series:[{name:'A',values:[1]}]}));
  const out=buildEChartsOption({...valid,data:[{name:'<img src=x>',value:2,itemStyle:{color:'image://evil'}}],tooltip:{formatter:'evil'}});
  assert.deepEqual(out.series[0].data,[{name:'<img src=x>',value:2}]);
  assert.equal(out.tooltip.formatter,undefined);
});
