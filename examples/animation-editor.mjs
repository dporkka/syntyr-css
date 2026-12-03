import { presets, normalize, buildExport, layouts, defaultFrames, defaultPath, importSVG, generateGrid, saveComposition, loadComposition, buildLayerStack, loadLayerStack } from './animation-editor-model.mjs';
import { copyText } from '../dist/syntyr.copy.mjs';

const $ = id => document.getElementById(id);
const form = $('settings');
const select = form.elements.preset;
for (const [kind,label] of [['css','CSS website animations'],['stroke','SVG stroke animations'],['circuit','Electronic circuit traces'],['grid','Minimalist grid traces']]) {
  const group = document.createElement('optgroup');
  group.label = label;
  for (const {id} of presets.filter(p => p.kind === kind)) group.append(new Option(id.replaceAll('-', ' '), id));
  select.append(group);
}
select.append(new Option('Custom keyframes','custom'));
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
  for (const name of ['duration','delay','iterations','stagger']) form.elements[name].disabled = scroll;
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
  importGeneration++;
  for (const [name,value] of Object.entries(restored)) {
    const field = form.elements.namedItem(name);
    if (!field || value === null) continue;
    if (name === 'iterations' && !Array.from(field.options).some(o=>o.value===String(value))) field.append(new Option(value+' times',String(value)));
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
form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('input', event => {
  if (['svg-import','layout','grid-pattern','grid-density','grid-seed','grid-spacing'].includes(event.target.id)) return;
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
  for (const animation of active) paused ? animation.play() : animation.pause();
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
  const span = settings.duration + (['stroke','circuit','grid'].includes(settings.kind) ? (settings.paths.length-1)*settings.stagger : 0);
  for (const animation of active) {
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
      layerOutput=buildLayerStack({layers,backgroundColor:$('layer-background').value},id=>findFrames($('motion-styles').sheet.cssRules,'syn-animate-'+id));
      layerSheet=new CSSStyleSheet(); layerSheet.replaceSync(layerOutput.css);
      document.adoptedStyleSheets=[...document.adoptedStyleSheets,layerSheet];
      const template=document.createElement('template');template.innerHTML=layerOutput.html;
      $('layer-preview').replaceChildren(template.content);
    }
    $('layer-status').textContent=layers.length+' / 4 layers';
  } catch(error) { $('layer-status').textContent=error.message; }
  $('replay-layers').disabled=!layerOutput;
  $('add-layer').disabled=!output || layers.length>=4 || !['stroke','grid','circuit'].includes(settings?.kind) || settings?.trigger!=='load';
  showLayerCode();
}
$('add-layer').addEventListener('click',()=>{if (!output || layers.length>=4 || !['stroke','grid','circuit'].includes(settings.kind) || settings.trigger!=='load') return; layers.push(settings); renderLayers();});
$('layer-background').addEventListener('input',renderLayers);
$('replay-layers').addEventListener('click',renderLayers);
$('layer-format').addEventListener('change',showLayerCode);
$('restore-layers').addEventListener('click',()=>{
  try {
    const stack=loadLayerStack($('restore-layers-json').value);
    layers=stack.layers; $('layer-background').value=stack.backgroundColor;
    renderLayers();
  } catch(error) { $('layer-status').textContent=error.message; }
});
$('copy-layers').addEventListener('click',async()=>{
  const code=$('layer-code').value;
  try { await copyText(code); if ($('layer-code').value===code) $('layer-status').textContent='Copied layered code.'; }
  catch { if ($('layer-code').value===code) { $('layer-code').focus(); $('layer-code').select(); $('layer-status').textContent='Copy the selected code manually.'; } }
});
reducedMotion.addEventListener('change',()=>{render();renderLayers();});
paintFrames();
$('editor').hidden = false;
render();
renderLayers();
