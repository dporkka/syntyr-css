// Maintainer-only, deterministic static chart examples. No browser or dependencies.
import { readFileSync, writeFileSync } from 'node:fs';
import { renderChart } from '../integrations/viz/charts.mjs';

const trend = [
  {label:'Jan',values:[12,8]},{label:'Feb',values:[20,10]},{label:'Mar',values:[16,14]}
];
const series=['Direct','Partner'];
const trendCaption='Direct / Partner: Jan 12 / 8; Feb 20 / 10; Mar 16 / 14.';
const examples=[
  [{type:'gantt',title:'Release plan',data:[
    {id:'design',label:'Design',start:'2027-01-04',end:'2027-01-08',progress:100},
    {id:'build',label:'Build',start:'2027-01-08',end:'2027-01-16',progress:45,dependsOn:['design']},
    {label:'Launch',start:'2027-01-18',end:'2027-01-18',dependsOn:['build']}
  ]},'Design: Jan 4–8, 100%; Build: Jan 8–16, 45% (depends on Design); Launch: Jan 18 milestone (depends on Build). End dates exclusive.'],
  [{type:'pie',title:'Revenue sources',data:[{label:'Direct',value:54},{label:'Partner',value:31},{label:'Other',value:15}]},'Direct 54%; Partner 31%; Other 15%.'],
  [{type:'histogram',title:'Response time (ms)',samples:[0,10,15,20,25,25,29,30,35,40],bins:4},'0–<10 ms: 1; 10–<20 ms: 2; 20–<30 ms: 4; 30–40 ms: 3.'],
  [{type:'waterfall',title:'Net cash movement ($k)',data:[{label:'Opening',value:12},{label:'Sales',value:20},{label:'Costs',value:-15},{label:'Refunds',value:-3}]},'Opening +12; Sales +20; Costs −15; Refunds −3; ending balance 14.'],
  [{type:'grouped-bar',title:'Revenue comparison ($k)',series,data:trend},trendCaption],
  [{type:'stacked-bar',title:'Revenue composition ($k)',series,data:trend},trendCaption],
  [{type:'box-plot',title:'Ticket resolution (hours)',data:[{label:'Support',min:1,q1:3,median:5,q3:8,max:14},{label:'Billing',min:2,q1:5,median:7,q3:9,max:16}]},'Support min/Q1/median/Q3/max: 1/3/5/8/14; Billing: 2/5/7/9/16.'],
  [{type:'treemap',title:'Inventory distribution',data:[{label:'Digital',value:48},{label:'Static',value:30},{label:'Transit',value:15},{label:'Other',value:7}]},'Digital 48; Static 30; Transit 15; Other 7. Area is proportional to value.'],
  [{type:'funnel',title:'Sales funnel',data:[{label:'Leads',value:100},{label:'Qualified',value:55},{label:'Proposals',value:30},{label:'Won',value:12}]},'100 leads, 55 qualified, 30 proposals, 12 won. Percentages use the first stage.'],
  [{type:'bubble',title:'Pipeline (x: days, y: score)',data:[{label:'Retail',x:12,y:70,size:30},{label:'Agency',x:25,y:88,size:80},{label:'Direct',x:40,y:40,size:50}]},'Retail (12,70,size 30); Agency (25,88,size 80); Direct (40,40,size 50). Bubble area represents size.'],
  [{type:'multi-line',title:'Revenue trends ($k)',series,data:trend},trendCaption],
  [{type:'multi-area',title:'Revenue trends (overlay, $k)',series,data:trend},trendCaption],
  [{type:'radar',title:'Service comparison',series:['A','B'],max:10,data:[
    {label:'Speed',values:[8,6]},{label:'Quality',values:[9,8]},{label:'Value',values:[7,9]},{label:'Support',values:[6,8]}]},'Shared scale 0–10. A/B: Speed 8/6; Quality 9/8; Value 7/9; Support 6/8.'],
  [{type:'candlestick',title:'Illustrative daily prices',data:[{label:'Mon',open:10,high:15,low:8,close:13},{label:'Tue',open:13,high:14,low:9,close:10},{label:'Wed',open:10,high:16,low:9,close:15}]},'Open/high/low/close: Mon 10/15/8/13; Tue 13/14/9/10; Wed 10/16/9/15.'],
  [{type:'sankey',title:'Lead routing',nodes:[{id:'web',label:'Website'},{id:'ref',label:'Referrals'},{id:'qual',label:'Qualified'},{id:'other',label:'Nurture'},{id:'won',label:'Won'}],links:[
    {source:'web',target:'qual',value:40},{source:'web',target:'other',value:20},{source:'ref',target:'qual',value:20},{source:'qual',target:'won',value:20},{source:'qual',target:'other',value:40}
  ]},'Website → Qualified 40, Website → Nurture 20, Referrals → Qualified 20, Qualified → Won 20, Qualified → Nurture 40.']
];
const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const markerStart='        <!-- native-chart-examples:start -->';
const markerEnd='        <!-- native-chart-examples:end -->';
const figures=examples.map(([spec,caption])=>`        <figure class="syn-panel syn-chart" id="native-${spec.type}"${spec.type==='gantt'||spec.type==='sankey'?' style="grid-column: 1 / -1"':''}>
          <figcaption class="syn-chart-title">${escape(spec.title)}</figcaption>
          ${renderChart(spec)}
          <p class="syn-caption">${escape(caption)}</p>
        </figure>`).join('\n');
const path=new URL('../examples/viz.html',import.meta.url);
const html=readFileSync(path,'utf8');
const start=html.indexOf(markerStart),end=html.indexOf(markerEnd);
if(start<0||end<start) throw new Error('Missing native chart gallery markers');
const output=html.slice(0,start)+markerStart+'\n'+figures+'\n'+html.slice(end);
if(process.argv.includes('--check')) {
  if(output!==html) throw new Error('Native chart gallery drift; regenerate with node scripts/build_native_chart_examples.mjs');
  console.log('OK native chart gallery: '+examples.length+' examples');
} else {
  writeFileSync(path,output);
  console.log('WROTE native chart gallery: '+examples.length+' examples');
}
