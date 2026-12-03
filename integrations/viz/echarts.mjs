// Renderer-neutral bounded data -> ECharts options. The application supplies
// its own pinned ECharts engine; no engine, network or runtime is required.
const themes=Object.freeze({
 light:{background:'#ffffff',text:'#172033',grid:'#cbd5e1',colors:['#3158b2','#8055b5','#198060','#b96916','#aa3659','#416e86']},
 dark:{background:'#111827',text:'#f1f5f9',grid:'#475569',colors:['#83a9ff','#c4a2ff','#6ee7b7','#fbbf24','#f9a8d4','#7dd3fc']}
});
const label=v=>typeof v==='string'&&v.trim()&&v.length<=100&&/^[\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]+$/u.test(v);
const num=v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1e12;
const bounded=(v,max=100)=>Array.isArray(v)&&v.length>0&&v.length<=max;
const distinct=a=>new Set(a).size===a.length;
const assert=(ok,msg)=>{if(!ok)throw new TypeError(msg)};
export function buildEChartsOption(spec,theme='light'){
  assert(spec&&label(spec.title)&&Object.hasOwn(themes,theme),'Invalid chart title or palette.');
  const palette=themes[theme];
  const option={backgroundColor:palette.background,color:[...palette.colors],textStyle:{color:palette.text,fontFamily:'system-ui'},title:{text:spec.title,left:'center',textStyle:{color:palette.text}},tooltip:{trigger:'item',renderMode:'richText',confine:true},animation:false,aria:{enabled:true}};
  if(spec.type==='grouped-bar'){
    assert(bounded(spec.categories)&&spec.categories.every(label)&&distinct(spec.categories),'Invalid categories.');
    assert(bounded(spec.series,8)&&spec.series.every(s=>s&&label(s.name)&&Array.isArray(s.values)&&s.values.length===spec.categories.length&&s.values.every(num))&&distinct(spec.series.map(s=>s.name)),'Invalid bar series.');
    option.grid={top:80,bottom:50,left:70,right:20,containLabel:true};
    option.legend={top:32,textStyle:{color:palette.text}};
    option.xAxis={type:'category',data:[...spec.categories],axisLabel:{color:palette.text}};
    option.yAxis={type:'value',axisLabel:{color:palette.text},splitLine:{lineStyle:{color:palette.grid}}};
    option.series=spec.series.map(s=>({name:s.name,type:'bar',data:[...s.values]}));
  }else if(spec.type==='funnel'||spec.type==='treemap'){
    assert(bounded(spec.data)&&spec.data.every(d=>d&&label(d.name)&&num(d.value)&&d.value>=0)&&distinct(spec.data.map(d=>d.name))&&spec.data.some(d=>d.value>0),'Invalid composition data.');
    const data=spec.data.map(d=>({name:d.name,value:d.value}));
    option.series=[spec.type==='funnel'?{type:'funnel',data,sort:'none',top:50,bottom:15,left:'10%',width:'80%',label:{color:palette.text}}:{type:'treemap',data,top:45,bottom:10,roam:false,nodeClick:false,breadcrumb:{show:false}}];
  }else if(spec.type==='sankey'){
    assert(bounded(spec.nodes)&&spec.nodes.every(label)&&distinct(spec.nodes),'Invalid flow nodes.');
    const ids=new Set(spec.nodes);
    assert(bounded(spec.links,200)&&spec.links.every(l=>l&&ids.has(l.source)&&ids.has(l.target)&&l.source!==l.target&&num(l.value)&&l.value>0),'Invalid flow links.');
    const seen=new Map(spec.nodes.map(n=>[n,new Set()])),indegree=new Map(spec.nodes.map(n=>[n,0]));
    for(const link of spec.links){assert(!seen.get(link.source).has(link.target),'Duplicate flow link.');seen.get(link.source).add(link.target);indegree.set(link.target,indegree.get(link.target)+1)}
    const queue=spec.nodes.filter(n=>indegree.get(n)===0);
    let visited=0;
    while(queue.length){const n=queue.pop();visited++;for(const child of seen.get(n)){indegree.set(child,indegree.get(child)-1);if(!indegree.get(child))queue.push(child)}}
    assert(visited===spec.nodes.length,'Sankey flow must be acyclic.');
    option.series=[{type:'sankey',top:50,bottom:15,left:20,right:80,data:spec.nodes.map(name=>({name})),links:spec.links.map(l=>({source:l.source,target:l.target,value:l.value})),draggable:false,label:{color:palette.text},lineStyle:{color:'source',opacity:.35}}];
  }else throw new TypeError('Unsupported chart type.');
  return option;
}
