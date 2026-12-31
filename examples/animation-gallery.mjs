import { galleryEntries, buildExport } from './animation-editor-model.mjs';
import { copyText } from '../dist/syntyr.copy.mjs';
import { observeScrollCue } from '../dist/syntyr.animate.mjs';

const $ = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const frames = new Map();
function indexFrames(rules) {
  for (const rule of rules) {
    if (rule.type === CSSRule.KEYFRAMES_RULE) frames.set(rule.name,rule.cssText);
    else if (rule.cssRules) indexFrames(rule.cssRules);
  }
}
indexFrames($('motion-styles').sheet.cssRules);
const cards = new Map();
function node(tag,text,className) {
  const n=document.createElement(tag);
  if (text) n.textContent=text;
  if (className) n.className=className;
  return n;
}
function makeCard(entry) {
  const out=buildExport({preset:entry.id},frames.get('syn-animate-'+entry.id));
  const card=node('article',null,'syn-panel syn-stack');
  card.dataset.preset=entry.id;
  const name=node('h3',entry.id,'syn-heading');
  const preview=node('div',null,'motion-gallery-preview');
  preview.setAttribute('aria-hidden','true');
  const template=document.createElement('template');
  // Only canonical, bounded model exports; no URL or search input is markup.
  template.innerHTML=out.syntyr;
  for (const target of template.content.querySelectorAll('[data-syn-animate]')) {
    target.dataset.galleryMotion=target.dataset.synAnimate;
    delete target.dataset.synAnimate;
  }
  preview.append(template.content);
  const replay=node('button','Play','syn-button');
  replay.type='button';replay.setAttribute('aria-label','Play '+entry.id);
  replay.addEventListener('click',()=>{
    if (reduced.matches) { status.textContent='Reduced motion is enabled. Static preview retained.';return; }
    const targets=[...preview.querySelectorAll('[data-gallery-motion]')];
    for(const target of targets) delete target.dataset.synAnimate;
    void preview.offsetWidth;
    for(const target of targets) target.dataset.synAnimate=target.dataset.galleryMotion;
  });
  const copy=node('button','Copy embed','syn-button');
  copy.type='button';copy.setAttribute('aria-label','Copy embed for '+entry.id);
  const edit=node('a','Customize','syn-button');edit.href=entry.editor;
  edit.setAttribute('aria-label','Customize '+entry.id);
  const details=node('details');
  details.append(node('summary','Embed code'));
  const code=node('textarea');code.readOnly=true;code.value=out.embed;
  code.setAttribute('aria-label',entry.id+' HTML and CSS embed');
  details.append(code);
  const status=node('p',null,'syn-caption');status.setAttribute('role','status');
  copy.addEventListener('click',async()=>{
    copy.disabled=true;
    try { await copyText(out.embed);status.textContent='Copied to clipboard.'; }
    catch { details.open=true;code.focus();code.select();status.textContent='Select and copy the embed manually.'; }
    finally {copy.disabled=false;}
  });
  const controls=node('div',null,'syn-cluster');controls.append(replay,copy,edit);
  card.append(name,node('p',entry.kind,'syn-caption'),preview,controls,details,status);
  return card;
}
for(const entry of galleryEntries()) {
  const card=makeCard(entry);cards.set(entry.id,card);$('gallery-cards').append(card);
}
function filter() {
  const matching=new Set(galleryEntries($('gallery-search').value).filter(e=>!$('gallery-kind').value||e.kind===$('gallery-kind').value).map(e=>e.id));
  for(const [id,card] of cards) card.hidden=!matching.has(id);
  $('gallery-status').textContent=matching.size+' animations';
}
$('gallery-search').addEventListener('input',filter);
$('gallery-kind').addEventListener('change',filter);
$('gallery').hidden=false;filter();
const rail=$('edge-rail');
const cue=observeScrollCue($('edge-wrapper'),rail,{axis:'horizontal',edges:true});
addEventListener('pageshow',()=>cue.refresh());

