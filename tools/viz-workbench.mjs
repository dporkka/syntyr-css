import {parseData,buildExport,selectDiagram} from './viz-workbench-model.mjs';
const el=id=>document.getElementById(id);
const system=matchMedia('(prefers-color-scheme: dark)');
let current=null;
const sample=[{label:'Jan',value:12},{label:'Feb',value:30},{label:'Mar',value:18},{label:'Apr',value:42}];
const output=()=>current?.[el('export-format').value]??'';
function syncExport(){
  el('chart-code').value=output();
  el('chart-copy').disabled=el('chart-download').disabled=!current;
  el('chart-export-status').textContent='';
}
function render(){
  current=null;
  el('chart-preview').replaceChildren();
  el('chart-table').replaceChildren();
  try {
    const spec={type:el('chart-type').value,title:el('chart-title').value,data:parseData(el('chart-data').value,el('data-format').value)};
    const selected=el('chart-theme').value;
    current=buildExport(spec,selected==='system'?(system.matches?'dark':'light'):selected);
    // Only the local renderer's escaped, fixed-vocabulary output is inserted.
    const svg=new DOMParser().parseFromString(current.svg,'image/svg+xml');
    if(svg.querySelector('parsererror'))throw Error('Invalid XML in chart data.');
    const fragment=new DOMParser().parseFromString(current.html,'text/html');
    el('chart-preview').append(document.importNode(svg.documentElement,true));
    el('chart-table').append(document.importNode(fragment.querySelector('table'),true));
    el('chart-status').textContent=spec.data.length+' points rendered.';
    el('chart-status').dataset.result='pass';
  }catch(error){
    current=null;
    el('chart-status').textContent=error.message;
    el('chart-status').dataset.result='fail';
  }
  syncExport();
}
async function copy(value,field,status){
  try{await navigator.clipboard.writeText(value);el(status).textContent='Copied.'}
  catch{el(field).focus();el(field).select();el(status).textContent='Clipboard unavailable. Copy the selected text manually.'}
}
for(const id of ['chart-title','chart-type','chart-theme','chart-data','data-format'])el(id).addEventListener('input',render);
el('export-format').addEventListener('change',syncExport);
system.addEventListener('change',()=>{if(el('chart-theme').value==='system')render()});
el('chart-sample').addEventListener('click',()=>{
  el('chart-data').value=el('data-format').value==='json'?JSON.stringify(sample,null,2):'label,value\n'+sample.map(d=>d.label+','+d.value).join('\n');
  render();
});
el('chart-copy').addEventListener('click',()=>{if(current)copy(output(),'chart-code','chart-export-status')});
el('chart-download').addEventListener('click',()=>{
  if(!current)return;
  const svg=el('export-format').value==='svg';
  const data=svg?current.svg:'<!doctype html><html lang="en"><meta charset="utf-8"><title>Chart</title>'+current.html+'</html>';
  const url=URL.createObjectURL(new Blob([data],{type:svg?'image/svg+xml':'text/html'}));
  const anchor=document.createElement('a');anchor.href=url;anchor.download=svg?'chart.svg':'chart.html';anchor.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  el('chart-export-status').textContent='Download requested.';
});
function template(){el('diagram-source').value=selectDiagram(el('diagram-type').value);el('diagram-status').textContent='Template loaded.'}
el('diagram-type').addEventListener('change',template);
el('diagram-reset').addEventListener('click',template);
el('diagram-copy').addEventListener('click',()=>copy(el('diagram-source').value,'diagram-source','diagram-status'));
template();render();
