import {braillePixels,paintBraille,createHistory,recordHistory,undoHistory,redoHistory,normalizeLayers,exportLayers} from './glyph-layer-model.mjs';
import {copyText} from '../dist/syntyr.copy.mjs';
export function mountGlyphLayers({getDraft,replaceDraft,getSelection,getCurrent,css,announce}){
 const $=id=>document.getElementById('glyph-'+id);
 const field=$('field-grid');let history=createHistory($('frames').value),stroke=null,pixels=[],layers=[];
 const syncButtons=()=>{$('field-undo').disabled=!history.past.length;$('field-redo').disabled=!history.future.length;};
 function read(){return getDraft()[getSelection()];}
 function paintView(){
  try{pixels=braillePixels(read());}catch{pixels=[];}
  field.replaceChildren();
  if(!pixels.length){field.textContent='Select a rectangular Braille frame to draw.';return;}
  field.style.setProperty('--glyph-columns',pixels[0].length);
  for(let y=0;y<pixels.length;y++)for(let x=0;x<pixels[y].length;x++){
   const b=document.createElement('button');b.type='button';b.dataset.x=x;b.dataset.y=y;b.setAttribute('aria-label','Dot row '+(y+1)+', column '+(x+1));b.setAttribute('aria-pressed',String(Boolean(pixels[y][x])));b.tabIndex=x===0&&y===0?0:-1;field.append(b);
  }
 }
 function renderPoint(x,y,v){const b=field.querySelector('[data-x="'+x+'"][data-y="'+y+'"]');if(b)b.setAttribute('aria-pressed',String(Boolean(v)));}
 function point(target){const b=target?.closest?.('button[data-x]');return b&&field.contains(b)?[Number(b.dataset.x),Number(b.dataset.y)]:null;}
 function applyStroke(points,v,focus){
  const draft=getDraft(),index=getSelection();draft[index]=paintBraille(draft[index],points,v);replaceDraft(draft,index);
  history=recordHistory(history,$('frames').value);syncButtons();paintView();
  if(focus){const b=field.querySelector('[data-x="'+focus[0]+'"][data-y="'+focus[1]+'"]');if(b){field.querySelector('[tabindex="0"]')?.setAttribute('tabindex','-1');b.tabIndex=0;b.focus();}}
 }
 function addPoint(p){
  if(!p||!stroke)return;
  const last=stroke.last??p,dx=p[0]-last[0],dy=p[1]-last[1],n=Math.max(Math.abs(dx),Math.abs(dy),1);
  for(let i=0;i<=n;i++){const x=Math.round(last[0]+dx*i/n),y=Math.round(last[1]+dy*i/n),key=x+','+y;if(!stroke.points.has(key)){stroke.points.set(key,[x,y]);renderPoint(x,y,stroke.value);}}
  stroke.last=p;
 }
 field.addEventListener('pointerdown',e=>{
  const p=point(e.target);if(!p||e.button!==0)return;
  e.preventDefault();stroke={id:e.pointerId,points:new Map(),value:$('field-mode').value==='erase'?0:1,last:null};field.setPointerCapture(e.pointerId);addPoint(p);
 });
 field.addEventListener('pointermove',e=>{if(stroke?.id===e.pointerId)addPoint(point(document.elementFromPoint(e.clientX,e.clientY)));});
 function finish(e,commit){
  if(stroke?.id!==e.pointerId)return;const s=stroke;stroke=null;
  if(field.hasPointerCapture(e.pointerId))field.releasePointerCapture(e.pointerId);
  if(commit){try{applyStroke([...s.points.values()],s.value)}catch(err){announce(err.message);paintView();}}else paintView();
 }
 field.addEventListener('pointerup',e=>finish(e,true));field.addEventListener('pointercancel',e=>finish(e,false));field.addEventListener('lostpointercapture',e=>finish(e,false));
 field.addEventListener('click',e=>{if(e.detail!==0)return;const p=point(e.target);if(p)applyStroke([p],pixels[p[1]][p[0]]?0:1,p);});
 field.addEventListener('keydown',e=>{const p=point(e.target),d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!p||!d)return;e.preventDefault();const b=field.querySelector('[data-x="'+(p[0]+d[0])+'"][data-y="'+(p[1]+d[1])+'"]');if(b){e.target.tabIndex=-1;b.tabIndex=0;b.focus();}});
 function restore(next){history=next;try{const text=history.present;const frames=text.includes('\n\n')?text.split('\n\n'):text.split('\n');replaceDraft(frames,Math.min(getSelection(),frames.length-1));paintView();syncButtons();}catch(e){announce(e.message);}}
 $('field-undo').addEventListener('click',()=>restore(undoHistory(history)));$('field-redo').addEventListener('click',()=>restore(redoHistory(history)));
 function updateLayers(){
  const index=Math.min(Number($('layer-select').value||0),Math.max(0,layers.length-1));
  $('layer-select').replaceChildren(...layers.map((_,i)=>new Option('Layer '+(i+1),String(i))));$('layer-select').value=String(index);
  const layer=layers[index];
  for(const id of ['layer-x','layer-y','layer-duration','layer-update','layer-load','layer-remove','layer-replace'])$(id).disabled=!layer;
  $('layer-add').disabled=layers.length>=4;
  if(layer){$('layer-x').value=layer.x;$('layer-y').value=layer.y;$('layer-duration').value=layer.duration;const out=exportLayers({layers},css);$('layer-preview').innerHTML=out.html;$('layer-export').value=out.composition;$('layer-copy').disabled=false;$('layer-html').disabled=false;}
  else{$('layer-preview').replaceChildren();$('layer-export').value='';$('layer-copy').disabled=true;$('layer-html').disabled=true;}
 }
 function action(fn){try{fn();updateLayers()}catch(e){announce(e.message)}}
 $('layer-add').addEventListener('click',()=>action(()=>{const c=getCurrent();if(!c)throw Error('Apply valid frames first');layers=normalizeLayers({layers:[...layers,{frames:c.frames,duration:c.duration,x:0,y:0}]}).layers;$('layer-select').append(new Option('New',String(layers.length-1)));$('layer-select').value=String(layers.length-1);}));
 $('layer-select').addEventListener('change',updateLayers);
 $('layer-update').addEventListener('click',()=>action(()=>{const i=Number($('layer-select').value);layers=normalizeLayers({layers:layers.map((l,j)=>j===i?{...l,x:Number($('layer-x').value),y:Number($('layer-y').value),duration:Number($('layer-duration').value)}:l)}).layers;}));
 $('layer-replace').addEventListener('click',()=>action(()=>{const c=getCurrent();if(!c)throw Error('Apply valid frames first');const i=Number($('layer-select').value);layers=normalizeLayers({layers:layers.map((l,j)=>j===i?{...l,frames:c.frames,duration:c.duration}:l)}).layers;}));
 $('layer-load').addEventListener('click',()=>action(()=>{const l=layers[Number($('layer-select').value)];$('duration').value=l.duration;replaceDraft([...l.frames],0);}));
 $('layer-remove').addEventListener('click',()=>action(()=>{layers=layers.filter((_,i)=>i!==Number($('layer-select').value));}));
 $('layer-copy').addEventListener('click',async()=>{try{await copyText($('layer-export').value);announce('Copied layer composition.')}catch{announce('Copy unavailable.')}});
 $('layer-html').addEventListener('click',()=>{try{$('layer-export').value=exportLayers({layers},css).embed;}catch(e){announce(e.message)}});
 $('layer-restore').addEventListener('click',()=>action(()=>{const raw=$('layer-import').value;if(raw.length>20000)throw Error('Composition too large');layers=normalizeLayers(JSON.parse(raw)).layers;}));
 updateLayers();syncButtons();
 return {refresh(){if(!stroke){history=recordHistory(history,$('frames').value);syncButtons();paintView();}}};
}
