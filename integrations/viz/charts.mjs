// Optional, framework-neutral chart rendering. No dependency or DOM access.
// SVG output is escaped; Mermaid is a separately supplied trusted renderer.
const types = new Set(['bar','horizontal-bar','line','area','scatter','donut','pie','waterfall']);
const escape = value => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const number = n => Number(n.toFixed(3));
const truncateLabel = (label, limit) => Array.from(label).slice(0, limit).join('');
const color = i => 'var(--syn-chart-'+(i%4+1)+', '+['#3261b8','#8055b5','#198060','#b96916'][i%4]+')';
const text = (x,y,label,anchor='middle') => '<text x="'+number(x)+'" y="'+number(y)+'" text-anchor="'+anchor+'" fill="var(--syn-text, currentColor)" font-size="12">'+escape(label)+'</text>';
// SVG textLength constrains long labels to the available axis gutter. Never
// truncate digits. Approximate compact ticks are marked and retain exact titles.
const fittedText = (x,y,label,anchor,width) => text(x,y,label,anchor).replace('font-size="12"','font-size="12" textLength="'+width+'" lengthAdjust="spacingAndGlyphs"');
function numericText(x,y,value,anchor='middle',width=100,exact=false) {
  const raw=String(value),scientific=value.toExponential();
  let label=exact?raw:scientific.length<raw.length?scientific:raw;
  if(!exact&&label.length*8>width) {
    const rounded=Number(value.toPrecision(4));
    const decimal=String(rounded),exp=rounded.toExponential();
    label=(rounded===value?'':'≈')+(exp.length<decimal.length?exp:decimal);
  }
  const tag=label.length*8>width?fittedText(x,y,label,anchor,width):text(x,y,label,anchor);
  return label===raw?tag:tag.replace('>'+escape(label)+'</text>','><title>'+escape(raw)+'</title>'+escape(label)+'</text>');
}
const point = (x,y) => number(x)+','+number(y);
const line = (x1,y1,x2,y2) => '<line x1="'+number(x1)+'" y1="'+number(y1)+'" x2="'+number(x2)+'" y2="'+number(y2)+'" stroke="var(--syn-chart-grid, #909090)" stroke-width="1"/>';
const rect = (x,y,w,h,fill) => '<rect x="'+number(x)+'" y="'+number(y)+'" width="'+number(w)+'" height="'+number(h)+'" fill="'+fill+'"/>';
const xmlText = value => /^[\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]*$/u.test(value);
const labelValid = (value, limit=100) => typeof value==='string' && value.trim() && xmlText(value) && value.length<=limit;
const valueValid = value => typeof value==='number' && Number.isFinite(value) && Math.abs(value)<=1e12;
const isPart = type => type==='donut'||type==='pie';
const svg = (title,description,body,height=320) =>
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 '+height+'" role="img" style="max-width:100%;height:auto;font-family:var(--syn-font-ui,system-ui)"><title>'+escape(title)+'</title><desc>'+escape(description)+'</desc>'+body+'</svg>';
const titledRect = (x,y,w,h,fill,description) => rect(x,y,w,h,fill).replace('/>',()=>'><title>'+escape(description)+'</title></rect>');
const day = 86400000;
const idValid = value => typeof value==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(value);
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
    if(task.id!==undefined&&!idValid(task.id)) throw new TypeError('Invalid Gantt ID');
    if(task.dependsOn!==undefined&&(!Array.isArray(task.dependsOn)||task.dependsOn.length>10||
      !Array.from(task.dependsOn).every(idValid)||new Set(task.dependsOn).size!==task.dependsOn.length)) throw new TypeError('Invalid Gantt dependencies');
    return {...task,startDay:start,endDay:end};
  });
  const ids=new Map();
  for(const [i,t] of tasks.entries()) if(t.id!==undefined) {
    if(ids.has(t.id)) throw new TypeError('Duplicate Gantt ID');
    ids.set(t.id,i);
  }
  const visited=new Set(),active=new Set();
  function visit(i) {
    if(active.has(i)) throw new TypeError('Cyclic Gantt dependencies');
    if(visited.has(i)) return;
    active.add(i);
    for(const id of tasks[i].dependsOn??[]) {
      if(!ids.has(id)) throw new TypeError('Unknown Gantt dependency');
      visit(ids.get(id));
    }
    active.delete(i);visited.add(i);
  }
  tasks.forEach((_,i)=>visit(i));
  const min=Math.min(...tasks.map(t=>t.startDay)),max=Math.max(...tasks.map(t=>t.endDay));
  const left=168,right=600,top=54,step=36,height=top+tasks.length*step+18;
  const x=d=>max===min?(left+right)/2:left+(d-min)/(max-min)*(right-left);
  let body=text(320,23,title);
  // Generate date ticks using integer day offsets; endpoints remain visible.
  const count=Math.min(5,max-min+1);
  const days=count===1?[min]:Array.from({length:count},(_,i)=>min+Math.round(i*(max-min)/(count-1)));
  for(const d of days) {
    body+=line(x(d),42,x(d),height-18)+fittedText(x(d),39,new Date(d*day).toISOString().slice(0,10),'middle',54);
  }
  const descriptions=[];
  for(const [i,t] of tasks.entries()) for(const id of t.dependsOn??[]) {
    const j=ids.get(id),source=tasks[j],sy=top+j*step+12,ty=top+i*step+12;
    const sx=x(source.endDay)+(source.startDay===source.endDay?9:0),tx=x(t.startDay)-(t.startDay===t.endDay?9:0);
    const lane=Math.min(624,Math.max(sx+8,tx-12)),entry=tx-7,mid=ty+(ty>sy?-16:16);
    body+='<polyline points="'+[point(sx,sy),point(lane,sy),point(lane,mid),point(entry,mid),point(entry,ty),point(tx,ty)].join(' ')+'" fill="none" stroke="var(--syn-text, currentColor)" stroke-width="1.2" stroke-dasharray="3 2"><title>'+escape(t.label+' depends on '+source.label)+'</title></polyline>'+
      '<polygon points="'+[point(tx,ty),point(tx-5,ty-3),point(tx-5,ty+3)].join(' ')+'" fill="var(--syn-text, currentColor)"/>';
  }
  for(const [i,t] of tasks.entries()) {
    const y=top+i*step, start=x(t.startDay),end=x(t.endDay);
    const description=t.label+': '+t.start+(t.startDay===t.endDay?' (milestone)':' to '+t.end)+(t.progress===undefined?'':' ('+t.progress+'% complete)')+((t.dependsOn??[]).length?', depends on '+t.dependsOn.map(id=>tasks[ids.get(id)].label).join(', '):'');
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
  }
  // Four intervals at most, with the final endpoint always present. Exact
  // boundaries are important when a narrow range sits on a large baseline.
  const tickIntervals=Math.min(4,count);
  const tickBins=Array.from({length:tickIntervals+1},(_,i)=>Math.round(i*count/tickIntervals));
  const tickWidth=Math.min(88,Math.floor(Math.min(...tickBins.slice(1).map((bin,i)=>(bin-tickBins[i])*step))*.65));
  if(min===max) body+=numericText((left+right)/2,290,min,'middle',88,true);
  else for(const [i,bin] of tickBins.entries()) {
    body+=numericText(left+bin*step,290,boundary(bin),i===0?'start':i===tickIntervals?'end':'middle',tickWidth,true);
  }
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
  let body=text(320,23,title)+line(left,y(0),right,y(0))+numericText(left-8,top+5,high,'end',52,Number(high.toPrecision(4))===Number(low.toPrecision(4)))+numericText(left-8,bottom,low,'end',52,Number(high.toPrecision(4))===Number(low.toPrecision(4)));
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
const boundedData = (data,limit=100) => Array.isArray(data)&&data.length>0&&data.length<=limit;
const validPoints = (data,keys,limit=100) => boundedData(data,limit)&&
  Array.from(data).every(d=>d&&labelValid(d.label)&&keys.every(k=>valueValid(d[k])));
