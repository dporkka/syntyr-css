import {localizedLabel,presets,renderSection,renderSprite,collectionEntries,serializeCollection,parseCollection} from './trust-collections.mjs';
import {createTrustZip} from './page-builder-zip.mjs';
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
