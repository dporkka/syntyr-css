// Optional, framework-neutral chart rendering. No dependency or DOM access.
// SVG output is escaped; Mermaid is a separately supplied trusted renderer.
const types = new Set(['bar','horizontal-bar','line','area','scatter','donut','pie','waterfall']);
const escape = value => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const number = n => Number(n.toFixed(3));
const truncateLabel = (label, limit) => Array.from(label).slice(0, limit).join('');
const color = i => 'var(--syn-chart-'+(i%4+1)+', '+['#3261b8','#8055b5','#198060','#b96916'][i%4]+')';
const text = (x,y,label,anchor='middle') => '<text x="'+number(x)+'" y="'+number(y)+'" text-anchor="'+anchor+'" fill="var(--syn-text, currentColor)" font-size="12">'+escape(label)+'</text>';
const point = (x,y) => number(x)+','+number(y);
const line = (x1,y1,x2,y2) => '<line x1="'+number(x1)+'" y1="'+number(y1)+'" x2="'+number(x2)+'" y2="'+number(y2)+'" stroke="var(--syn-chart-grid, #909090)" stroke-width="1"/>';
const rect = (x,y,w,h,fill) => '<rect x="'+number(x)+'" y="'+number(y)+'" width="'+number(w)+'" height="'+number(h)+'" fill="'+fill+'"/>';
const xmlText = value => /^[\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]*$/u.test(value);
const labelValid = (value, limit=100) => typeof value==='string' && value.trim() && xmlText(value) && value.length<=limit;
const valueValid = value => typeof value==='number' && Number.isFinite(value) && Math.abs(value)<=1e12;
const isPart = type => type==='donut'||type==='pie';
const svg = (title,description,body,height=320) =>
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 '+height+'" role="img" style="max-width:100%;height:auto;font-family:var(--syn-font-ui,system-ui)"><title>'+escape(title)+'</title><desc>'+escape(description)+'</desc>'+body+'</svg>';
const titledRect = (x,y,w,h,fill,description) => rect(x,y,w,h,fill).replace('/>','><title>'+escape(description)+'</title></rect>');
const day = 86400000;
function dateDay(value) {
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new TypeError('Expected YYYY-MM-DD');
  const ms=Date.parse(value+'T00:00:00Z');
  if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==value) throw new TypeError('Invalid calendar date');
  return ms/day;
}
function renderGantt({title,data}) {
  if(!labelValid(title,200)||!Array.isArray(data)||!data.length||data.length>100) throw new TypeError('Invalid Gantt specification');
  const tasks=Array.from(data,task=>{
    if(!task||!labelValid(task.label)||(task.progress!==undefined&&(!valueValid(task.progress)||task.progress<0||task.progress>100))) throw new TypeError('Invalid Gantt task');
    const start=dateDay(task.start),end=dateDay(task.end);
    if(end===start&&task.progress!==undefined) throw new TypeError('Milestones do not have progress');
    if(end<start) throw new TypeError('Gantt end precedes start');
    return {...task,startDay:start,endDay:end};
  });
  const min=Math.min(...tasks.map(t=>t.startDay)),max=Math.max(...tasks.map(t=>t.endDay));
  const left=168,right=600,top=54,step=36,height=top+tasks.length*step+18;
  const x=d=>max===min?(left+right)/2:left+(d-min)/(max-min)*(right-left);
  let body=text(320,23,title);
  // Generate date ticks using integer day offsets; endpoints remain visible.
  const count=Math.min(5,max-min+1);
  const days=count===1?[min]:Array.from({length:count},(_,i)=>min+Math.round(i*(max-min)/(count-1)));
  for(const [i,d] of days.entries()) {
    body+=line(x(d),42,x(d),height-18)+text(x(d),39,new Date(d*day).toISOString().slice(0,10),count===1?'middle':i===0?'start':i===count-1?'end':'middle');
  }
  const descriptions=[];
  for(const [i,t] of tasks.entries()) {
    const y=top+i*step, start=x(t.startDay),end=x(t.endDay);
    const description=t.label+': '+t.start+(t.startDay===t.endDay?' (milestone)':' to '+t.end)+(t.progress===undefined?'':' ('+t.progress+'% complete)');
    descriptions.push(description);
    body+=text(left-12,y+17,truncateLabel(t.label,19),'end');
    if(t.startDay===t.endDay) {
      body+='<polygon points="'+[point(start,y+3),point(start+9,y+12),point(start,y+21),point(start-9,y+12)].join(' ')+'" fill="'+color(0)+'" stroke="currentColor"><title>'+escape(description)+'</title></polygon>';
    } else {
      body+=titledRect(start,y+2,end-start,20,color(0),description);
      if(t.progress!==undefined) {
        body+=rect(start,y+2,(end-start)*t.progress/100,20,color(2));
        // Distinguish progress even when the colors collapse.
        body+=line(start+(end-start)*t.progress/100,y+2,start+(end-start)*t.progress/100,y+22);
        body+=text(left-12,y+30,t.progress+'%','end');
      }
    }
  }
  return svg(title,descriptions.join('; '),body,height);
}
function renderHistogram({title,samples,bins=10}) {
  if(!labelValid(title,200)||!Array.isArray(samples)||!samples.length||samples.length>10000||
    !Array.from(samples).every(valueValid)||!Number.isInteger(bins)||bins<1||bins>100) throw new TypeError('Invalid histogram specification');
  const min=Math.min(...samples),max=Math.max(...samples),count=min===max?1:bins;
  const counts=Array(count).fill(0);
  const boundary=i=>i===count?max:min+(max-min)*i/count;
  for(const sample of samples) {
    let lo=0,hi=count-1;
    while(lo<hi) {
      const mid=Math.floor((lo+hi+1)/2);
      if(sample>=boundary(mid)) lo=mid;else hi=mid-1;
    }
    counts[lo]++;
  }
  const labels=counts.map((_,i)=>'['+boundary(i)+', '+boundary(i+1)+(i===count-1?']':')'));
  const left=64,right=616,top=42,bottom=268,step=(right-left)/count,peak=Math.max(...counts);
  let body=text(320,23,title)+line(left,bottom,right,bottom)+text(left-8,top+5,peak,'end')+text(left-8,bottom,0,'end');
  for(const [i,n] of counts.entries()) {
    const h=n/peak*(bottom-top);
    body+=titledRect(left+i*step,bottom-h,step,h,color(0),labels[i]+': '+n);
    if(i%Math.ceil(count/8)===0) body+=text(left+i*step,290,truncateLabel(String(boundary(i)),10),i===0?'start':'middle');
  }
  body+=text(right,290,truncateLabel(String(max),10),'end');
  return svg(title,labels.map((l,i)=>l+': '+counts[i]).join('; '),body);
}
function renderSeries({type,title,series,data}) {
  if(!labelValid(title,200)||!Array.isArray(series)||series.length<2||series.length>4||
    !Array.from(series).every(s=>labelValid(s))||new Set(series).size!==series.length||!Array.isArray(data)||!data.length||data.length>20||
    !Array.from(data).every(d=>d&&labelValid(d.label)&&Array.isArray(d.values)&&d.values.length===series.length&&Array.from(d.values).every(valueValid))) throw new TypeError('Invalid multi-series specification');
  const stacked=type==='stacked-bar';
  const lows=data.map(d=>stacked?d.values.reduce((sum,v)=>sum+Math.min(0,v),0):Math.min(...d.values)),
    highs=data.map(d=>stacked?d.values.reduce((sum,v)=>sum+Math.max(0,v),0):Math.max(...d.values));
  const low=Math.min(0,...lows),high=Math.max(0,...highs),span=high-low||1,left=64,right=616,top=42,bottom=248;
  const y=v=>bottom-(v-low)/span*(bottom-top),step=(right-left)/data.length;
  let body=text(320,23,title)+line(left,y(0),right,y(0))+text(left-8,top+5,high,'end')+text(left-8,bottom,low,'end');
  for(const [i,d] of data.entries()) {
    let positive=0,negative=0;
    for(const [j,v] of d.values.entries()) {
      const start=stacked?(v>=0?positive:negative):0,end=start+v;
      const width=step*.76/(stacked?1:series.length);
      body+=titledRect(left+i*step+step*.12+(stacked?0:j*width),Math.min(y(start),y(end)),width,Math.abs(y(end)-y(start)),color(j),d.label+' / '+series[j]+': '+v);
      if(stacked) {if(v>=0) positive=end;else negative=end;}
    }
    if(i%Math.ceil(data.length/8)===0) body+=text(left+(i+.5)*step,270,truncateLabel(d.label,10));
  }
  for(const [i,s] of series.entries()) body+=rect(18+i*155,289,10,10,color(i))+text(32+i*155,299,truncateLabel(s,14),'start');
  return svg(title,data.map(d=>d.label+': '+series.map((s,i)=>s+' '+d.values[i]).join(', ')).join('; '),body);
}
function validate(spec) {
  if (!spec || !types.has(spec.type) || typeof spec.title !== 'string' || !spec.title.trim() || !xmlText(spec.title) || spec.title.length>200 ||
    !Array.isArray(spec.data) || !spec.data.length || spec.data.length>100) throw new TypeError('Invalid chart specification');
  for (const item of spec.data) {
    if (!item || typeof item.label !== 'string' || !item.label.trim() || !xmlText(item.label) || item.label.length>100 ||
      typeof item.value !== 'number' || !Number.isFinite(item.value) || Math.abs(item.value)>1e12 ||
      (isPart(spec.type) && item.value<0)) throw new TypeError('Invalid chart point');
  }
  if(spec.type==='scatter' && spec.data.some(item=>item.x!==undefined) &&
    !spec.data.every(item=>typeof item.x==='number' && Number.isFinite(item.x) && Math.abs(item.x)<=1e12)) throw new TypeError('Scatter requires all numeric x coordinates');
  if(isPart(spec.type) && !spec.data.some(item=>item.value>0)) throw new TypeError('Donut requires positive total');
}
export function renderChart(spec) {
  if(spec?.type==='gantt') return renderGantt(spec);
  if(spec?.type==='histogram') return renderHistogram(spec);
  if(spec?.type==='grouped-bar'||spec?.type==='stacked-bar') return renderSeries(spec);
  validate(spec);
  const {type,title,data}=spec;
  const values=data.map(d=>d.value);
  const totals=type==='waterfall'?values.reduce((a,v)=>(a.push((a.at(-1)||0)+v),a),[]):values;
  const low=Math.min(0,...totals), high=Math.max(0,...totals);
  const span=high-low || 1, left=64, right=616, top=42, bottom=268;
  const y=v=>bottom-(v-low)/span*(bottom-top);
  const x=v=>left+(v-low)/span*(right-left);
  let body=text(320,23,title);
  if(type==='pie') {
    const total=values.reduce((a,b)=>a+b,0);
    let angle=-Math.PI/2;
    for(const [i,d] of data.entries()) {
      if(!d.value) continue;
      const next=angle+2*Math.PI*d.value/total;
      const label='<title>'+escape(d.label+': '+d.value)+'</title>';
      if(d.value===total) body+='<circle cx="320" cy="153" r="105" fill="'+color(i)+'">'+label+'</circle>';
      else body+='<path d="M320,153 L'+point(320+105*Math.cos(angle),153+105*Math.sin(angle))+' A105,105 0 '+(next-angle>Math.PI?1:0)+',1 '+point(320+105*Math.cos(next),153+105*Math.sin(next))+' Z" fill="'+color(i)+'">'+label+'</path>';
      angle=next;
    }
    if(data.length<=4) for(const [i,d] of data.entries()) body+=rect(18+i*155,283,10,10,color(i))+text(32+i*155,293,truncateLabel(d.label,14),'start');
  } else if(type==='waterfall') {
    const step=(right-left)/data.length;
    body+=line(left,y(0),right,y(0))+text(left-8,top+5,high,'end')+text(left-8,bottom,low,'end');
    for(const [i,d] of data.entries()) {
      const start=i?totals[i-1]:0,end=totals[i],px=left+(i+.5)*step;
      body+=titledRect(px-step*.33,Math.min(y(start),y(end)),step*.66,Math.abs(y(end)-y(start)),color(d.value<0?3:0),d.label+': '+d.value+' (total: '+end+')');
      if(i<data.length-1) body+=line(px+step*.33,y(end),px+step*.67,y(end)).replace('/>',' stroke-dasharray="4 3"/>');
      if(i%Math.ceil(data.length/8)===0) body+=text(px,290,truncateLabel(d.label,10));
    }
  } else if(type==='donut') {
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
  return svg(title,data.map((d,i)=>d.label+': '+d.value+(type==='scatter' && d.x!==undefined?' (x: '+d.x+')':type==='waterfall'?' (total: '+totals[i]+')':'')).join('; '),body);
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
