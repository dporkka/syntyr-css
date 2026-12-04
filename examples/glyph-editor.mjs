import {normalizeGlyph,searchGlyphPresets,buildGlyphExport,loadGlyphComposition,parseGlyphFrames,formatGlyphFrames,generateGlyphFrames} from './glyph-editor-model.mjs';
import {copyText} from '../dist/syntyr.copy.mjs';

const $=id=>document.getElementById('glyph-'+id);
async function init(){
  if(!$('controls')) return;
  const response=await Promise.all([fetch(new URL('./glyph-presets.json',import.meta.url)),fetch(new URL('../dist/syntyr.ascii.css',import.meta.url))]);
  if(response.some(r=>!r.ok)) throw Error('Could not load glyph assets');
  const [catalog,css]=await Promise.all([response[0].json(),response[1].text()]);
  let current=null, output=null;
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
      output=buildGlyphExport(next,css); current=next;
      $('seek').max=String(current.frames.length);
      $('duration').min=String(current.frames.length*500);
      showOutput();preview();
      $('copy').disabled=false;
      status('Ready. '+current.frames.length+' frames; '+current.duration+' ms. '+(reduced.matches?'Reduced motion: static preview.':''));
    }catch(error){
      current=null;output=null;$('preview').replaceChildren();$('code').value='';$('inspect').textContent='';$('copy').disabled=true;status(error.message);
    }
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
  $('search').addEventListener('input',()=>populate());$('family').addEventListener('change',()=>populate());
  $('preset').addEventListener('change',choose);$('load-preset').addEventListener('click',choose);
  $('apply').addEventListener('click',apply);
  $('generate').addEventListener('click',()=>{
    try{
      const frames=generateGlyphFrames({family:$('gen-family').value,pattern:$('gen-pattern').value,columns:Number($('gen-columns').value),rows:Number($('gen-rows').value),count:Number($('gen-count').value),seed:Number($('gen-seed').value)});
      fill({frames,duration:frames.length===8?4000:2400,mode:$('mode').value,label:$('label').value});
    }catch(error){status(error.message)}
  });
  $('mode').addEventListener('change',()=>{$('label').disabled=$('mode').value!=='status';apply()});
  $('status-recipe').addEventListener('change',()=>{if($('status-recipe').value){$('mode').value='status';$('label').disabled=false;$('label').value=$('status-recipe').value;apply()}});
  $('format').addEventListener('change',showOutput);
  $('replay').addEventListener('click',()=>{if(output)preview()});
  $('pause').addEventListener('click',()=>{const a=$('preview').querySelector('.syn-glyph-cycle__strip')?.getAnimations()[0];if(a){if(a.playState==='paused')a.play();else a.pause();}});
  $('seek').addEventListener('input',()=>{if(!current)return;const selected=$('seek').value;let a=inspect();if(!a&&!reduced.matches){preview();$('seek').value=selected;a=inspect();}if(a){a.pause();a.currentTime=(Number(selected)-.5)*current.duration/current.frames.length;}});
  $('copy').addEventListener('click',async()=>{try{await copyText($('code').value);status('Copied glyph code.')}catch{status('Clipboard unavailable; select the generated code manually.')}});
  $('restore').addEventListener('click',()=>{try{fill(loadGlyphComposition($('restore-json').value))}catch(error){status(error.message)}});
  reduced.addEventListener('change',()=>{if(output)preview()});
  $('controls').hidden=false;
}
init().catch(error=>{if($('status'))$('status').textContent=error.message});
