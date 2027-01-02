// Compile-only contract for the optional, framework-neutral ESM entry point.
import { renderChart, type ChartSpec, type RenderChartSpec } from '../integrations/viz/charts.mjs';

const legacy: ChartSpec = {type:'line',title:'Revenue',data:[{label:'Jan',value:10}]};
const advanced: RenderChartSpec[] = [
  {type:'gantt',title:'Plan',data:[{id:'a',label:'A',start:'2027-01-01',end:'2027-01-02'},{label:'B',start:'2027-01-02',end:'2027-01-03',dependsOn:['a']}]},
  {type:'box-plot',title:'Spread',data:[{label:'A',min:0,q1:1,median:2,q3:3,max:4}]},
  {type:'treemap',title:'Mix',data:[{label:'A',value:3}]},
  {type:'funnel',title:'Funnel',data:[{label:'A',value:3}]},
  {type:'bubble',title:'Spread',data:[{label:'A',x:1,y:2,size:4}]},
  {type:'multi-line',title:'Trend',series:['A','B'],data:[{label:'Jan',values:[1,2]}]},
  {type:'multi-area',title:'Trend',series:['A','B'],data:[{label:'Jan',values:[1,2]}]},
  {type:'radar',title:'Compare',series:['A','B'],max:10,data:[{label:'A',values:[1,2]},{label:'B',values:[2,3]},{label:'C',values:[3,4]}]},
  {type:'candlestick',title:'Price',data:[{label:'Jan',open:1,high:3,low:0,close:2}]},
  {type:'sankey',title:'Flow',nodes:[{id:'a',label:'A'},{id:'b',label:'B'}],links:[{source:'a',target:'b',value:1}]}
];
const results: string[] = [legacy,...advanced].map(renderChart);
void results;

// @ts-expect-error radar requires explicit common maximum
renderChart({type:'radar',title:'x',series:['A','B'],data:[]});
// @ts-expect-error box plot needs an ordered five-number summary shape
renderChart({type:'box-plot',title:'x',data:[{label:'x',value:1}]});
// @ts-expect-error sankey links must be numeric weights
renderChart({type:'sankey',title:'x',nodes:[],links:[{source:'a',target:'b',value:'1'}]});

// The optional edit model returns immutable, directly renderable proposals.
import { proposeGanttEdit } from '../integrations/viz/gantt-edit.mjs';
const proposal = proposeGanttEdit({type:'gantt',title:'Release',data:[
  {id:'a',label:'A',start:'2027-01-01',end:'2027-01-02'}
]} as const,{id:'a',kind:'move',days:1},{min:'2027-01-01',max:'2027-01-31'});
renderChart(proposal.spec);
proposeGanttEdit(proposal.spec,proposal.inverse,{min:'2027-01-01',max:'2027-01-31'});
// @ts-expect-error proposals and their task arrays are immutable
proposal.spec.data[0].start = '2027-01-15';
// @ts-expect-error invalid operation
proposeGanttEdit(proposal.spec,{id:'a',kind:'save',days:1},{min:'2027-01-01',max:'2027-01-31'});

import { mountGanttEditor } from '../integrations/viz/gantt-editor.mjs';
const editor = mountGanttEditor(document.createElement('div'),{
  spec:proposal.spec,bounds:{min:'2027-01-01',max:'2027-01-31'},revision:'fixture-1',
  onProposal(receipt) {
    renderChart(receipt.proposal.spec);
    // @ts-expect-error receipt is immutable
    receipt.revision = 'fixture-2';
  }
});
editor.update({spec:proposal.spec,bounds:{min:'2027-01-01',max:'2027-01-31'},revision:'fixture-2'});
editor.destroy();