const markLine = (x1,y1,x2,y2) => line(x1,y1,x2,y2).replace('var(--syn-chart-grid, #909090)','var(--syn-text, currentColor)');
const dash = i => ['', '6 4', '2 3', '9 3 2 3'][i];
const dashAttr = i => i?' stroke-dasharray="'+dash(i)+'"':'';
const seriesDescription = (series,data) => data.map(d=>d.label+': '+series.map((s,i)=>s+' '+d.values[i]).join(', ')).join('; ');
const seriesLegend = series => series.map((s,i)=>'<line x1="'+(18+i*155)+'" y1="294" x2="'+(30+i*155)+'" y2="294" stroke="'+color(i)+'" stroke-width="2"'+dashAttr(i)+'/>'+text(34+i*155,298,truncateLabel(s,14),'start')).join('');
function renderRange({type,title,data}) {
  const box=type==='box-plot',keys=box?['min','q1','median','q3','max']:['low','open','close','high'];
  if(!labelValid(title,200)||!validPoints(data,keys,40)||
     data.some(d=>box?d.min>d.q1||d.q1>d.median||d.median>d.q3||d.q3>d.max:d.low>Math.min(d.open,d.close)||d.high<Math.max(d.open,d.close))) throw new TypeError('Invalid range chart specification');
  const low=Math.min(...data.map(d=>d[keys[0]])),high=Math.max(...data.map(d=>d[keys.at(-1)]));
  const left=72,right=608,top=48,bottom=264,step=(right-left)/data.length;
  const y=v=>high===low?(top+bottom)/2:bottom-(v-low)/(high-low)*(bottom-top);
  let body=text(320,23,title)+line(left,bottom,right,bottom)+numericText(left-8,top+5,high,'end',52,Number(high.toPrecision(4))===Number(low.toPrecision(4)))+numericText(left-8,bottom,low,'end',52,Number(high.toPrecision(4))===Number(low.toPrecision(4)));
  const descriptions=[];
  for(const [i,d] of data.entries()) {
    const x=left+(i+.5)*step,w=Math.min(36,step*.6);
    const description=box?d.label+': min '+d.min+', Q1 '+d.q1+', median '+d.median+', Q3 '+d.q3+', max '+d.max:d.label+': open '+d.open+', high '+d.high+', low '+d.low+', close '+d.close;
    descriptions.push(description);
    body+='<g><title>'+escape(description)+'</title>'+markLine(x,y(d[keys[0]]),x,y(d[keys.at(-1)]));
    if(box) {
      body+=markLine(x-w/4,y(d.min),x+w/4,y(d.min))+markLine(x-w/4,y(d.max),x+w/4,y(d.max));
      body+=rect(x-w/2,y(d.q3),w,y(d.q1)-y(d.q3),color(0)).replace('/>',' fill-opacity=".3" stroke="var(--syn-text, currentColor)"/>');
      body+=markLine(x-w/2,y(d.median),x+w/2,y(d.median));
    } else {
      const falling=d.close<d.open,bodyTop=y(Math.max(d.open,d.close)),bodyHeight=Math.abs(y(d.open)-y(d.close));
      if(bodyHeight===0) body+=markLine(x-w/2,bodyTop,x+w/2,bodyTop);
      else body+=rect(x-w/2,bodyTop,w,bodyHeight,color(falling?3:2)).replace('/>',' stroke="var(--syn-text, currentColor)"'+(falling?' fill-opacity=".25" stroke-dasharray="3 2"':'')+'/>');
    }
    body+='</g>';
    if(i%Math.ceil(data.length/8)===0) body+=text(x,288,truncateLabel(d.label,10));
  }
  return svg(title,descriptions.join('; '),body);
}
function renderTreemap({title,data}) {
  if(!labelValid(title,200)||!validPoints(data,['value'],40)||data.some(d=>d.value<0)||!data.some(d=>d.value>0)) throw new TypeError('Invalid treemap specification');
  const items=data.map((d,i)=>({...d,i})).filter(d=>d.value>0).sort((a,b)=>b.value-a.value||a.i-b.i);
  function partition(entries,x,y,w,h) {
    if(entries.length===1) {
      const d=entries[0],description=d.label+': '+d.value;
      let tile=titledRect(x,y,w,h,color(d.i),description).replace('><title>',' stroke="var(--syn-bg, #fff)" stroke-width="1"><title>');
      if(w>=72&&h>=30) {
        const label=truncateLabel(d.label,Math.min(24,Math.floor((w-12)/9)));
        tile+='<text x="'+number(x+6)+'" y="'+number(y+16)+'" fill="var(--syn-text, currentColor)" stroke="var(--syn-surface, #fff)" stroke-width="3" paint-order="stroke" font-size="12">'+escape(label)+'</text>';
      }
      return tile;
    }
    const total=entries.reduce((a,d)=>a+d.value,0);
    let k=1,sum=entries[0].value;
    while(k<entries.length-1&&Math.abs(sum+entries[k].value-total/2)<Math.abs(sum-total/2)) sum+=entries[k++].value;
    const fraction=sum/total,first=entries.slice(0,k),second=entries.slice(k);
    return w>=h?partition(first,x,y,w*fraction,h)+partition(second,x+w*fraction,y,w*(1-fraction),h):
      partition(first,x,y,w,h*fraction)+partition(second,x,y+h*fraction,w,h*(1-fraction));
  }
  return svg(title,data.map(d=>d.label+': '+d.value).join('; '),text(320,23,title)+partition(items,40,42,560,246));
}
function renderFunnel({title,data}) {
  if(!labelValid(title,200)||!validPoints(data,['value'],20)||data[0].value<=0||data.some((d,i)=>d.value<0||(i>0&&d.value>data[i-1].value))) throw new TypeError('Invalid funnel specification');
  const height=64+data.length*34;
  let body=text(320,23,title);
  const descriptions=data.map((d,i)=>{
    const width=440*d.value/data[0].value,pct=number(d.value/data[0].value*100),y=42+i*34;
    const description=d.label+': '+d.value+' ('+pct+'% of first stage)';
    body+=titledRect(390-width/2,y,width,24,color(0),description)+text(158,y+16,truncateLabel(d.label,18),'end');
    if(width>=75) body+=text(390,y+16,pct+'%').replace('font-size=','stroke="var(--syn-surface, #fff)" stroke-width="3" paint-order="stroke" font-size=');
    if(width<75) body+=text(390+width/2+6,y+16,pct+'%','start');
    return description;
  });
  return svg(title,descriptions.join('; '),body,height);
}
function renderBubble({title,data}) {
  if(!labelValid(title,200)||!validPoints(data,['x','y','size'])||data.some(d=>d.size<0)||!data.some(d=>d.size>0)) throw new TypeError('Invalid bubble specification');
  const xMin=Math.min(...data.map(d=>d.x)),xMax=Math.max(...data.map(d=>d.x)),
    yMin=Math.min(...data.map(d=>d.y)),yMax=Math.max(...data.map(d=>d.y)),sizeMax=Math.max(...data.map(d=>d.size));
  const x=d=>xMin===xMax?340:92+(d-xMin)/(xMax-xMin)*492;
  const y=d=>yMin===yMax?150:240-(d-yMin)/(yMax-yMin)*166;
  const description=d=>d.label+': x '+d.x+', y '+d.y+', size '+d.size;
  let body=text(320,23,title)+line(64,268,612,268)+line(64,46,64,268)+numericText(x(xMin),292,xMin,'middle',120,true)+(xMin===xMax?'':numericText(x(xMax),292,xMax,'middle',100,true))+numericText(56,y(yMax)+4,yMax,'end',52,true)+(yMin===yMax?'':numericText(56,y(yMin)+4,yMin,'end',52,true))+text(340,310,'X')+text(22,38,'Y');
  for(const d of [...data].sort((a,b)=>b.size-a.size)) {
    if(d.size===0) continue;
    body+='<circle cx="'+number(x(d.x))+'" cy="'+number(y(d.y))+'" r="'+number(24*Math.sqrt(d.size/sizeMax))+'" fill="'+color(0)+'" fill-opacity=".55" stroke="var(--syn-text, currentColor)"><title>'+escape(description(d))+'</title></circle>';
  }
  return svg(title,data.map(description).join('; '),body);
}
function renderTrend({type,title,series,data,max}) {
  const radar=type==='radar',area=type==='multi-area';
  if(!labelValid(title,200)||!Array.isArray(series)||series.length<2||series.length>4||!Array.from(series).every(s=>labelValid(s))||new Set(series).size!==series.length||
     !boundedData(data,radar?12:20)||(radar&&data.length<3)||!Array.from(data).every(d=>d&&labelValid(d.label)&&Array.isArray(d.values)&&d.values.length===series.length&&Array.from(d.values).every(v=>valueValid(v)&&(!radar||v>=0)))) throw new TypeError('Invalid trend specification');
  const all=data.flatMap(d=>d.values),low=Math.min(0,...all),high=Math.max(0,...all);
  let body=text(320,23,title),description=seriesDescription(series,data);
  if(radar) {
    if(!valueValid(max)||max<=0||high>max) throw new TypeError('Invalid radar scale');
    const cx=320,centerY=150,r=98;
    const coord=(i,f)=>[cx+r*f*Math.sin(i*2*Math.PI/data.length),centerY-r*f*Math.cos(i*2*Math.PI/data.length)];
    for(const level of [.25,.5,.75,1]) body+='<polygon points="'+data.map((_,i)=>point(...coord(i,level))).join(' ')+'" fill="none" stroke="var(--syn-chart-grid, #909090)"/>';
    for(const [i,d] of data.entries()) {
      const [ax,ay]=coord(i,1),[lx,ly]=coord(i,1.21);
      body+=line(cx,centerY,ax,ay)+text(lx,ly+4,truncateLabel(d.label,12),lx>cx+1?'start':lx<cx-1?'end':'middle');
    }
    for(const [j] of series.entries()) body+='<polygon points="'+data.map((d,i)=>point(...coord(i,d.values[j]/max))).join(' ')+'" fill="'+color(j)+'" fill-opacity=".12" stroke="'+color(j)+'" stroke-width="2"'+dashAttr(j)+'/>';
    body+=text(490,40,'0–'+max);
    description='Scale: 0 to '+max+'; '+description;
  } else {
    const left=72,right=608,top=42,bottom=248,span=high-low||1,step=(right-left)/data.length;
    const x=i=>left+(i+.5)*step,y=v=>bottom-(v-low)/span*(bottom-top);
    body+=line(left,y(0),right,y(0))+numericText(left-8,top+5,high,'end',52,Number(high.toPrecision(4))===Number(low.toPrecision(4)))+numericText(left-8,bottom,low,'end',52,Number(high.toPrecision(4))===Number(low.toPrecision(4)));
    for(const [j,s] of series.entries()) {
      const coords=data.map((d,i)=>point(x(i),y(d.values[j])));
      if(area) body+='<polygon points="'+point(x(0),y(0))+' '+coords.join(' ')+' '+point(x(data.length-1),y(0))+'" fill="'+color(j)+'" fill-opacity=".15"/>';
      body+='<polyline points="'+coords.join(' ')+'" fill="none" stroke="'+color(j)+'" stroke-width="2.5"'+dashAttr(j)+'/>';
      for(const [i,d] of data.entries()) body+='<circle cx="'+number(x(i))+'" cy="'+number(y(d.values[j]))+'" r="3.5" fill="'+color(j)+'"><title>'+escape(d.label+' / '+s+': '+d.values[j])+'</title></circle>';
    }
    for(const [i,d] of data.entries()) if(i%Math.ceil(data.length/8)===0) body+=text(x(i),270,truncateLabel(d.label,10));
  }
  return svg(title,description,body+seriesLegend(series));
}
function renderSankey({title,nodes,links}) {
  if(!labelValid(title,200)||!boundedData(nodes,24)||nodes.length<2||!boundedData(links,60)||
     !Array.from(nodes).every(n=>n&&idValid(n.id)&&labelValid(n.label))||new Set(nodes.map(n=>n.id)).size!==nodes.length) throw new TypeError('Invalid Sankey nodes');
  const byId=new Map(nodes.map((n,i)=>[n.id,{...n,i,rank:0,incoming:[],outgoing:[],inTotal:0,outTotal:0}]));
  const pairs=new Set();
  for(const l of links) {
    if(!l||!byId.has(l.source)||!byId.has(l.target)||l.source===l.target||!valueValid(l.value)||l.value<=0) throw new TypeError('Invalid Sankey link');
    const key=l.source+'|'+l.target;
    if(pairs.has(key)) throw new TypeError('Duplicate Sankey link');
    pairs.add(key);
    const source=byId.get(l.source),target=byId.get(l.target),edge={source,target,value:l.value};
    source.outgoing.push(edge);target.incoming.push(edge);source.outTotal+=l.value;target.inTotal+=l.value;
  }
  const all=[...byId.values()];
  if(all.some(n=>!n.incoming.length&&!n.outgoing.length)) throw new TypeError('Isolated Sankey node');
  const queue=all.filter(n=>!n.incoming.length),indegree=new Map(all.map(n=>[n.id,n.incoming.length]));
  let visited=0;
  for(let i=0;i<queue.length;i++) {
    const n=queue[i];visited++;
    for(const edge of n.outgoing) {
      const t=edge.target;
      t.rank=Math.max(t.rank,n.rank+1);
      const count=indegree.get(t.id)-1;indegree.set(t.id,count);
      if(count===0) queue.push(t);
    }
  }
  if(visited!==all.length) throw new TypeError('Cyclic Sankey links');
  const depth=Math.max(...all.map(n=>n.rank));
  if(depth>7) throw new TypeError('Sankey supports at most eight stages');
  const columns=Array.from({length:depth+1},(_,rank)=>all.filter(n=>n.rank===rank));
  const height=Math.max(320,...columns.map(c=>c.length*24+70)),gap=12,plot=height-70;
  // Normalize by the largest edge before converting weights to pixels. This
  // keeps the scale finite even for subnormal but positive input weights.
  const unit=Math.max(...links.map(l=>l.value));
  for(const n of all) {
    n.inWeight=n.incoming.reduce((sum,l)=>sum+l.value/unit,0);
    n.outWeight=n.outgoing.reduce((sum,l)=>sum+l.value/unit,0);
    n.flow=Math.max(n.inWeight,n.outWeight);
  }
  const scale=Math.min(...columns.map(c=>(plot-gap*(c.length-1))/c.reduce((sum,n)=>sum+n.flow,0)));
  for(const [rank,column] of columns.entries()) {
    const used=column.reduce((sum,n)=>sum+n.flow*scale,0)+gap*(column.length-1);
    let y=40+(plot-used)/2;
    for(const n of column) {
      n.x=68+rank*492/depth;n.y=y;n.h=n.flow*scale;
      n.inOffset=(n.h-n.inWeight*scale)/2;n.outOffset=(n.h-n.outWeight*scale)/2;
      y+=n.h+gap;
    }
  }
  let body=text(320,23,title);
  const descriptions=[];
  for(const source of all) for(const edge of source.outgoing) {
    const target=edge.target,width=edge.value/unit*scale,x1=source.x+12,x2=target.x,
      y1=source.y+source.outOffset+width/2,y2=target.y+target.inOffset+width/2,mid=(x1+x2)/2;
    source.outOffset+=width;target.inOffset+=width;
    const description=source.label+' → '+target.label+': '+edge.value;
    descriptions.push(description);
    body+='<path d="M'+point(x1,y1)+' C'+point(mid,y1)+' '+point(mid,y2)+' '+point(x2,y2)+'" fill="none" stroke="'+color(source.i)+'" stroke-width="'+number(width)+'" stroke-opacity=".5"><title>'+escape(description)+'</title></path>';
  }
  for(const n of all) {
    body+=titledRect(n.x,n.y,12,n.h,color(n.i),n.label+': in '+n.inTotal+', out '+n.outTotal);
    body+=text(n.rank===depth?n.x-6:n.x+18,n.y+n.h/2+4,truncateLabel(n.label,14),n.rank===depth?'end':'start').replace('font-size=','stroke="var(--syn-surface, #fff)" stroke-width="3" paint-order="stroke" font-size=');
  }
  return svg(title,descriptions.join('; '),body,height);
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
  if(spec?.type==='box-plot'||spec?.type==='candlestick') return renderRange(spec);
  if(spec?.type==='treemap') return renderTreemap(spec);
  if(spec?.type==='funnel') return renderFunnel(spec);
  if(spec?.type==='bubble') return renderBubble(spec);
  if(spec?.type==='multi-line'||spec?.type==='multi-area'||spec?.type==='radar') return renderTrend(spec);
  if(spec?.type==='sankey') return renderSankey(spec);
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
      const sweep=(d.value/total)*(2*Math.PI),next=angle+sweep;
      const label='<title>'+escape(d.label+': '+d.value)+'</title>';
      if(d.value===total) body+='<circle cx="320" cy="153" r="105" fill="'+color(i)+'">'+label+'</circle>';
      else {
        const at=a=>point(320+105*Math.cos(a),153+105*Math.sin(a));
        // Split large sectors so even rounded coincident start/end points
        // retain the dominant arc. Subpixel sectors may remain invisible.
        const arc=a=>' A105,105 0 0,1 '+at(a);
        body+='<path d="M320,153 L'+at(angle)+(sweep>Math.PI?arc(angle+sweep/2):'')+arc(next)+' Z" fill="'+color(i)+'">'+label+'</path>';
      }
      angle=next;
    }
    if(data.length<=4) for(const [i,d] of data.entries()) body+=rect(18+i*155,283,10,10,color(i))+text(32+i*155,293,truncateLabel(d.label,14),'start');
  } else if(type==='waterfall') {
    const step=(right-left)/data.length;
    body+=line(left,y(0),right,y(0))+numericText(left-8,top+5,high,'end',52,Number(high.toPrecision(4))===Number(low.toPrecision(4)))+numericText(left-8,bottom,low,'end',52,Number(high.toPrecision(4))===Number(low.toPrecision(4)));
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
    body+=numericText(left,290,low,'start')+numericText(right,290,high,'end');
  } else {
    const step=(right-left)/data.length;
    const numericX=type==='scatter' && data[0].x!==undefined;
    const xMin=numericX?Math.min(...data.map(d=>d.x)):0, xMax=numericX?Math.max(...data.map(d=>d.x)):1;
    const px=i=>numericX?(xMin===xMax?(left+right)/2:left+(data[i].x-xMin)/(xMax-xMin)*(right-left)):left+(i+.5)*step;
    body+=line(left,y(0),right,y(0));
    body+=numericText(left-8,top+5,high,'end',52)+numericText(left-8,bottom,low,'end',52);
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
    if(numericX) body+=numericText(left,290,xMin,'start',120,true)+numericText(right,290,xMax,'end',120,true);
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