// The static loading catalog is the canonical inventory; enhancement never
// treats search text as markup. All examples remain copyable without JS.
const loadingCards = [...document.querySelectorAll('[data-loading-id]')];
const loadingControl = id => document.getElementById(id);
const allowedSizes = new Set(['','1em','2em']);
const allowedSpeeds = new Set(['','.8s','2.5s']);
const allowedEasings = new Set(['','linear','ease-in-out','ease-out']);
const allowedStrokes = new Set(['','0.75','1.5']);
const allowedColors = new Set(['','var(--syn-accent)','custom']);
function optionalStyle(target,name,value) {
  if(value) target.style.setProperty(name,value);
  else target.style.removeProperty(name);
}
function filterLoading() {
  const terms = loadingControl('loading-search').value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const kind = loadingControl('loading-kind').value;
  let count = 0;
  for (const card of loadingCards) {
    const haystack = (card.dataset.loadingId.replaceAll('-',' ')+' '+card.dataset.loadingKeywords+' '+card.querySelector('h3').textContent).toLowerCase();
    card.hidden = !((!kind || card.dataset.loadingKind===kind) && terms.every(term=>haystack.includes(term)));
    if (card.hidden) card.querySelector('.loading-preview').open=false;
    else count++;
  }
  loadingControl('loading-count').textContent=count+' loading examples';
}
function configureLoading() {
  const size = loadingControl('loading-size').value;
  const speed = loadingControl('loading-speed').value;
  const easing=loadingControl('loading-easing').value;
  const stroke=loadingControl('loading-stroke').value;
  const choice=loadingControl('loading-color').value;
  const colorInput=loadingControl('loading-custom-color');
  if (!allowedSizes.has(size) || !allowedSpeeds.has(speed) || !allowedEasings.has(easing) || !allowedStrokes.has(stroke) || !allowedColors.has(choice)) return;
  colorInput.disabled=choice!=='custom';
  const color=choice==='custom'?colorInput.value:choice;
  if(choice==='custom'&&!/^#[0-9a-f]{6}$/i.test(color)) return;
  for (const card of loadingCards) {
    const markup=card.querySelector('.loading-markup');
    for (const target of markup.querySelectorAll('.syn-loader,.syn-skeleton')) {
      if (target.classList.contains('syn-loader') && !target.classList.contains('syn-loader--progress')) {
        if (size) target.style.setProperty('--syn-loader-size',size);
        else target.style.removeProperty('--syn-loader-size');
      }
      const isLoader=target.classList.contains('syn-loader');
      optionalStyle(target,isLoader?'--syn-loader-duration':'--syn-skeleton-duration',speed);
      optionalStyle(target,isLoader?'--syn-loader-easing':'--syn-skeleton-easing',easing);
      optionalStyle(target,isLoader?'--syn-loader-color':'--syn-skeleton-highlight',color);
      if(isLoader) optionalStyle(target,'--syn-loader-stroke',stroke);
      if(target.matches('svg.syn-loader--icon')) target.setAttribute('stroke-width',String(stroke?2*Number(stroke):2));
      if (!target.style.cssText) target.removeAttribute('style');
    }
    card.querySelector('.loading-source code').textContent=markup.innerHTML;
  }
}
for (const card of loadingCards) {
  const copy=card.querySelector('.loading-copy');
  copy.hidden=false;
  copy.addEventListener('click',async()=>{
    const source=card.querySelector('.loading-source');
    const status=card.querySelector('.loading-copy-status');
    copy.disabled=true;
    try { await copyText(source.querySelector('code').textContent);status.textContent='Copied HTML. Use Syntyr core and motion CSS.'; }
    catch { source.open=true;status.textContent='Select and copy the HTML source manually.'; }
    finally { copy.disabled=false; }
  });
  card.querySelector('.loading-preview').addEventListener('toggle',event=>{
    if (event.currentTarget.open) for(const other of loadingCards)
      if(other!==card) other.querySelector('.loading-preview').open=false;
  });
}
if (loadingCards.length) {
  loadingControl('loading-controls').hidden=false;
  loadingControl('loading-search').addEventListener('input',filterLoading);
  loadingControl('loading-kind').addEventListener('change',filterLoading);
  loadingControl('loading-size').addEventListener('change',configureLoading);
  loadingControl('loading-speed').addEventListener('change',configureLoading);
  for(const id of ['loading-color','loading-easing','loading-stroke']) loadingControl(id).addEventListener('change',configureLoading);
  loadingControl('loading-custom-color').addEventListener('input',configureLoading);
  const exportSource=loadingControl('loading-export-source');
  const exportStatus=loadingControl('loading-export-status');
  async function bulkExport(text){
    exportSource.value=text;
    try { await copyText(text);exportStatus.textContent='Copied export.'; }
    catch { loadingControl('loading-export-fallback').open=true;exportSource.focus();exportSource.select();exportStatus.textContent='Select and copy the export manually.'; }
  }
  loadingControl('loading-copy-visible').addEventListener('click',()=>{
    const visible=loadingCards.filter(card=>!card.hidden);
    if(!visible.length){exportSource.value='';exportStatus.textContent='No matching snippets.';return;}
    bulkExport(visible.map(card=>'<!-- '+card.dataset.loadingId+' -->\n'+card.querySelector('.loading-source code').textContent).join('\n\n'));
  });
  loadingControl('loading-copy-sprite').addEventListener('click',()=>{
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    for(const card of loadingCards.filter(card=>card.dataset.loadingKind==='icon')){
      const original=card.querySelector('.loading-markup svg');
      const symbol=document.createElementNS(ns,'symbol');
      symbol.id='syn-loading-'+card.dataset.loadingId;
      for(const name of ['viewBox','stroke-width','stroke-linecap']) symbol.setAttribute(name,original.getAttribute(name));
      symbol.setAttribute('fill','none');symbol.setAttribute('stroke','currentColor');
      for(const path of original.querySelectorAll('path')) symbol.append(path.cloneNode(true));
      svg.append(symbol);
    }
    bulkExport(new XMLSerializer().serializeToString(svg));
  });
  const transition=loadingControl('loading-transition-demo');
  transition.hidden=false;
  loadingControl('loading-transition-toggle').addEventListener('click',()=>{
    const region=loadingControl('loading-transition-region');
    const content=loadingControl('loading-transition-content');
    const placeholder=loadingControl('loading-transition-placeholder');
    const busy=region.getAttribute('aria-busy')==='true';
    if(busy){
      placeholder.hidden=true;content.hidden=false;content.dataset.synAnimate='fade-in';
      region.setAttribute('aria-busy','false');
      loadingControl('loading-transition-status').textContent='Record ready.';
      loadingControl('loading-transition-toggle').textContent='Show loading state';
    }else{
      delete content.dataset.synAnimate;content.hidden=true;placeholder.hidden=false;
      region.setAttribute('aria-busy','true');
      loadingControl('loading-transition-status').textContent='Loading record…';
      loadingControl('loading-transition-toggle').textContent='Show loaded content';
    }
  });
  filterLoading();
}
