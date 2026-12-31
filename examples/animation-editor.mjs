import { presets, searchPresets, editorPreset, normalizeEasing, generateNetwork, normalize, buildExport, layouts, defaultFrames, defaultPath, importSVG, generateGrid, saveComposition, loadComposition, buildLayerStack, loadLayerStack, gallery, getGalleryComposition, parsePolylinePaths, serializePolylinePaths, pathTimings } from './animation-editor-model.mjs';
import { copyText } from '../dist/syntyr.copy.mjs';

const $ = id => document.getElementById(id);
const form = $('settings');
const select = form.elements.preset;
const categories = [
  ['Fades and slides',p=>p.kind==='css' && /^(fade|slide)-/.test(p.id)],
  ['Page transitions',p=>p.id.startsWith('page-')],
  ['Scroll and shadow hints',p=>p.id.startsWith('shadow-')],
  ['Other CSS motion',p=>p.kind==='css' && !/^(fade|slide|page|shadow)-/.test(p.id)],
  ['SVG stroke animations',p=>p.kind==='stroke'],
  ['Electronic circuit traces',p=>p.kind==='circuit'],
  ['Minimalist grid traces',p=>p.kind==='grid'],
];
function populatePresets(query='') {
  const selected = select.value || 'fade-in';
  const matches = searchPresets(query);
  const visible = matches.some(p=>p.id===selected) || selected==='custom' ? matches : [...matches,...presets.filter(p=>p.id===selected)];
  select.replaceChildren();
  for (const [label,filter] of categories) {
    const entries=visible.filter(filter);
    if (!entries.length) continue;
    const group=document.createElement('optgroup');
    group.label=label;
    for (const {id} of entries) group.append(new Option(id.replaceAll('-',' '),id));
    select.append(group);
  }
  select.append(new Option('Custom keyframes','custom'));
  select.value=selected;
  $('preset-results').textContent=matches.length+' matching presets'+(query && !matches.some(p=>p.id===selected) && selected!=='custom'?' · current selection retained':'');
}
populatePresets();
$('preset-search').addEventListener('input',()=>populatePresets($('preset-search').value));
function findFrames(rules, name) {
  for (const rule of rules) {
    if (rule.type === CSSRule.KEYFRAMES_RULE && rule.name === name) return rule.cssText;
    if (rule.cssRules) {
      const nested = findFrames(rule.cssRules, name);
      if (nested) return nested;
    }
  }
}
let output = null, settings = null, customSheet = null, lastPreset = '', importGeneration = 0;
let customFrames = defaultFrames.map(f=>({...f}));
let layers = [], layerSheet = null, layerOutput = null;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function showCode() {
  const formatSelect = $('format');
  for (const option of formatSelect.options) option.disabled = !output || output[option.value] == null;
  if (output && formatSelect.selectedOptions[0]?.disabled) formatSelect.value = 'embed';
  const format = formatSelect.value;
  $('code').value = output?.[format] ?? '';
  $('copy').disabled = !output;
  $('select').disabled = !output;
  $('copy-status').textContent = '';
  $('export-help').textContent = {
    embed: 'Paste the whole snippet into an HTML embed. For strict CSP, copy HTML and CSS separately.',
    html: 'Paste the matching HTML and copy the CSS format into your stylesheet.',
    css: 'Add this CSS to your stylesheet and paste the matching HTML format.',
    svg: 'Save this as an .svg file or paste inline. Embedded animation support depends on the host browser and policy.',
    react: 'Paste this JSX fragment into a React component. No animation library is required.',
    composition: 'Save this JSON and restore it later in the editor. It is not an embeddable animation.',
    syntyr: 'Load the matching source-candidate syntyr.motion.css locally. Paste this markup into your page.',
  }[format];
}
function clearSheet() {
  if (customSheet) {
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter(sheet => sheet !== customSheet);
    customSheet = null;
  }
}
function render() {
  $('editor-error').textContent = '';
  const circuit = select.value.startsWith('electron-');
  const grid = select.value.startsWith('grid-trace-');
  const stroke = circuit || grid || select.value.startsWith('stroke-');
  const scroll = form.elements.trigger.value === 'scroll';
  if (!['grid-trace-flow','electron-flow'].includes(select.value) && form.elements.propagation.value==='network') form.elements.propagation.value='stagger';
  const network = stroke && form.elements.propagation.value==='network';
  for(const name of ['easing','direction','iterations']) form.elements[name].disabled=network || (name==='iterations'&&scroll);
  form.elements.propagation.disabled=!stroke;
  form.elements.networkSources.disabled=!network;
  $('network-generator').hidden=!['electron-flow','grid-trace-flow'].includes(select.value);
  $('apply-easing').disabled=network;
  for (const name of ['duration','delay','iterations','stagger']) form.elements[name].disabled = scroll || (network && ['iterations','stagger'].includes(name));
  const custom = select.value === 'custom';
  if (circuit && !lastPreset.startsWith('electron-') && form.elements.path.value.trim() === defaultPath) {
    form.elements.path.value = layouts.chip;
    form.elements.stagger.value = '125';
  }
  if (grid && !lastPreset.startsWith('grid-trace-')) {
    // Change only untouched/default sample geometry and styling; custom values survive switching presets.
    if ([defaultPath, ...Object.values(layouts)].includes(form.elements.path.value.trim())) {
      form.elements.path.value = layouts['grid-square'];
      form.elements.viewBox.value = '0 0 100 100';
      $('layout').value = 'grid-square';
    }
    if (form.elements.strokeWidth.value === '4') form.elements.strokeWidth.value = '2';
    if (form.elements.trackColor.value === '#64748b') form.elements.trackColor.value = '#cbd5e1';
    if (['0','125'].includes(form.elements.stagger.value)) form.elements.stagger.value = '80';
    if (form.elements.easing.value === 'ease-out') form.elements.easing.value = 'linear';
  }
  $('grid-style').hidden = !grid;
  $('grid-generator').hidden = !grid;
  for (const name of ['packetLength','packetCount','signalOpacity']) form.elements[name].disabled = !grid;
  form.elements.presentation.disabled = !stroke;
  lastPreset = select.value;
  $('stroke-options').hidden = !stroke;
  $('css-options').hidden = stroke || custom;
  $('keyframe-options').hidden = !custom;
  clearSheet();
  try {
    const data = Object.fromEntries(new FormData(form));
    for (const name of ['packetLength','signalOpacity']) if (data[name] === '') delete data[name];
    settings = normalize({...data, frames:customFrames});
    const frames = custom ? undefined : findFrames($('motion-styles').sheet.cssRules, 'syn-animate-' + settings.preset);
    output = {...buildExport(settings, frames),composition:saveComposition(settings)};
    const template = document.createElement('template');
    // Only fixed markup, validated path data and bounded numeric values are emitted.
    if (custom || !output.syntyr) {
      customSheet = new CSSStyleSheet();
      customSheet.replaceSync(output.css);
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, customSheet];
      template.innerHTML = output.html;
      if (custom) template.content.firstElementChild.lastElementChild.classList.add('animation-sample');
      else template.content.firstElementChild.classList.add('animation-responsive-preview');
    } else {
      template.innerHTML = output.syntyr;
      if (!stroke) template.content.querySelector('[data-syn-animate]').classList.add('animation-sample');
    }
    $('preview').replaceChildren(template.content);
    $('seek').value = '0';
    $('preview-status').textContent = reducedMotion.matches
      ? 'Reduced motion enabled: showing the static result.'
      : settings.trigger === 'hover' ? 'Hover or focus the preview to activate the animation.'
      : settings.trigger === 'click' ? 'Toggle Play animation in the preview. It is unchecked by default.'
      : settings.trigger === 'scroll' ? 'Scroll-linked motion follows viewport position. Unsupported browsers show the static result.'
      : 'Preview updated. Replay, pause or scrub the first cycle.';
    $('pause').disabled = $('seek').disabled = reducedMotion.matches || ['scroll','hover'].includes(settings.trigger);
  } catch (error) {
    output = null;
    clearSheet();
    $('preview').replaceChildren();
    $('pause').disabled = $('seek').disabled = true;
    $('editor-error').textContent = error instanceof Error ? error.message : 'Unable to generate this animation.';
  }
  showCode();
  updatePreviewSuspension();
  $('add-layer').disabled = !output || layers.length >= 4 || !['stroke','grid','circuit'].includes(settings?.kind) || settings?.trigger !== 'load';
}
function paintFrames() {
  const list = $('keyframes');
  list.replaceChildren();
  for (const [index,frame] of customFrames.entries()) {
    const field = document.createElement('fieldset');
    field.className = 'animation-keyframe';
    const title = document.createElement('legend'); title.textContent = 'Frame ' + (index+1);
    field.append(title);
    const grid = document.createElement('div'); grid.className = 'animation-fields';
    for (const [name,label,min,max,step] of [['offset','Offset (%)',0,100,1],['opacity','Opacity',0,1,.05],['x','Translate X (px)',-500,500,1],['y','Translate Y (px)',-500,500,1],['scale','Scale',.1,3,.05],['rotation','Rotation (deg)',-720,720,1]]) {
      const wrapper = document.createElement('label'); wrapper.textContent = label;
      const input = document.createElement('input');
      Object.assign(input,{type:'number',min:String(min),max:String(max),step:String(step),value:String(frame[name])});
      input.addEventListener('input', () => { frame[name] = input.value; });
      wrapper.append(input); grid.append(wrapper);
    }
    field.append(grid);
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'syn-button'; remove.textContent = 'Remove frame '+(index+1);
    remove.disabled = customFrames.length <= 2;
    remove.addEventListener('click',()=>{customFrames.splice(index,1);paintFrames();render();$('add-frame').focus();});
    field.append(remove); list.append(field);
  }
  $('add-frame').disabled = customFrames.length >= 12;
}
$('add-frame').addEventListener('click',()=>{
  const offsets = customFrames.map(f=>Number(f.offset)).sort((a,b)=>a-b);
  let bestGap = 0, middle = 50;
  for (let i=1;i<offsets.length;i++) if (offsets[i]-offsets[i-1]>bestGap) {
    bestGap = offsets[i]-offsets[i-1]; middle = (offsets[i]+offsets[i-1])/2;
  }
  customFrames.push({offset:middle,opacity:1,x:0,y:0,scale:1,rotation:0});
  paintFrames(); render();
  $('keyframes').lastElementChild.querySelector('input').focus();
});
$('grid-style').addEventListener('click',()=>{
  form.elements.strokeWidth.value = '2';
  form.elements.trackColor.value = '#cbd5e1';
  form.elements.color.value = '#2563eb';
  form.elements.stagger.value = '80';
  form.elements.easing.value = 'linear';
  form.elements.trackOpacity.value = '1';
  form.elements.packetLength.value = '';
  form.elements.packetCount.value = '1';
  form.elements.signalOpacity.value = '';
  render();
});
$('generate-grid').addEventListener('click',()=>{
  try {
    const path = generateGrid({pattern:$('grid-pattern').value,density:$('grid-density').value,seed:$('grid-seed').value,spacing:$('grid-spacing').value});
    importGeneration++;
    form.elements.path.value = path;
    form.elements.viewBox.value = '0 0 100 100';
    $('layout').value = '';
    $('generator-status').textContent = 'Generated '+path.split('\n').length+' paths.';
    render();
  } catch (error) { $('generator-status').textContent = error.message; }
});
function restoreSettings(restored) {
  $('preset-search').value='';
  populatePresets();
  importGeneration++;
  for (const [name,value] of Object.entries(restored)) {
    const field = form.elements.namedItem(name);
    if (!field || value === null) continue;
    if (['iterations','easing'].includes(name) && !Array.from(field.options).some(o=>o.value===String(value))) field.append(new Option(name==='iterations'?value+' times':String(value),String(value)));
    field.value = String(value);
  }
  customFrames = (restored.frames ?? defaultFrames).map(f=>({...f}));
  lastPreset = restored.preset;
  $('layout').value = '';
  paintFrames();
  render();
}
$('restore-composition').addEventListener('click',()=>{
  try {
    restoreSettings(loadComposition($('restore-json').value));
    $('restore-status').textContent = output ? 'Composition restored.' : 'Composition could not be rendered.';
  } catch (error) { $('restore-status').textContent = error.message; }
});
$('layout').addEventListener('change',()=>{
  if (Object.hasOwn(layouts,$('layout').value)) {
    importGeneration++;
    form.elements.path.value = layouts[$('layout').value];
    if ($('layout').value.startsWith('network-') && ['electron-flow','grid-trace-flow'].includes(select.value)) {
      form.elements.propagation.value='network';
      form.elements.trigger.value='load';
      form.elements.networkSources.value=$('layout').value==='network-dual-source'?'1,2':'1';
    }
    form.elements.viewBox.value = '0 0 100 100';
    $('import-status').textContent = '';
    render();
  }
});
$('svg-import').addEventListener('change',async()=>{
  const id = ++importGeneration;
  const file = $('svg-import').files?.[0];
  if (!file) return;
  try {
    if (file.size > 65536) throw new Error('SVG must be at most 64 KiB.');
    const parsed = importSVG(await file.text());
    if (id !== importGeneration) return;
    form.elements.path.value = parsed.path;
    form.elements.viewBox.value = parsed.viewBox;
    $('layout').value = '';
    $('import-status').textContent = 'Imported path geometry.';
    render();
  } catch (error) {
    if (id === importGeneration) $('import-status').textContent = error.message;
  } finally {
    if (id === importGeneration) $('svg-import').value = '';
  }
});
const curveFields=['ease-x1','ease-y1','ease-x2','ease-y2'];
function renderCurve() {
  try {
    const value=normalizeEasing('cubic-bezier('+curveFields.map(id=>$(id).value).join(',')+')');
    const [x1,y1,x2,y2]=curveFields.map(id=>Number($(id).value));
    $('ease-curve').setAttribute('d','M0 100 C'+(x1*100)+' '+(100-y1*100)+' '+(x2*100)+' '+(100-y2*100)+' 100 0');
    $('easing-status').textContent=value;
    return value;
  } catch(error) { $('easing-status').textContent=error.message;return null; }
}
for(const id of curveFields) $(id).addEventListener('input',renderCurve);
$('apply-easing').addEventListener('click',()=>{
  const value=renderCurve();if(!value)return;
  const field=form.elements.easing;
  if(!Array.from(field.options).some(o=>o.value===value)) field.append(new Option(value,value));
  field.value=value;render();
});
renderCurve();
$('generate-network').addEventListener('click',()=>{
  try {
    const path=generateNetwork({depth:$('network-depth').value,seed:$('network-seed').value});
    importGeneration++;
    form.elements.path.value=path;form.elements.viewBox.value='0 0 100 100';
    form.elements.trigger.value='load';form.elements.propagation.value='network';form.elements.networkSources.value='1';
    $('layout').value='';render();
    $('network-status').textContent=path.split('\n').length+' connected traces generated.';
  }catch(error){$('network-status').textContent=error.message;}
});
form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('input', event => {
  if (event.target.id.startsWith('ease-') || ['network-depth','network-seed'].includes(event.target.id) || ['preset-search','svg-import','layout','grid-pattern','grid-density','grid-seed','grid-spacing'].includes(event.target.id)) return;
  if ([form.elements.path,form.elements.viewBox,select].includes(event.target)) importGeneration++;
  render();
});
$('replay').addEventListener('click', render);
$('format').addEventListener('change', showCode);
const animations = () => $('preview').getAnimations({subtree:true});
$('pause').addEventListener('click', () => {
  const active = animations();
  if (!active.length) return;
  const paused = active.every(animation=>animation.playState==='paused');
  for (const animation of active) { autoPaused.delete(animation); paused ? animation.play() : animation.pause(); }
});
$('seek').addEventListener('input', () => {
  let active = animations();
  const position = Number($('seek').value);
  const expected = settings && ['stroke','circuit','grid'].includes(settings.kind) ? settings.paths.length : 1;
  if (active.length < expected && settings) {
    const wasChecked = $('preview').querySelector('input[type=checkbox]')?.checked;
    render();
    const toggle = $('preview').querySelector('input[type=checkbox]');
    if (toggle && wasChecked) toggle.checked = true;
    active = animations();
    $('seek').value = String(position);
  }
  if (!active.length) return;
  const span = Math.max(...pathTimings(settings).map(t=>t.delay+t.duration))-settings.delay;
  for (const animation of active) {
    autoPaused.delete(animation);
    animation.pause();
    animation.currentTime = settings.delay + span * position / 100;
  }
});
$('copy').addEventListener('click', async () => {
  const code = $('code').value;
  try {
    await copyText(code);
    if ($('code').value === code) $('copy-status').textContent = 'Copied to clipboard.';
  } catch {
    if ($('code').value === code) {
      $('code').focus();
      $('code').select();
      $('copy-status').textContent = 'Clipboard unavailable. Copy the selected code manually.';
    }
  }
});
$('select').addEventListener('click', () => { $('code').focus(); $('code').select(); });
function showLayerCode() {
  $('layer-code').value = layerOutput?.[$('layer-format').value] ?? '';
  $('copy-layers').disabled = !layerOutput;
}
function renderLayers() {
  if (layerSheet) document.adoptedStyleSheets = document.adoptedStyleSheets.filter(s=>s!==layerSheet);
  layerSheet = layerOutput = null;
  $('layer-preview').replaceChildren();
  $('layers').replaceChildren();
  for (const [i,layer] of layers.entries()) {
    const item = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = layer.preset+' · '+layer.duration+' ms · '+layer.color;
    item.append(label);
    const controls = document.createElement('div'); controls.className='syn-cluster';
    for (const [text,action,disabled] of [
      ['Edit',()=>{ restoreSettings(layer); },false],
      ['Replace',()=>{if (output && ['stroke','circuit','grid'].includes(settings.kind) && settings.trigger==='load') { layers[i]=settings; renderLayers(); } else $('layer-status').textContent='Choose an on-load SVG trace first.';},false],
      ['Move up',()=>{[layers[i-1],layers[i]]=[layers[i],layers[i-1]];renderLayers();},i===0],
      ['Remove',()=>{layers.splice(i,1);renderLayers();},false],
    ]) {
      const button=document.createElement('button');
      button.type='button'; button.className='syn-button'; button.textContent=text; button.disabled=disabled;
      button.setAttribute('aria-label',text+' layer '+(i+1)); button.addEventListener('click',action); controls.append(button);
    }
    item.append(controls); $('layers').append(item);
  }
  try {
    if (layers.length) {
      layerOutput=buildLayerStack({layers,backgroundColor:$('layer-background').value,pathBudget:$('layer-budget').value,mask:$('layer-mask').value,maskStrength:$('layer-mask-strength').value},id=>findFrames($('motion-styles').sheet.cssRules,'syn-animate-'+id));
      layerSheet=new CSSStyleSheet(); layerSheet.replaceSync(layerOutput.css);
      document.adoptedStyleSheets=[...document.adoptedStyleSheets,layerSheet];
      const template=document.createElement('template');template.innerHTML=layerOutput.html;
      $('layer-preview').replaceChildren(template.content);
    }
    $('layer-status').textContent=layers.length+' / 4 layers';
  } catch(error) { $('layer-status').textContent=error.message; }
  $('replay-layers').disabled=$('pause-layers').disabled=!layerOutput;
  $('add-layer').disabled=!output || layers.length>=4 || !['stroke','grid','circuit'].includes(settings?.kind) || settings?.trigger!=='load';
  showLayerCode();
  updatePreviewSuspension();
}
$('add-layer').addEventListener('click',()=>{if (!output || layers.length>=4 || !['stroke','grid','circuit'].includes(settings.kind) || settings.trigger!=='load') return; layers.push(settings); renderLayers();});
for(const id of ['layer-background','layer-mask','layer-mask-strength','layer-budget']) $(id).addEventListener('input',renderLayers);
$('replay-layers').addEventListener('click',renderLayers);
$('pause-layers').addEventListener('click',()=>{const active=$('layer-preview').getAnimations({subtree:true});const paused=active.every(a=>a.playState==='paused');for(const animation of active){autoPaused.delete(animation);paused?animation.play():animation.pause();}});
$('layer-format').addEventListener('change',showLayerCode);
$('restore-layers').addEventListener('click',()=>{
  try {
    const stack=loadLayerStack($('restore-layers-json').value);
    layers=stack.layers; $('layer-background').value=stack.backgroundColor; $('layer-budget').value=String(stack.pathBudget); $('layer-mask').value=stack.mask; $('layer-mask-strength').value=String(stack.maskStrength);
    renderLayers();
  } catch(error) { $('layer-status').textContent=error.message; }
});
$('copy-layers').addEventListener('click',async()=>{
  const code=$('layer-code').value;
  try { await copyText(code); if ($('layer-code').value===code) $('layer-status').textContent='Copied layered code.'; }
  catch { if ($('layer-code').value===code) { $('layer-code').focus(); $('layer-code').select(); $('layer-status').textContent='Copy the selected code manually.'; } }
});
const visibility=new Map(), autoPaused=new Set();
function updatePreviewSuspension() {
  for(const animation of autoPaused) if(animation.playState==='idle'||!animation.effect?.target?.isConnected) autoPaused.delete(animation);
  for(const id of ['preview','layer-preview']){
    const node=$(id), suspend=$('suspend-offscreen').checked && visibility.get(node)===false;
    for(const animation of node.getAnimations({subtree:true})){
      if(suspend && animation.playState==='running' && !(id==='preview'&&settings?.trigger==='scroll')) {animation.pause();autoPaused.add(animation);}
      else if(!suspend&&autoPaused.delete(animation)) animation.play();
    }
  }
}
const previewObserver=new IntersectionObserver(entries=>{for(const entry of entries) visibility.set(entry.target,entry.isIntersecting);updatePreviewSuspension();});
for(const id of ['preview','layer-preview']) previewObserver.observe($(id));
$('suspend-offscreen').addEventListener('change',updatePreviewSuspension);
for(const recipe of gallery) $('gallery-recipe').append(new Option(recipe.title,recipe.id));
$('gallery-recipe').addEventListener('change',()=>{$('gallery-description').textContent=gallery.find(r=>r.id===$('gallery-recipe').value)?.description??'';});
$('load-gallery').addEventListener('click',()=>{
  try {
    const stack=getGalleryComposition($('gallery-recipe').value);
    layers=stack.layers; $('layer-background').value=stack.backgroundColor; $('layer-budget').value=String(stack.pathBudget); $('layer-mask').value=stack.mask; $('layer-mask-strength').value=String(stack.maskStrength);renderLayers();
  }catch(error){$('layer-status').textContent=error.message;}
});
reducedMotion.addEventListener('change',()=>{render();renderLayers();});

