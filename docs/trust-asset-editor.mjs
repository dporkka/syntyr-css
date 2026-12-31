import {assets} from '../assets/trust/editor-data.mjs';
import {renderBadge,rasterSize,renderTrustBar} from './trust-asset-model.mjs';
import {localizedLabel} from './trust-collections.mjs';
const $=id=>document.getElementById(id);
const root=$('asset-editor'), template=$('edit-template'), label=$('edit-label'), theme=$('edit-theme'), shape=$('edit-shape'), accent=$('edit-accent'), status=$('edit-status'), preview=$('edit-preview'), code=$('edit-code'), bar=$('bar-code');
const imageURL=svg=>"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
const opts=new Map(assets.map(a=>[a.id,a]));
for(const a of assets) {
 const o=new Option(a.label,a.id); template.add(o);
 const wrap=document.createElement('label'), input=document.createElement('input');
 input.type='checkbox'; input.value=a.id; input.checked=['credit-card','secure-checkout'].includes(a.id);
 wrap.append(input,document.createTextNode(' '+a.label)); $('bar-choices').append(wrap);
}
function update() {
 try {
  const svg=renderBadge({id:template.value,label:label.value,shape:shape.value,theme:theme.value,accent:accent.value});
  code.value=svg;
  preview.src=imageURL(svg);
  $('edit-condition').textContent=opts.get(template.value).condition;
  status.textContent='';
  bar.value=renderTrustBar([...$('bar-choices').querySelectorAll(':checked')].map(n=>n.value),theme.value);
  root.querySelectorAll('[data-export],#edit-copy').forEach(b=>b.disabled=false);
 } catch(e) {
  status.textContent=e.message; code.value='';
  preview.removeAttribute('src'); root.querySelectorAll('[data-export],#edit-copy').forEach(b=>b.disabled=true);
 }
}
async function copy(field) {
 try {await navigator.clipboard.writeText(field.value);status.textContent='Copied.';}
 catch {field.focus();field.select();status.textContent='Text selected. Copy using your keyboard or device menu.';}
}
function save(blob,ext) {
 const url=URL.createObjectURL(blob), a=document.createElement('a');
 a.href=url;a.download='syntyr-'+template.value+'.'+ext; a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function download(format) {
 try {
  const svg=code.value;if(!svg) throw Error('Enter a valid label.');
  const source=new Blob([svg],{type:'image/svg+xml'});
  if(format==='svg') {save(source,'svg');return;}
  {
   const img=new Image();img.src=imageURL(svg);await img.decode();
   const [w,h]=rasterSize(img.naturalWidth,img.naturalHeight,Number($('edit-scale').value));
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   canvas.getContext('2d').drawImage(img,0,0,w,h);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/'+format));
   if(!blob||blob.type!=='image/'+format) throw Error('This browser does not support '+format.toUpperCase()+' export.');
   save(blob,format);
  }
 } catch(e) {status.textContent=e.message;}
}
template.addEventListener('change',()=>{label.value=localizedLabel(template.value,$('edit-locale').value);update();});
$('edit-locale').addEventListener('change',()=>{label.value=localizedLabel(template.value,$('edit-locale').value);update();});
theme.addEventListener('change',()=>{accent.value=({light:'#334155',dark:'#e2e8f0',mono:'#111111'})[theme.value];update();});
for(const el of [label,shape,accent,$('bar-choices')]) el.addEventListener('input',update);
$('edit-copy').addEventListener('click',()=>copy(code));$('bar-copy').addEventListener('click',()=>copy(bar));
root.querySelectorAll('[data-export]').forEach(b=>b.addEventListener('click',()=>download(b.dataset.export)));
template.value='money-back'; label.value=opts.get(template.value).label; root.hidden=false;update();
