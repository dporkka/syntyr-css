import {normalizeGlyph,searchGlyphPresets,buildGlyphExport,loadGlyphComposition,parseGlyphFrames,formatGlyphFrames,generateGlyphFrames} from './glyph-editor-model.mjs';
import {decodeBraille,encodeBraille,editGlyphFrames,transformBraille,composeBraille,buildGlyphSheet,buildGlyphTSX,buildGlyphSVG,buildBrailleGIF,buildRasterGIF} from './glyph-visual-model.mjs';
import {mountGlyphLayers} from './glyph-layer-editor.mjs';
import {copyText} from '../dist/syntyr.copy.mjs';

const $=id=>document.getElementById('glyph-'+id);
async function init(){
  if(!$('controls')) return;
  const response=await Promise.all([fetch(new URL('./glyph-presets.json',import.meta.url)),fetch(new URL('../dist/syntyr.ascii.css',import.meta.url))]);
  if(response.some(r=>!r.ok)) throw Error('Could not load glyph assets');
  const [catalog,css]=await Promise.all([response[0].json(),response[1].text()]);
  let current=null, output=null, layerEditor=null;
  const dotButtons=Array.from({length:8},(_,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Dot row '+(Math.floor(i/2)+1)+', column '+(i%2+1));b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>editCell(dots=>{dots[Math.floor(i/2)][i%2]^=1;}));$('dot-grid').append(b);return b;});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const status=message=>{$('status').textContent=message};
  function preview(){
    $('preview').innerHTML=output.html;
    $('seek').value='1';
    inspect();
  }
  function inspect(){
    if(!current)return;
    $('inspect').textContent=current.frames[Number($('seek').value)-1];
    const animation=$('preview').querySelector('.syn-glyph-cycle__strip')?.getAnimations()[0];
    return animation;
  }
  function showOutput(){ $('code').value=output?.[$('format').value]??''; }
  function apply(){
    try{
      const next=normalizeGlyph({frames:parseGlyphFrames($('frames').value),duration:Number($('duration').value),mode:$('mode').value,label:$('label').value});
      output=buildGlyphExport(next,css); output.sheet=buildGlyphSheet(next); output.svg=buildGlyphSVG(next); output.tsx=buildGlyphTSX(output); current=next;
      $('seek').max=String(current.frames.length);
      $('duration').min=String(current.frames.length*500);
      showOutput();preview();
      $('copy').disabled=false;
      $('gif-download').disabled=false;
      status('Ready. '+current.frames.length+' frames; '+current.duration+' ms. '+(reduced.matches?'Reduced motion: static preview.':''));
    }catch(error){
      current=null;output=null;$('preview').replaceChildren();$('code').value='';$('inspect').textContent='';$('copy').disabled=true;$('gif-download').disabled=true;status(error.message);
    }
    refreshDraft();
  }
  function draft(){return parseGlyphFrames($('frames').value);}
  function selection(){return Number($('edit-frame').value||0);}
  function getCell(frames=draft()){
    const index=selection(),rows=frames[index].split('\n').map(row=>[...row]);
    const row=Number($('cell-row').value)-1,column=Number($('cell-column').value)-1;
    if(!Number.isInteger(row)||!Number.isInteger(column)||row<0||column<0||!rows[row]?.[column])throw new TypeError('Choose an existing Braille cell');
    return {frames,index,rows,row,column,dots:decodeBraille(rows[row][column])};
  }
  function refreshDraft(index=selection()){
    let frames;
    try{frames=draft()}catch{frames=[]}
    const valid=frames.length>=1&&frames.length<=8;
    const n=valid?frames.length:0;
    index=Math.min(Math.max(0,index),Math.max(0,n-1));
    $('edit-frame').replaceChildren(...Array.from({length:n},(_,i)=>new Option('Frame '+(i+1),String(i))));
    $('edit-frame').value=String(index);
    for(const op of ['insert','duplicate','delete','left','right']) $('frame-'+op).disabled=!valid||(['insert','duplicate'].includes(op)&&n===8)||(op==='delete'&&n===1)||(op==='left'&&index===0)||(op==='right'&&index===n-1);
    let cell=null;try{cell=getCell(frames)}catch{}
    dotButtons.forEach((b,i)=>{b.disabled=!cell;b.setAttribute('aria-pressed',String(Boolean(cell?.dots[Math.floor(i/2)][i%2])));});
    $('dot-clear').disabled=$('dot-fill').disabled=!cell;
    $('cell-value').textContent=cell?cell.rows[cell.row][cell.column]:'Not a Braille cell';
    $('draft-status').textContent=n?('Draft: '+n+' frame'+(n===1?'':'s')+([4,8].includes(n)?'. Apply to validate and export.':'. Export requires four or eight.')):'Invalid draft';
    layerEditor?.refresh();
  }
  function replaceDraft(frames,index){
    $('frames').value=formatGlyphFrames(frames);
    if([4,8].includes(frames.length))$('duration').value=String(Math.max(frames.length*500,Number($('duration').value)||2400));
    apply();refreshDraft(index);
  }
  function editCell(fn){
    try{const c=getCell();fn(c.dots);c.rows[c.row][c.column]=encodeBraille(c.dots);c.frames[c.index]=c.rows.map(row=>row.join('')).join('\n');replaceDraft(c.frames,c.index);}catch(error){status(error.message)}
  }
  function generated(){
    return generateGlyphFrames({family:$('gen-family').value,pattern:$('gen-pattern').value,columns:Number($('gen-columns').value),rows:Number($('gen-rows').value),count:Number($('gen-count').value),seed:Number($('gen-seed').value)});
  }
  function fill(s){
    $('frames').value=formatGlyphFrames(s.frames);$('duration').value=String(s.duration);
    $('mode').value=s.mode??'decorative';$('label').value=s.label||'Loading…';$('label').disabled=$('mode').value!=='status';apply();
  }
  function choose(){
    const p=catalog.find(p=>p.id===$('preset').value);
    if(p) fill({frames:p.frames,duration:p.frames.length===8?4000:2400,mode:$('mode').value,label:$('label').value});
  }
  function populate(selected=$('preset').value){
    const found=searchGlyphPresets(catalog,$('search').value,$('family').value);
    $('preset').replaceChildren(...found.map(p=>new Option(p.name,p.id)));
    if(found.some(p=>p.id===selected)) $('preset').value=selected;
    $('preset').disabled=!found.length;$('load-preset').disabled=!found.length;
    status(found.length+' matching glyph presets.');
  }
  const requested=new URLSearchParams(location.search).get('glyph');
  populate(requested);choose();
  layerEditor=mountGlyphLayers({getDraft:draft,replaceDraft,getSelection:selection,getCurrent:()=>current,css,announce:status});
  layerEditor.refresh();
  $('search').addEventListener('input',()=>populate());$('family').addEventListener('change',()=>populate());
  $('preset').addEventListener('change',choose);$('load-preset').addEventListener('click',choose);
  $('apply').addEventListener('click',apply);
  for(const id of ['edit-frame','cell-row','cell-column']) $(id).addEventListener('change',()=>refreshDraft());
  $('frames').addEventListener('input',()=>{refreshDraft();output=null;current=null;$('code').value='';$('copy').disabled=true;$('gif-download').disabled=true;$('preview').replaceChildren();});
  for(const op of ['insert','duplicate','delete','left','right']) $('frame-'+op).addEventListener('click',()=>{
    try{const i=selection();replaceDraft(editGlyphFrames(draft(),i,op),i+(['insert','duplicate','right'].includes(op)?1:op==='left'?-1:0));}catch(error){status(error.message)}
  });
  $('dot-clear').addEventListener('click',()=>editCell(dots=>dots.forEach(row=>row.fill(0))));
  $('dot-fill').addEventListener('click',()=>editCell(dots=>dots.forEach(row=>row.fill(1))));
  $('transform-apply').addEventListener('click',()=>{try{replaceDraft(draft().map(f=>transformBraille(f,$('transform').value)),selection())}catch(error){status(error.message)}});
  $('union').addEventListener('click',()=>{try{replaceDraft(composeBraille(draft(),generated()),selection())}catch(error){status(error.message)}});
  $('generate').addEventListener('click',()=>{
    try{
      const frames=generated();
      fill({frames,duration:frames.length===8?4000:2400,mode:$('mode').value,label:$('label').value});
    }catch(error){status(error.message)}
  });
  $('mode').addEventListener('change',()=>{$('label').disabled=$('mode').value!=='status';apply()});
  $('status-recipe').addEventListener('change',()=>{if($('status-recipe').value){$('mode').value='status';$('label').disabled=false;$('label').value=$('status-recipe').value;apply()}});
  $('format').addEventListener('change',showOutput);
  $('replay').addEventListener('click',()=>{if(output)preview()});
  $('pause').addEventListener('click',()=>{const a=$('preview').querySelector('.syn-glyph-cycle__strip')?.getAnimations()[0];if(a){if(a.playState==='paused')a.play();else a.pause();}});
  $('seek').addEventListener('input',()=>{if(!current)return;const selected=$('seek').value;let a=inspect();if(!a&&!reduced.matches){preview();$('seek').value=selected;a=inspect();}if(a){a.pause();a.currentTime=(Number(selected)-.5)*current.duration/current.frames.length;}});
  function rasterGIF(input){
    if(input.frames.every(f=>/^[\u2800-\u28ff\n]+$/u.test(f)))return buildBrailleGIF(input);
    const canvas=document.createElement('canvas');
    const width=Math.max(...input.frames.flatMap(f=>f.split('\n').map(row=>[...row].length)))*16+8,height=input.frames[0].split('\n').length*24+8;
    canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    if(!ctx)throw Error('Canvas text rasterization unavailable');
    ctx.font='16px monospace';ctx.textBaseline='top';
    const grids=input.frames.map(f=>{
      ctx.fillStyle='#fff';ctx.fillRect(0,0,width,height);ctx.fillStyle='#000';
      f.split('\n').forEach((row,y)=>ctx.fillText(row,4,4+y*24,width-8));
      const data=ctx.getImageData(0,0,width,height).data;
      return Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>data[(y*width+x)*4]<128?1:0));
    });
    return buildRasterGIF(grids,input.duration);
  }
  $('gif-download').addEventListener('click',()=>{
    try{
      if(!current)return;
      const url=URL.createObjectURL(new Blob([rasterGIF(current)],{type:'image/gif'}));
      const link=document.createElement('a');link.href=url;link.download='syntyr-glyph.gif';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }catch(error){status(error.message)}
  });
  $('copy').addEventListener('click',async()=>{try{await copyText($('code').value);status('Copied glyph code.')}catch{status('Clipboard unavailable; select the generated code manually.')}});
  $('restore').addEventListener('click',()=>{try{fill(loadGlyphComposition($('restore-json').value))}catch(error){status(error.message)}});
  reduced.addEventListener('change',()=>{if(output)preview()});
  $('controls').hidden=false;
}
init().catch(error=>{if($('status'))$('status').textContent=error.message});
