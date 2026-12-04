import { presets, normalizeTimeline, buildTimelineExport, timelineRecipe, loadTimeline, timelineClips, moveTimelineClip } from './animation-editor-model.mjs';
import { copyText } from '../dist/syntyr.copy.mjs';
const $=id=>document.getElementById(id);
const media=matchMedia('(prefers-reduced-motion: reduce)');
const frames=new Map();
function index(rules) {
  for(const r of rules) {
    if(r.type===CSSRule.KEYFRAMES_RULE) frames.set(r.name,r.cssText);
    else if(r.cssRules) index(r.cssRules);
  }
}
index($('motion-styles').sheet.cssRules);
let steps=[],output=null,timeline=null,sheet=null,animations=[];
const make=(tag,content)=>{const n=document.createElement(tag);if(content!==undefined)n.textContent=content;return n;};
function clearMotion(){
  for(const animation of animations)animation.cancel();
  animations=[];
  if(sheet){document.adoptedStyleSheets=document.adoptedStyleSheets.filter(s=>s!==sheet);sheet=null;}
}
function code(){ $('timeline-code').value=output?.[$('timeline-format').value]??''; }
function preview(){const template=document.createElement('template');template.innerHTML=output.html;$('timeline-preview').replaceChildren(template.content);}
function render(){
  clearMotion();$('timeline-error').textContent='';$('timeline-status').textContent='';
  try {
    timeline=normalizeTimeline({targets:$('target-count').value,steps,repeat:$('timeline-repeat').value,gap:$('timeline-gap').value});
    output=buildTimelineExport(timeline,id=>frames.get('syn-animate-'+id));
    preview();$('timeline-duration').textContent=timeline.duration+' ms total';
    $('timeline-seek').max=timeline.duration;$('timeline-seek').value=0;
    $('timeline-tracks').replaceChildren();
    const ruler=Math.min(30000,Math.max(2000,Math.ceil((timeline.duration+500)/500)*500));
    timelineClips(timeline).forEach((track,i)=>{
      const row=make('div');row.className='timeline-track';
      row.append(make('span','Target '+(i+1)+' · '+track.map(s=>s.preset+' '+s.start+'–'+(s.start+s.duration)+'ms').join(', ')));
      const bars=make('div');bars.className='timeline-track-bars';
      for(const clip of track){
        const bar=make(clip.cycle?'span':'button');
        bar.className='timeline-bar';bar.style.insetInlineStart=(100*clip.start/ruler)+'%';bar.style.inlineSize=(100*clip.duration/ruler)+'%';
        if(clip.cycle){bar.setAttribute('aria-hidden','true');bar.classList.add('timeline-repeat-clip');}
        else{
          bar.type='button';bar.dataset.clipStep=clip.stepIndex;bar.dataset.clipTarget=i;
          bar.setAttribute('aria-label',clip.preset+', target '+(i+1)+', '+clip.start+' ms. Move grouped step with arrow keys.');
          const commit=start=>{
            try{
              const moved=moveTimelineClip(timeline,clip.stepIndex,start,Number($('timeline-snap').value));
              steps=moved.steps.map(s=>({...s}));paint();render();
              $('timeline-tracks').querySelector('[data-clip-step="'+clip.stepIndex+'"][data-clip-target="'+i+'"]')?.focus();
              $('timeline-status').textContent='Step moved to '+moved.steps[clip.stepIndex].start+' ms.';
            }catch(error){bar.style.transform='';$('timeline-status').textContent=error.message;}
          };
          bar.addEventListener('keydown',event=>{
            if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
            event.preventDefault();const rtl=getComputedStyle(bars).direction==='rtl';
            commit(timeline.steps[clip.stepIndex].start+(event.key==='ArrowRight'?1:-1)*(rtl?-1:1)*Number($('timeline-snap').value));
          });
          let drag=null;
          bar.addEventListener('pointerdown',event=>{
            if(event.button!==0||drag)return;
            drag={id:event.pointerId,x:event.clientX,width:bars.clientWidth,rtl:getComputedStyle(bars).direction==='rtl'};
            if(!drag.width){drag=null;return;}
            bar.setPointerCapture(event.pointerId);
          });
          bar.addEventListener('pointermove',event=>{
            if(drag?.id===event.pointerId)bar.style.transform='translateX('+(event.clientX-drag.x)+'px)';
          });
          bar.addEventListener('pointerup',event=>{
            if(drag?.id!==event.pointerId)return;
            const d=drag;drag=null;bar.style.transform='';
            const delta=event.clientX-d.x;
            if(Math.abs(delta)>=3)commit(timeline.steps[clip.stepIndex].start+delta/d.width*ruler*(d.rtl?-1:1));
          });
          for(const event of ['pointercancel','lostpointercapture'])bar.addEventListener(event,()=>{drag=null;bar.style.transform='';});
        }
        bars.append(bar);
      }
      row.append(bars);$('timeline-tracks').append(row);
    });
  }catch(error){timeline=null;output=null;$('timeline-preview').replaceChildren();$('timeline-tracks').replaceChildren();$('timeline-duration').textContent='';$('timeline-error').textContent=error.message;}
  for(const id of ['timeline-play','timeline-pause','timeline-seek','timeline-reset','timeline-copy']) $(id).disabled=!output||(media.matches&&['timeline-play','timeline-pause','timeline-seek'].includes(id));
  $('timeline-pause').textContent='Pause';code();
}
function field(label,control){const l=make('label',label);l.append(control);return l;}
function paint(){
  $('timeline-steps').replaceChildren();
  steps.forEach((step,i)=>{
    const box=make('fieldset');box.className='timeline-step';
    box.append(make('legend','Step '+(i+1)));
    const select=make('select');
    for(const {id} of presets.filter(p=>p.kind==='css'))select.append(new Option(id,id));
    select.value=step.preset;select.addEventListener('change',()=>{step.preset=select.value;render();});
    box.append(field('Preset',select));
    const grid=make('div');grid.className='animation-fields';
    for(const [name,label,min,max] of [['target','First target',1,8],['count','Target count',1,8],['start','Start (ms)',0,30000],['duration','Duration (ms)',50,10000],['stagger','Stagger (ms)',0,2000]]){
      const n=make('input');Object.assign(n,{type:'number',min:String(min),max:String(max),step:'1',value:String(step[name]??(name==='count'||name==='target'?1:name==='duration'?400:0))});
      n.addEventListener('input',()=>{step[name]=n.value;render();});grid.append(field(label,n));
    }
    const easing=make('input');easing.value=step.easing??'ease-out';easing.maxLength=96;
    easing.addEventListener('input',()=>{step.easing=easing.value;render();});
    grid.append(field('Easing (CSS keyword or cubic-bezier)',easing));box.append(grid);
    const remove=make('button','Remove step '+(i+1));remove.type='button';remove.className='syn-button';remove.disabled=steps.length<=1;
    remove.addEventListener('click',()=>{steps.splice(i,1);paint();render();$('add-step').focus();});
    box.append(remove);$('timeline-steps').append(box);
  });
  $('add-step').disabled=steps.length>=16;
}
function restore(input){const t=normalizeTimeline(input);steps=t.steps.map(s=>({...s}));$('target-count').value=t.targets;$('timeline-repeat').value=t.repeat;$('timeline-gap').value=t.gap;paint();render();}
function play(){
  if(!output||media.matches)return;
  clearMotion();preview();
  sheet=new CSSStyleSheet();sheet.replaceSync(output.css);document.adoptedStyleSheets=[...document.adoptedStyleSheets,sheet];
  animations=$('timeline-preview').getAnimations({subtree:true});
  $('timeline-pause').textContent='Pause';$('timeline-seek').value=0;
}
$('load-recipe').addEventListener('click',()=>restore(timelineRecipe($('timeline-recipe').value)));
for(const id of ['target-count','timeline-repeat','timeline-gap'])$(id).addEventListener('input',render);
$('add-step').addEventListener('click',()=>{if(steps.length>=16)return;steps.push({preset:'fade-in',target:1,count:1,start:timeline?.cycleDuration??0,duration:400,stagger:0,easing:'ease-out'});paint();render();});
$('timeline-play').addEventListener('click',play);
$('timeline-reset').addEventListener('click',render);
$('timeline-pause').addEventListener('click',()=>{
  if(!sheet)return;
  const active=animations.filter(a=>a.currentTime<a.effect.getComputedTiming().endTime);
  const paused=$('timeline-pause').textContent==='Resume';
  for(const a of active)paused?a.play():a.pause();
  $('timeline-pause').textContent=paused?'Pause':'Resume';
});
$('timeline-seek').addEventListener('input',()=>{
  const time=Number($('timeline-seek').value);if(!sheet)play();
  for(const a of animations){a.pause();a.currentTime=time;}
  $('timeline-seek').value=time;$('timeline-pause').textContent='Resume';
});
$('timeline-format').addEventListener('change',code);
$('timeline-copy').addEventListener('click',async()=>{
  try{await copyText($('timeline-code').value);$('timeline-status').textContent='Copied to clipboard.';}
  catch{$('timeline-code').focus();$('timeline-code').select();$('timeline-status').textContent='Select and copy the code manually.';}
});
$('restore-timeline').addEventListener('click',()=>{try{restore(loadTimeline($('timeline-json').value));$('timeline-status').textContent='Sequence restored.';}catch(error){$('timeline-status').textContent=error.message;}});
media.addEventListener('change',render);
restore(timelineRecipe('staggered-cards'));$('timeline-editor').hidden=false;
