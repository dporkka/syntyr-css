// Optional, framework-neutral chart rendering. No dependency or DOM access.
// SVG output is escaped; Mermaid is a separately supplied trusted renderer.
const types = new Set(['bar','horizontal-bar','line','area','scatter','donut']);
const escape = value => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const number = n => Number(n.toFixed(3));
const truncateLabel = (label, limit) => Array.from(label).slice(0, limit).join('');
const color = i => 'var(--syn-chart-'+(i%4+1)+', '+['#3261b8','#8055b5','#198060','#b96916'][i%4]+')';
const text = (x,y,label,anchor='middle') => '<text x="'+number(x)+'" y="'+number(y)+'" text-anchor="'+anchor+'" fill="var(--syn-text, currentColor)" font-size="12">'+escape(label)+'</text>';
const point = (x,y) => number(x)+','+number(y);
const line = (x1,y1,x2,y2) => '<line x1="'+number(x1)+'" y1="'+number(y1)+'" x2="'+number(x2)+'" y2="'+number(y2)+'" stroke="var(--syn-chart-grid, #909090)" stroke-width="1"/>';
const rect = (x,y,w,h,fill) => '<rect x="'+number(x)+'" y="'+number(y)+'" width="'+number(w)+'" height="'+number(h)+'" fill="'+fill+'"/>';
const xmlText = value => /^[\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]*$/u.test(value);
function validate(spec) {
  if (!spec || !types.has(spec.type) || typeof spec.title !== 'string' || !spec.title.trim() || !xmlText(spec.title) || spec.title.length>200 ||
    !Array.isArray(spec.data) || !spec.data.length || spec.data.length>100) throw new TypeError('Invalid chart specification');
  for (const item of spec.data) {
    if (!item || typeof item.label !== 'string' || !item.label.trim() || !xmlText(item.label) || item.label.length>100 ||
      typeof item.value !== 'number' || !Number.isFinite(item.value) || Math.abs(item.value)>1e12 ||
      (spec.type==='donut' && item.value<0)) throw new TypeError('Invalid chart point');
  }
  if(spec.type==='scatter' && spec.data.some(item=>item.x!==undefined) &&
    !spec.data.every(item=>typeof item.x==='number' && Number.isFinite(item.x) && Math.abs(item.x)<=1e12)) throw new TypeError('Scatter requires all numeric x coordinates');
  if(spec.type==='donut' && !spec.data.some(item=>item.value>0)) throw new TypeError('Donut requires positive total');
}
export function renderChart(spec) {
  validate(spec);
  const {type,title,data}=spec;
  const values=data.map(d=>d.value);
  const low=Math.min(0,...values), high=Math.max(0,...values);
  const span=high-low || 1, left=64, right=616, top=42, bottom=268;
  const y=v=>bottom-(v-low)/span*(bottom-top);
  const x=v=>left+(v-low)/span*(right-left);
  let body=text(320,23,title);
  if(type==='donut') {
    const total=values.reduce((a,b)=>a+b,0), radius=86, circumference=2*Math.PI*radius;
    let offset=0;
    for(const [i,d] of data.entries()) {
      const length=d.value/total*circumference;
      if(length>0) body+='<circle cx="320" cy="153" r="86" fill="none" stroke="'+color(i)+'" stroke-width="38" stroke-dasharray="'+number(length)+' '+number(circumference-length)+'" stroke-dashoffset="'+number(-offset)+'" transform="rotate(-90 320 153)"><title>'+escape(d.label+': '+d.value)+'</title></circle>';
      offset+=length;
    }
    body+=text(320,158,String(total));
    if(data.length<=4) for(const [i,d] of data.entries()) body+=rect(18+i*155,283,10,10,color(i))+text(32+i*155,293,truncateLabel(d.label,14),'start');
  } else if(type==='horizontal-bar') {
    const step=(bottom-top)/data.length;
    body+=line(x(0),top,x(0),bottom);
    for(const [i,d] of data.entries()) {
      body+=rect(Math.min(x(0),x(d.value)),top+i*step+step*.15,Math.abs(x(d.value)-x(0)),step*.7,color(0));
      if(i%Math.ceil(data.length/10)===0) body+=text(left-5,top+(i+.65)*step,truncateLabel(d.label,8),'end');
    }
    body+=text(left,290,String(low))+text(right,290,String(high));
  } else {
    const step=(right-left)/data.length;
    const numericX=type==='scatter' && data[0].x!==undefined;
    const xMin=numericX?Math.min(...data.map(d=>d.x)):0, xMax=numericX?Math.max(...data.map(d=>d.x)):1;
    const px=i=>numericX?(xMin===xMax?(left+right)/2:left+(data[i].x-xMin)/(xMax-xMin)*(right-left)):left+(i+.5)*step;
    body+=line(left,y(0),right,y(0));
    body+=text(left-8,top+5,String(high),'end')+text(left-8,bottom,String(low),'end');
    const coords=data.map((d,i)=>point(px(i),y(d.value)));
    if(type==='line'||type==='area') {
      if(type==='area') body+='<polygon points="'+point(px(0),y(0))+' '+coords.join(' ')+' '+point(px(data.length-1),y(0))+'" fill="'+color(0)+'" fill-opacity=".18"/>';
      body+='<polyline points="'+coords.join(' ')+'" fill="none" stroke="'+color(0)+'" stroke-width="2.5"/>';
    }
    for(const [i,d] of data.entries()) {
      if(type==='bar') body+=rect(px(i)-step*.33,Math.min(y(0),y(d.value)),step*.66,Math.abs(y(d.value)-y(0)),color(0));
      else body+='<circle cx="'+number(px(i))+'" cy="'+number(y(d.value))+'" r="3.5" fill="'+color(0)+'"><title>'+escape(d.label+': '+d.value)+'</title></circle>';
      if(!numericX && i%Math.ceil(data.length/8)===0) body+=text(px(i),290,truncateLabel(d.label,10));
    }
    if(numericX) body+=text(left,290,String(xMin))+text(right,290,String(xMax));
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320" role="img" style="max-width:100%;height:auto;font-family:var(--syn-font-ui,system-ui)"><title>'+escape(title)+'</title><desc>'+escape(data.map(d=>d.label+': '+d.value+(type==='scatter' && d.x!==undefined?' (x: '+d.x+')':'')).join('; '))+'</desc>'+body+'</svg>';
}
export const diagramExamples = Object.freeze({
  flowchart:'flowchart TD\n  A[Lead] --> B[Proposal]\n  B --> C{Approved?}\n  C -->|Yes| D[Campaign]\n  C -->|No| B',
  sequence:'sequenceDiagram\n  Client->>API: Request\n  API->>DB: Query\n  DB-->>API: Records\n  API-->>Client: Response',
  state:'stateDiagram-v2\n  [*] --> Draft\n  Draft --> Review\n  Review --> Published\n  Published --> [*]',
  class:'classDiagram\n  Account "1" --> "*" Campaign\n  Campaign --> Invoice',
  er:'erDiagram\n  ACCOUNT ||--o{ CAMPAIGN : owns\n  CAMPAIGN ||--o{ INVOICE : generates',
  gantt:'gantt\n  title Release plan\n  dateFormat YYYY-MM-DD\n  Design :a, 2026-12-01, 5d\n  Build :after a, 7d',
  journey:'journey\n  title Customer journey\n  section Onboarding\n    Sign up: 5: Customer\n    Configure: 3: Customer',
  mindmap:'mindmap\n  root((Product))\n    Discovery\n    Delivery\n    Feedback',
  pie:'pie title Revenue\n  "Direct": 60\n  "Partner": 40',
  timeline:'timeline\n  title Release milestones\n  2026 : Prototype : Pilot\n  2027 : Launch'
});
export function mermaidConfig({surface='#ffffff',text='#171717',accent='#3261b8',border='#767676',dark=false}={}) {
  for (const value of [surface,text,accent,border]) if(typeof value!=='string'||!/^#[0-9a-f]{6}$/i.test(value)) throw new TypeError('Mermaid theme requires six-digit hex colors');
  if(typeof dark!=='boolean') throw new TypeError('Invalid dark flag');
  return {startOnLoad:false,securityLevel:'strict',theme:'base',maxTextSize:20000,maxEdges:200,
    suppressErrorRendering:true,htmlLabels:false,
    secure:['secure','securityLevel','startOnLoad','maxTextSize','maxEdges','suppressErrorRendering','htmlLabels','theme','themeVariables','themeCSS'],
    themeVariables:{darkMode:dark,background:surface,primaryColor:surface,primaryTextColor:text,primaryBorderColor:border,lineColor:text,secondaryColor:accent,tertiaryColor:surface}};
}
// Mermaid configuration is global. Serialize all renders for each engine.
// Source must be trusted by the application; do not mount arbitrary user SVG.
const queues=new WeakMap();
export async function renderMermaid(engine,id,source,theme) {
  if(!engine||typeof engine.initialize!=='function'||typeof engine.render!=='function') throw new TypeError('Supply Mermaid engine');
  if(typeof id!=='string'||!(/^[A-Za-z][A-Za-z0-9_-]{0,63}$/).test(id)) throw new TypeError('Invalid diagram ID');
  if(typeof source!=='string'||!source.trim()||source.length>20000||source.includes('%%{')||/^\s*---(?:\s|$)/.test(source)) throw new TypeError('Invalid or configuration-bearing diagram source');
  const cfg=mermaidConfig(theme);
  const job=(queues.get(engine)||Promise.resolve()).then(async()=>{
    engine.initialize(cfg);
    const result=await engine.render(id,source);
    if(typeof result?.svg!=='string') throw new TypeError('Mermaid returned no SVG');
    return result.svg;
  });
  queues.set(engine,job.catch(()=>{}));
  return job;
}
