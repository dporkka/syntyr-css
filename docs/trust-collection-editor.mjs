import {localizedLabel,presets,renderSection,renderSprite,collectionEntries,serializeCollection,parseCollection,renderReactCollection,rasterCollectionEntries} from './trust-collections.mjs';
import {createTrustZip,createTrustRasterZip} from './page-builder-zip.mjs';
const $=id=>document.getElementById(id), root=$('collection-tools'), status=$('collection-status'), field=$('collection-html');
const boxes=()=>[...$('bar-choices').querySelectorAll('input[type=checkbox]')];
// Maintain the portable collection's explicit order independently of DOM order.
let orderedIds=boxes().filter(n=>n.checked).map(n=>n.value);
function selectedIds(){
 const checked=boxes().filter(n=>n.checked).map(n=>n.value);
 orderedIds=orderedIds.filter(id=>checked.includes(id));
 for(const id of checked)if(!orderedIds.includes(id))orderedIds.push(id);
 return [...orderedIds];
}
const snapshot=()=>({ids:selectedIds(),locale:$('edit-locale').value,theme:$('edit-theme').value,shape:$('edit-shape').value,layout:$('collection-layout').value});
function select(ids){orderedIds=[...ids];for(const b of boxes())b.checked=ids.includes(b.value);$('bar-choices').dispatchEvent(new Event('input',{bubbles:true}));}
function update(){
 try{field.value=renderSection(snapshot());status.textContent='';root.querySelectorAll('.asset-actions button').forEach(b=>b.disabled=false);}
 catch(e){field.value='';status.textContent=e.message;root.querySelectorAll('.asset-actions button').forEach(b=>b.disabled=true);}
}
function save(content,name,type){const u=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function action(id,fn){$(id).addEventListener('click',async()=>{try{await fn();}catch(e){status.textContent=e.message;}});}
action('collection-copy',async()=>{try{await navigator.clipboard.writeText(field.value);status.textContent='Copied.';}catch{field.focus();field.select();status.textContent='Text selected.';}});
action('collection-zip',async()=>{const entries=collectionEntries(snapshot());const response=await fetch('../LICENSE');if(!response.ok)throw Error('License unavailable; ZIP not exported');entries.push({name:'LICENSE',content:await response.text()});save(createTrustZip(entries),'syntyr-trust-collection.zip','application/zip');});
action('collection-sprite',()=>save(renderSprite(snapshot()),'syntyr-trust-sprite.svg','image/svg+xml'));
action('collection-json',()=>save(serializeCollection(snapshot()),'syntyr-trust-collection.json','application/json'));
async function license(){
 const response=await fetch('../LICENSE');
 if(!response.ok)throw Error('License unavailable; export cancelled');
 return response.text();
}
async function convertRaster(svg,format,w,h){
 const image=new Image();
 image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 await image.decode();
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 canvas.getContext('2d').drawImage(image,0,0,w,h);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/'+format));
 if(!blob||blob.type!=='image/'+format)throw Error('This browser does not support '+format.toUpperCase()+' export.');
 return new Uint8Array(await blob.arrayBuffer());
}
let exporting=false;
async function batch(format){
 if(exporting)throw Error('An export is already running');
 const selected=snapshot(),scale=Number($('edit-scale').value);
 exporting=true;
 try{
  const entries=await rasterCollectionEntries(selected,format,scale,convertRaster);
  entries.push({name:'LICENSE',content:await license()});
  save(createTrustRasterZip(entries),'syntyr-trust-'+format+'.zip','application/zip');
  status.textContent='Raster collection exported.';
 }finally{exporting=false;}
}
action('collection-png',()=>batch('png'));
action('collection-webp',()=>batch('webp'));
async function reactExport(typescript){
 const source=renderReactCollection(snapshot(),{typescript});
 const notice=(await license()).replaceAll('*/','* /');
 save('/*\n'+notice+'\n*/\n'+source,'TrustCollection.'+(typescript?'tsx':'jsx'),'text/plain');
}
action('collection-jsx',()=>reactExport(false));
action('collection-tsx',()=>reactExport(true));
action('collection-preset',()=>select(presets[$('collection-layout').value]));
$('collection-import').addEventListener('change',async e=>{
 try{const f=e.target.files[0];if(!f)return;if(f.size>8192)throw Error('Collection file too large');
 const s=parseCollection(await f.text());
 for(const [id,value] of [['edit-locale',s.locale],['edit-theme',s.theme],['edit-shape',s.shape],['collection-layout',s.layout]]){$(id).value=value;$(id).dispatchEvent(new Event(id==='edit-shape'?'input':'change',{bubbles:true}));}
 select(s.ids);status.textContent='Collection restored.';
 }catch(err){status.textContent=err.message;}finally{e.target.value='';}
});
for(const id of ['edit-locale','edit-theme','collection-layout'])$(id).addEventListener('change',update);
for(const id of ['edit-shape','bar-choices'])$(id).addEventListener('input',update);
root.hidden=false;update();