let drawing=[], drawPath=0, drawNode=0, dragging=false;
const canvas=$('path-canvas');
const ns='http://www.w3.org/2000/svg';
function paintDrawing(){
  canvas.replaceChildren();
  $('draw-path').replaceChildren(...drawing.map((_,i)=>new Option('Path '+(i+1),String(i))));
  drawPath=Math.min(drawPath,Math.max(0,drawing.length-1));$('draw-path').value=String(drawPath);
  const points=drawing[drawPath]??[];
  $('draw-node').replaceChildren(...points.map((_,i)=>new Option('Node '+(i+1),String(i))));
  drawNode=Math.min(drawNode,Math.max(0,points.length-1));$('draw-node').value=String(drawNode);
  if(points[drawNode]){ $('draw-x').value=String(points[drawNode][0]);$('draw-y').value=String(points[drawNode][1]); }
  for(const [i,path] of drawing.entries()){
    if(path.length>1){const line=document.createElementNS(ns,'polyline');line.setAttribute('points',path.map(p=>p.join(',')).join(' '));line.setAttribute('fill','none');line.setAttribute('stroke',i===drawPath?'#2563eb':'#94a3b8');line.setAttribute('stroke-width','1');canvas.append(line);}
    for(const [j,p] of path.entries()){
      const circle=document.createElementNS(ns,'circle');circle.setAttribute('cx',p[0]);circle.setAttribute('cy',p[1]);circle.setAttribute('r',i===drawPath&&j===drawNode?'2':'1.5');circle.setAttribute('fill',i===drawPath&&j===drawNode?'#2563eb':'#64748b');circle.dataset.path=String(i);circle.dataset.node=String(j);canvas.append(circle);
    }
  }
  $('apply-polylines').disabled=!drawing.length||drawing.some(p=>p.length<2);
}
function drawingAction(fn){try{fn();$('drawing-status').textContent='Drawing updated. Apply to replace the active geometry.';paintDrawing();}catch(error){$('drawing-status').textContent=error.message;}}
function coordinates(){
  const p=[$('draw-x').value,$('draw-y').value].map(v=>v.trim()===''?NaN:Number(v));
  if(p.some(n=>!Number.isFinite(n)||n<0||n>100))throw new TypeError('Invalid point');return p;
}
function appendPoint(p){if(!drawing.length)drawing.push([]);const path=drawing[drawPath];if(path.length>=64)throw new TypeError('Maximum 64 nodes per path');if(path.at(-1)?.join(',')===p.join(','))throw new TypeError('Duplicate point');path.push(p);drawNode=path.length-1;}
$('load-polylines').addEventListener('click',()=>drawingAction(()=>{if(form.elements.viewBox.value.trim()!=='0 0 100 100')throw new TypeError('Visual editor requires viewBox 0 0 100 100');drawing=parsePolylinePaths(form.elements.path.value);drawPath=drawNode=0;}));
$('new-polyline').addEventListener('click',()=>drawingAction(()=>{if(drawing.length>=16)throw new TypeError('Maximum 16 paths');drawing.push([]);drawPath=drawing.length-1;drawNode=0;}));
$('clear-polylines').addEventListener('click',()=>drawingAction(()=>{drawing=[];drawPath=drawNode=0;}));
$('draw-path').addEventListener('change',()=>{drawPath=Number($('draw-path').value);drawNode=0;paintDrawing();});
$('draw-node').addEventListener('change',()=>{drawNode=Number($('draw-node').value);paintDrawing();});
$('add-node').addEventListener('click',()=>drawingAction(()=>appendPoint(coordinates())));
$('move-node').addEventListener('click',()=>drawingAction(()=>{if(!drawing[drawPath]?.[drawNode])throw new TypeError('Select a node');drawing[drawPath][drawNode]=coordinates();}));
$('delete-node').addEventListener('click',()=>drawingAction(()=>{if(!drawing[drawPath]?.length)return;drawing[drawPath].splice(drawNode,1);if(!drawing[drawPath].length)drawing.splice(drawPath,1);}));
$('apply-polylines').addEventListener('click',()=>{try{const path=serializePolylinePaths(drawing);importGeneration++;form.elements.path.value=path;form.elements.viewBox.value='0 0 100 100';$('layout').value='';render();$('drawing-status').textContent='Drawing applied.';}catch(error){$('drawing-status').textContent=error.message;}});
function pointerPoint(e){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(canvas.getScreenCTM().inverse());return [p.x,p.y].map(n=>Math.round(Math.max(0,Math.min(100,n))*100)/100);}
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  if(e.target.dataset.path!==undefined){drawPath=Number(e.target.dataset.path);drawNode=Number(e.target.dataset.node);dragging=true;canvas.setPointerCapture(e.pointerId);paintDrawing();}
  else drawingAction(()=>appendPoint(pointerPoint(e)));
});
canvas.addEventListener('pointermove',e=>{if(dragging){drawing[drawPath][drawNode]=pointerPoint(e);paintDrawing();}});
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{dragging=false;});
paintDrawing();
paintFrames();
$('editor').hidden = false;
const initialPreset = editorPreset(location.search);
if (initialPreset) restoreSettings(normalize({preset:initialPreset}));
else render();
renderLayers();
