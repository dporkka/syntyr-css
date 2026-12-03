import {renderChart, diagramExamples} from '../integrations/viz/charts.mjs';
const limit=50000;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const numeric=s=>{
  if(typeof s!=='string'||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(s.trim())) throw Error('Expected a decimal number.');
  return Number(s);
};
function csvRows(source) {
  const rows=[]; let row=[],field='',quoted=false,closed=false;
  const push=()=>{row.push(field);field='';closed=false};
  const end=()=>{push();rows.push(row);row=[]};
  for(let i=0;i<source.length;i++){
    const c=source[i];
    if(quoted){
      if(c==='"'){if(source[i+1]==='"'){field+='"';i++}else{quoted=false;closed=true}}
      else field+=c;
    }else if(c===',' ){push()}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&source[i+1]==='\n')i++;end()}
    else if(closed)throw Error('Unexpected characters after closing quote.');
    else if(c==='"'){if(field)throw Error('Unexpected quote.');quoted=true}
    else field+=c;
  }
  if(quoted)throw Error('Unclosed CSV quote.');
  if(row.length||field||closed)end();
  return rows;
}
export function parseData(source,format){
  if(typeof source!=='string'||source.length>limit)throw Error('Data is limited to 50,000 characters.');
  let data;
  if(format==='json')data=JSON.parse(source);
  else if(format==='csv'){
    const [header,...rows]=csvRows(source.replace(/^\uFEFF/,''));
    if(!header||!['label,value','label,value,x'].includes(header.join(',')))throw Error('CSV header must be label,value or label,value,x.');
    data=rows.map(row=>{
      if(row.length!==header.length)throw Error('CSV row does not match its header.');
      return {label:row[0],value:numeric(row[1]),...(header.length===3?{x:numeric(row[2])}:{})};
    });
  }else throw Error('Unknown data format.');
  if(!Array.isArray(data)||data.length<1||data.length>100)throw Error('Provide 1–100 data points.');
  return data.map(d=>{
    if(!d||typeof d.label!=='string'||!d.label.trim()||d.label.length>100||typeof d.value!=='number'||!Number.isFinite(d.value)||Math.abs(d.value)>1e12||
      (Object.hasOwn(d,'x')&&(typeof d.x!=='number'||!Number.isFinite(d.x)||Math.abs(d.x)>1e12)))throw Error('Each point needs a label and finite numeric value; optional x must be numeric.');
    return {label:d.label,value:d.value,...(Object.hasOwn(d,'x')?{x:d.x}:{})};
  });
}
const palettes=Object.freeze({
  light:['#172033','#cbd5e1','#3158b2','#8055b5','#198060','#b96916'],
  dark:['#f1f5f9','#475569','#83a9ff','#c4a2ff','#6ee7b7','#fbbf24']
});
export function buildExport(spec,theme){
  if(!Object.hasOwn(palettes,theme))throw Error('Select a supported theme.');
  const [text,grid,...series]=palettes[theme];
  const svg=renderChart(spec).replace(/(fill|stroke)="var\(--syn-(text|chart-grid|chart-[1-4]), [^"]+\)"/g,(_,attr,token)=>attr+'="'+(token==='text'?text:token==='chart-grid'?grid:series[Number(token.slice(-1))-1])+'"')
    .replace('font-family:var(--syn-font-ui,system-ui)','font-family:system-ui');
  const hasX=spec.type==='scatter'&&spec.data.every(d=>d.x!==undefined);
  const table='<table><caption>'+esc(spec.title)+' — data</caption><thead><tr><th scope="col">Label</th><th scope="col">Value</th>'+(hasX?'<th scope="col">X</th>':'')+'</tr></thead><tbody>'+spec.data.map(d=>'<tr><th scope="row">'+esc(d.label)+'</th><td>'+esc(d.value)+'</td>'+(hasX?'<td>'+esc(d.x)+'</td>':'')+'</tr>').join('')+'</tbody></table>';
  // Fixed palette and opaque background travel with the standalone export.
  const portable=svg.replace('role="img" style="','role="img" style="background:'+ (theme==='dark'?'#111827':'#ffffff')+';');
  return {svg:portable,html:'<figure><figcaption>'+esc(spec.title)+'</figcaption>'+portable+table+'</figure>'};
}
export function selectDiagram(name){
  if(!Object.hasOwn(diagramExamples,name))throw Error('Unknown diagram template.');
  return diagramExamples[name];
}
