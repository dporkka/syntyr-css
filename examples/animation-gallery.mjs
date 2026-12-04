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
  copy.type='button';copy.setAttribute('aria-label','Copy '+entry.id+' embed');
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
  if (!allowedSizes.has(size) || !allowedSpeeds.has(speed)) return;
  for (const card of loadingCards) {
    const markup=card.querySelector('.loading-markup');
    for (const target of markup.querySelectorAll('.syn-loader,.syn-skeleton')) {
      if (target.classList.contains('syn-loader') && !target.classList.contains('syn-loader--progress')) {
        if (size) target.style.setProperty('--syn-loader-size',size);
        else target.style.removeProperty('--syn-loader-size');
      }
      const duration=target.classList.contains('syn-loader')?'--syn-loader-duration':'--syn-skeleton-duration';
      if (speed) target.style.setProperty(duration,speed);
      else target.style.removeProperty(duration);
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
  filterLoading();
}
