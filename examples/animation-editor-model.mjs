// Editor-only model. Canonical named keyframes live in syntyr.motion.css.
export const presets = Object.freeze([
  ...('fade-in fade-out slide-up slide-down slide-left slide-right zoom-in zoom-out pop bounce pulse shake rotate rotate-in flip-in float wiggle heartbeat swing blur-in skew-in expand-in flip-out'.split(' ').map(id => Object.freeze({id, kind:'css'}))),
  ...('stroke-draw stroke-erase stroke-draw-erase stroke-flow stroke-pulse'.split(' ').map(id => Object.freeze({id, kind:'stroke'}))),
  ...('electron-flow electron-reverse electron-train electron-packet electron-surge electron-scan'.split(' ').map(id => Object.freeze({id, kind:'circuit'}))),
  ...('grid-trace-flow grid-trace-reverse grid-trace-pulse grid-trace-scan'.split(' ').map(id => Object.freeze({id, kind:'grid'}))),
]);
export const defaultPath = 'M 12 50 L 38 76 L 88 24';
export const layouts = Object.freeze({
  'grid-square': 'M 10 10 H 90\nM 10 30 H 90\nM 10 50 H 90\nM 10 70 H 90\nM 10 90 H 90\nM 10 10 V 90\nM 30 10 V 90\nM 50 10 V 90\nM 70 10 V 90\nM 90 10 V 90',
  'grid-columns': 'M 20 10 V 90\nM 40 10 V 90\nM 60 10 V 90\nM 80 10 V 90\nM 10 20 H 90\nM 10 50 H 90\nM 10 80 H 90',
  'grid-crosshatch': 'M 10 20 H 90\nM 10 50 H 90\nM 10 80 H 90\nM 20 10 V 90\nM 50 10 V 90\nM 80 10 V 90',
  "grid-asymmetric": "M 5 12 H 65\nM 20 34 H 95\nM 5 68 H 78\nM 38 90 H 95\nM 20 12 V 68\nM 65 12 V 34\nM 78 34 V 90\nM 38 68 V 90",
  "grid-broken": "M 5 15 H 36\nM 46 15 H 95\nM 5 45 H 68\nM 78 45 H 95\nM 15 82 H 55\nM 65 82 H 95\nM 25 5 V 35\nM 25 55 V 95\nM 70 5 V 38\nM 70 62 V 95",
  "grid-offset": "M 5 15 H 58 V 35 H 95\nM 5 40 H 30 V 58 H 95\nM 5 74 H 74 V 90 H 95\nM 18 5 V 40\nM 58 35 V 74\nM 86 5 V 35\nM 30 58 V 95",
  "grid-maze": "M 5 10 H 48 V 30 H 95\nM 5 42 H 25 V 75 H 65 V 95\nM 95 48 H 72 V 65 H 48 V 48 H 38\nM 5 90 H 15 V 58\nM 58 5 V 20 H 82\nM 95 90 H 82 V 75 H 65",
  "grid-diagonal": "M 5 35 L 35 5\nM 5 65 L 65 5\nM 5 95 L 95 5\nM 35 95 L 95 35\nM 65 95 L 95 65\nM 5 20 L 80 95\nM 20 5 L 95 80",
  "grid-isometric": "M 8 30 L 50 6 L 92 30 L 50 54 Z\nM 8 54 L 50 30 L 92 54 L 50 78 Z\nM 8 78 L 50 54 L 92 78 L 50 96 Z\nM 8 30 V 78\nM 50 54 V 96\nM 92 30 V 78\nM 29 18 V 66\nM 71 18 V 66",
  "grid-hex": "M 20 10 L 35 10 L 43 23 L 35 36 L 20 36 L 12 23 Z\nM 43 23 L 58 23 L 66 36 L 58 49 L 43 49 L 35 36\nM 66 10 L 81 10 L 89 23 L 81 36 L 66 36\nM 20 36 L 12 49 L 20 62 L 35 62 L 43 49\nM 58 49 L 66 62 L 81 62 L 89 49 L 81 36\nM 35 62 L 43 75 L 58 75 L 66 62\nM 43 75 L 35 88 L 20 88 L 12 75 L 20 62",
  "grid-dots": "M 10 10 h 0.5 M 30 10 h 0.5 M 50 10 h 0.5 M 70 10 h 0.5 M 90 10 h 0.5\nM 10 30 h 0.5 M 30 30 h 0.5 M 50 30 h 0.5 M 70 30 h 0.5 M 90 30 h 0.5\nM 10 50 h 0.5 M 30 50 h 0.5 M 50 50 h 0.5 M 70 50 h 0.5 M 90 50 h 0.5\nM 10 70 h 0.5 M 30 70 h 0.5 M 50 70 h 0.5 M 70 70 h 0.5 M 90 70 h 0.5\nM 10 90 h 0.5 M 30 90 h 0.5 M 50 90 h 0.5 M 70 90 h 0.5 M 90 90 h 0.5",
  chip: 'M 5 15 H 25 L 40 30 H 58 L 74 14 H 95\nM 5 38 H 25 L 39 52 H 65 L 80 38 H 95\nM 5 62 H 25 L 40 77 H 58 L 74 62 H 95\nM 5 85 H 18 L 32 71\nM 68 30 L 82 45 H 95',
  bus: 'M 5 15 H 95\nM 5 35 H 95\nM 5 55 H 95\nM 5 75 H 95\nM 5 95 H 95',
  branch: 'M 5 50 H 35 L 55 15 H 95\nM 35 50 H 95\nM 35 50 L 55 85 H 95\nM 55 15 V 35 H 80\nM 55 85 V 65 H 80',
  mesh: 'M 5 15 H 30 L 65 50 H 95\nM 5 85 H 30 L 65 50\nM 5 50 H 35 L 65 15 H 95\nM 35 50 L 65 85 H 95\nM 30 15 V 85',
});
export const defaultFrames = Object.freeze([
  Object.freeze({offset:0,opacity:0,x:0,y:16,scale:.9,rotation:0}),
  Object.freeze({offset:100,opacity:1,x:0,y:0,scale:1,rotation:0}),
]);
const easings = ['ease', 'ease-in', 'ease-out', 'ease-in-out', 'linear', 'cubic-bezier(.22, 1, .36, 1)'];
const directions = ['normal','reverse','alternate','alternate-reverse'];
function bounded(value, fallback, min, max, label) {
  const n = value === undefined ? fallback : typeof value === 'string' && value.trim() === '' ? NaN : Number(value);
  if (!Number.isFinite(n) || n < min || n > max) throw new TypeError('Invalid ' + label);
  return n;
}
export function normalizePaths(path) {
  if (typeof path !== 'string' || path.length > 16000) throw new TypeError('Invalid SVG path data');
  const paths = path.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  if (!paths.length || paths.length > 16 || paths.some(s => s.length > 4000 || !/^[Mm][0-9\s.,+\-eEMmLlHhVvCcSsQqTtAaZz]+$/.test(s))) throw new TypeError('Invalid SVG path data (1–16 paths, one per line)');
  return paths;
}
export function normalizeViewBox(value = '0 0 100 100') {
  if (typeof value !== 'string' || !/^[\d\s.,+\-eE]+$/.test(value)) throw new TypeError('Invalid viewBox');
  const n = value.trim().split(/[\s,]+/).map(Number);
  if (n.length !== 4 || n.some(v => !Number.isFinite(v) || Math.abs(v) > 1000000) || n[2] <= 0 || n[3] <= 0) throw new TypeError('Invalid viewBox');
  return n.join(' ');
}
export function normalizeFrames(frames = defaultFrames) {
  if (!Array.isArray(frames) || frames.length < 2 || frames.length > 12) throw new TypeError('Invalid keyframe count (2–12)');
  const out = frames.map(f => ({
    offset:bounded(f.offset, 0, 0, 100, 'keyframe offset'), opacity:bounded(f.opacity, 1, 0, 1, 'opacity'),
    x:bounded(f.x, 0, -500, 500, 'translate X'), y:bounded(f.y, 0, -500, 500, 'translate Y'),
    scale:bounded(f.scale, 1, .1, 3, 'scale'), rotation:bounded(f.rotation, 0, -720, 720, 'rotation'),
  })).sort((a,b)=>a.offset-b.offset);
  if (out[0].offset !== 0 || out.at(-1).offset !== 100 || new Set(out.map(f=>f.offset)).size !== out.length) throw new TypeError('Invalid keyframes: unique offsets with 0% and 100% required');
  return out;
}
// Bounded seeded generator: density is lines per axis, spacing is the edge inset in viewBox units.
export function generateGrid({pattern='irregular', density=5, seed=1, spacing=8} = {}) {
  if (!['orthogonal','irregular','staggered','diagonal'].includes(pattern)) throw new TypeError('Invalid grid pattern');
  density = bounded(density,5,2,8,'density');
  seed = bounded(seed,1,0,4294967295,'seed');
  spacing = bounded(spacing,8,4,24,'spacing');
  if (!Number.isInteger(density) || !Number.isInteger(seed)) throw new TypeError('Invalid density or seed');
  let state = seed >>> 0;
  const rand = () => ((state = (Math.imul(state,1664525)+1013904223) >>> 0) / 4294967296);
  const end = 100-spacing, step = (end-spacing)/(density-1);
  const f = v => Math.round(v*100)/100;
  const paths = [];
  if (pattern === 'diagonal') {
    for (let i=0;i<density;i++) {
      const p=spacing+i*step;
      paths.push('M '+f(spacing)+' '+f(p)+' L '+f(end)+' '+f(end-p+spacing));
      paths.push('M '+f(p)+' '+f(spacing)+' L '+f(end-p+spacing)+' '+f(end));
    }
    return normalizePaths(paths.join('\n')).join('\n');
  }
  for (let i=0;i<density;i++) {
    const p = spacing+i*step;
    for (const vertical of [false,true]) {
      const point = (u,v) => vertical ? f(v)+' '+f(u) : f(u)+' '+f(v);
      if (pattern === 'orthogonal') paths.push('M '+point(spacing,p)+' L '+point(end,p));
      else {
        const delta = Math.min(step*.35,7)*(rand()-.5);
        const q = Math.max(spacing,Math.min(end,p+delta));
        const start = spacing+(end-spacing)*rand()*.22;
        const stop = end-(end-spacing)*rand()*.22;
        const mid = start+(stop-start)*(.3+rand()*.4);
        if (pattern === 'staggered') {
          const bend = Math.max(spacing,Math.min(end,q+(i%2?1:-1)*step*.25));
          paths.push('M '+point(start,q)+' L '+point(mid,q)+' L '+point(mid,bend)+' L '+point(stop,bend));
        } else paths.push('M '+point(start,q)+' L '+point(stop,q));
      }
    }
  }
  return normalizePaths(paths.join('\n')).join('\n');
}
export function saveComposition(input) {
  return JSON.stringify({version:1,settings:normalize(input)},null,2);
}
export function loadComposition(source) {
  if (typeof source !== 'string' || source.length > 65536) throw new TypeError('Invalid composition size');
  let data;
  try { data = JSON.parse(source); } catch { throw new TypeError('Invalid composition JSON'); }
  if (data?.version !== 1) throw new TypeError('Unsupported composition version');
  if (!data.settings || typeof data.settings !== 'object' || Array.isArray(data.settings)) throw new TypeError('Invalid composition settings');
  return normalize(data.settings);
}
export function normalize(input = {}) {
  const preset = input.preset ?? 'fade-in';
  const entry = preset === 'custom' ? {kind:'custom'} : presets.find(p => p.id === preset);
  if (!entry) throw new TypeError('Invalid preset');
  const grid = entry.kind === 'grid';
  const easing = input.easing ?? (grid ? 'linear' : 'ease-out');
  const direction = input.direction ?? 'normal';
  const trigger = input.trigger ?? 'load';
  if (!easings.includes(easing)) throw new TypeError('Invalid easing');
  if (!directions.includes(direction)) throw new TypeError('Invalid direction');
  if (!['load','hover','click','scroll'].includes(trigger)) throw new TypeError('Invalid trigger');
  const iterations = input.iterations === 'infinite' ? 'infinite' : bounded(input.iterations, 1, 1, 20, 'iterations');
  if (iterations !== 'infinite' && !Number.isInteger(iterations)) throw new TypeError('Invalid iterations');
  if (input.layout !== undefined && !Object.hasOwn(layouts,input.layout)) throw new TypeError('Invalid layout');
  const paths = normalizePaths(input.path ?? (input.layout !== undefined ? layouts[input.layout] : grid ? layouts['grid-square'] : entry.kind === 'circuit' ? layouts.chip : defaultPath));
  const color = input.color ?? '#2563eb';
  const trackColor = input.trackColor ?? (grid ? '#cbd5e1' : '#64748b');
  const backgroundColor = input.backgroundColor ?? '#f8fafc';
  const presentation = input.presentation ?? 'inline';
  if (!['inline','responsive','hero','card'].includes(presentation)) throw new TypeError('Invalid presentation');
  const packetCount = bounded(input.packetCount,1,1,4,'packet count');
  if (!Number.isInteger(packetCount)) throw new TypeError('Invalid packet count');
  const packetDefault = preset === 'grid-trace-pulse' ? .04 : preset === 'grid-trace-scan' ? .12 : .06;

  if (![color,trackColor,backgroundColor].every(c => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c))) throw new TypeError('Invalid color');
  return {
    preset, kind:entry.kind, duration:bounded(input.duration, 800, 50, 10000, 'duration'),
    delay:trigger === 'scroll' ? 0 : bounded(input.delay, 0, 0, 5000, 'delay'), easing, direction, iterations:trigger === 'scroll' ? 1 : iterations, trigger,
    distance:bounded(input.distance, 16, 0, 100, 'distance'),
    scale:bounded(input.scale, .85, .1, 2, 'scale'),
    rotation:bounded(input.rotation, 360, -720, 720, 'rotation'),
    strokeWidth:bounded(input.strokeWidth, grid ? 2 : 4, .5, 20, 'stroke width'),
    stagger:trigger === 'scroll' ? 0 : bounded(input.stagger, grid ? 80 : 0, 0, 2000, 'stagger'),
    path:paths.join('\n'), paths, color, trackColor, viewBox:normalizeViewBox(input.viewBox),
    presentation:['stroke','circuit','grid'].includes(entry.kind) ? presentation : 'inline', backgroundColor,
    trackOpacity:bounded(input.trackOpacity,1,0,1,'track opacity'),
    packetCount, packetLength:bounded(input.packetLength,packetDefault,.01,.25,'packet length'),
    signalOpacity:bounded(input.signalOpacity,preset === 'grid-trace-scan' ? .85 : .9,0,1,'signal opacity'),
    frames:entry.kind === 'custom' ? normalizeFrames(input.frames) : null,
  };
}
// Strict geometry-only SVG importer; never insert source XML into the live DOM.
export function importSVG(source, Parser = globalThis.DOMParser) {
  if (typeof source !== 'string' || source.length > 65536 || /<!DOCTYPE|<!ENTITY/i.test(source) || !Parser) throw new TypeError('Invalid SVG import');
  const doc = new Parser().parseFromString(source, 'image/svg+xml');
  const root = doc.documentElement;
  if (root.localName !== 'svg' || root.namespaceURI !== 'http://www.w3.org/2000/svg' || doc.querySelector('parsererror')) throw new TypeError('Invalid SVG document');
  const paths = [];
  for (const node of [root,...root.querySelectorAll('*')]) {
    if (!['svg','g','path','title','desc'].includes(node.localName) || node.namespaceURI !== root.namespaceURI || (node !== root && node.localName === 'svg')) throw new TypeError('Unsupported SVG element: ' + node.localName);
    for (const attr of node.attributes) {
      if (attr.name === 'xmlns' && node === root) continue;
      if (attr.namespaceURI || !['viewBox','width','height','d','fill','stroke','stroke-width','stroke-linecap','stroke-linejoin','stroke-opacity','opacity','pathLength','id','class','role','aria-label','aria-hidden','focusable'].includes(attr.name)) throw new TypeError('Unsupported SVG attribute: ' + attr.name);
    }
    if (node.localName === 'path') paths.push((node.getAttribute('d') ?? '').replace(/\s+/g,' ').trim());
  }
  return {path:normalizePaths(paths.join('\n')).join('\n'),viewBox:normalizeViewBox(root.getAttribute('viewBox') ?? undefined)};
}
function identity(settings) {
  let a = 2166136261, b = 5381;
  for (const char of JSON.stringify(settings)) {
    const code = char.codePointAt(0);
    a = Math.imul(a ^ code, 16777619);
    b = Math.imul(b, 33) ^ code;
  }
  return 'syn-embed-' + (a >>> 0).toString(36) + '-' + (b >>> 0).toString(36);
}
function tokens(s, delay) {
  return '--syn-animation-duration: ' + s.duration + 'ms; --syn-animation-delay: ' + delay + 'ms; --syn-animation-easing: ' + s.easing + '; --syn-animation-iterations: ' + s.iterations + '; --syn-animation-direction: ' + s.direction + '; --syn-animation-distance: ' + s.distance + 'px; --syn-animation-scale: ' + s.scale + '; --syn-animation-rotation: ' + s.rotation + 'deg' + (s.kind === 'grid' ? '; --syn-grid-packet-length: '+Number((s.packetLength/s.packetCount).toFixed(4))+'; --syn-grid-packet-gap: '+((1-s.packetLength)/s.packetCount).toFixed(4)+'; --syn-grid-pulse-length: '+(Math.min(.6,s.packetLength*4)/s.packetCount).toFixed(4)+'; --syn-grid-pulse-gap: '+((1-Math.min(.6,s.packetLength*4))/s.packetCount).toFixed(4)+'; --syn-grid-signal-opacity: '+s.signalOpacity : '');
}
function jsx(markup) {
  const attrs = {class:'className', tabindex:'tabIndex','stroke-width':'strokeWidth','stroke-linecap':'strokeLinecap','stroke-linejoin':'strokeLinejoin','stroke-opacity':'strokeOpacity','vector-effect':'vectorEffect'};
  return markup.replace(/ (class|tabindex|stroke-width|stroke-linecap|stroke-linejoin|stroke-opacity|vector-effect)=/g, (_,attr)=>' '+attrs[attr]+'=').replace('tabIndex="0"','tabIndex={0}');
}
export function buildExport(input, keyframes) {
  const s = normalize(input);
  const name = 'syn-animate-' + s.preset;
  const custom = s.kind === 'custom';
  if (custom) keyframes = '@keyframes '+name+' { '+s.frames.map(f=>f.offset+'% { opacity: '+f.opacity+'; translate: '+f.x+'px '+f.y+'px; scale: '+f.scale+'; rotate: '+f.rotation+'deg; }').join(' ')+' }';
  if (typeof keyframes !== 'string' || !keyframes.startsWith('@keyframes ' + name + ' ') || /[<>]/.test(keyframes)) throw new TypeError('Invalid keyframes');
  const scope = identity(s), animation = scope + '-motion';
  const isSVG = ['stroke','circuit','grid'].includes(s.kind);
  const isCircuit = s.kind === 'circuit' || s.kind === 'grid';
  const background = s.presentation === 'hero' || s.presentation === 'card';
  const responsive = s.presentation !== 'inline';
  const count = isSVG ? s.paths.length : 1;
  const hover = s.trigger === 'hover', click = s.trigger === 'click', scroll = s.trigger === 'scroll';
  const toggle = click ? '<label><input type="checkbox"/> Play animation</label>' : '';
  const focus = hover ? ' tabindex="0" role="group" aria-label="Animation preview: hover or focus to play"' : '';
  const svgAttrs = 'xmlns="http://www.w3.org/2000/svg" viewBox="'+s.viewBox+'"'+(responsive?' width="100%" height="100%" preserveAspectRatio="xMidYMid '+(background?'slice':'meet')+'"':' width="160" height="160"');
  const pathAttrs = (path, color, width) => ' d="'+path+'" pathLength="1" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"'+(responsive?' vector-effect="non-scaling-stroke"':'');
  const content = (native) => {
    const marker = i => native ? 'data-syn-animate="'+s.preset+'" style="'+tokens(s,s.delay+i*s.stagger)+'"' : 'class="'+scope+'-p'+i+'"';
    if (!isSVG) return '<div '+marker(0)+'>Animated content</div>';
    return s.paths.map((path,i) => (isCircuit ? '<path'+pathAttrs(path,s.trackColor,s.strokeWidth)+(s.trackOpacity===1?'':' opacity="'+s.trackOpacity+'"')+' />\n' : '')+
      '<path '+marker(i)+pathAttrs(path,s.color,isCircuit ? s.strokeWidth*(s.kind === 'grid' ? 1.25 : 1.5) : s.strokeWidth)+(isCircuit ? ' stroke-opacity="0"' : '')+'/>').join('\n');
  };
  const svg = (contents, rootAttrs) => '<svg '+svgAttrs+' '+rootAttrs+'>'+contents+'</svg>';
  const art = svg(content(false), 'class="'+scope+'-art" aria-hidden="true" focusable="false"');
  const markup = background ? '<section class="'+scope+'"'+focus+'>'+art+toggle+'<div class="'+scope+'-content">Your content</div></section>' :
    isSVG && !click ? svg(content(false), 'class="'+scope+'"'+(hover ? focus : ' aria-hidden="true" focusable="false"')) :
    '<div class="'+scope+'"'+focus+'>'+toggle+(isSVG?art:content(false))+'</div>';
  const nativeContent = isSVG ? svg(content(true), 'aria-hidden="true" focusable="false"') : content(true);
  const syntyr = custom || responsive ? null : '<div class="syn-root"'+(s.trigger !== 'load' ? ' data-syn-animation-trigger="'+s.trigger+'"'+focus : '')+'>\n'+toggle+nativeContent+'\n</div>';
  const rgb = s.backgroundColor.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  const luminance = rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
  const foreground = luminance > .179 ? '#0f172a' : '#f8fafc';
  const layoutCSS = background ?
    '.'+scope+' { position: relative; isolation: isolate; overflow: hidden; box-sizing: border-box; width: 100%; min-height: '+(s.presentation==='hero'?'clamp(16rem, 40vw, 32rem)':'12rem')+'; background: '+s.backgroundColor+'; color: '+foreground+'; display: grid; place-content: center; padding: 2rem; }\n.'+scope+'-art { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: -1; }\n.'+scope+'-content { position: relative; }\n' :
    responsive ? '.'+scope+(click?' > svg':'')+' { display: block; width: 100%; height: auto; aspect-ratio: '+s.viewBox.split(' ').slice(2).join(' / ')+'; }\n' : '';
  const rule = Array.from({length:count},(_,i)=>{
      const delay = s.delay+i*s.stagger;
      return '  .'+scope+(hover?':is(:hover, :focus-within)':click?':has(> label > input:checked)':'')+' .'+scope+'-p'+i+' {\n    '+tokens(s,delay)+';\n    animation: '+animation+' '+s.duration+'ms '+s.easing+' '+delay+'ms '+s.iterations+' '+s.direction+';'+
        (scroll?'\n    animation-timeline: --'+scope+'-view;\n    animation-range: entry 0% cover 50%;\n    animation-duration: auto;':'')+'\n  }';
    }).join('\n');
  const scrollRules = '@supports (animation-timeline: view()) and (view-timeline-name: --'+scope+'-view) and (animation-range: entry 0% cover 50%) {\n  .'+scope+' { view-timeline-name: --'+scope+'-view; view-timeline-axis: block; }\n'+rule+'\n  }';
  const css = layoutCSS+'@media (prefers-reduced-motion: no-preference) {\n  '+keyframes.replace('@keyframes '+name,'@keyframes '+animation)+'\n'+(scroll?scrollRules:rule)+'\n}';
  const embed = '<style>\n'+css+'\n</style>\n'+markup;
  return {html:markup,css,embed,syntyr,svg:isSVG&&!click&&!background?markup.replace('>','>\n<style>\n'+css+'\n</style>\n'):null,react:'<>\n  <style>{'+JSON.stringify(css)+'}</style>\n  '+jsx(markup)+'\n</>'};
}

// Layer stacks intentionally use on-load SVG animations; each layer retains its own timing.
export function normalizeLayerStack(input) {
  if (!input || !Array.isArray(input.layers) || input.layers.length < 1 || input.layers.length > 4) throw new TypeError('Invalid layer count (1–4)');
  const layers = input.layers.map(layer=>{
    const s = normalize(layer);
    if (!['stroke','circuit','grid'].includes(s.kind)) throw new TypeError('Invalid layer: SVG trace presets only');
    if (s.trigger !== 'load') throw new TypeError('Invalid layer trigger: on-load only');
    return normalize({...s,presentation:'responsive'});
  });
  const backgroundColor = input.backgroundColor ?? '#f8fafc';
  if (typeof backgroundColor !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(backgroundColor)) throw new TypeError('Invalid background color');
  return {layers,backgroundColor};
}
export function saveLayerStack(input) {
  const json = JSON.stringify({version:1,stack:normalizeLayerStack(input)},null,2);
  if (json.length > 262144) throw new TypeError('Invalid layer composition size');
  return json;
}
export function loadLayerStack(source) {
  if (typeof source !== 'string' || source.length > 262144) throw new TypeError('Invalid layer composition size');
  let data;
  try { data = JSON.parse(source); } catch { throw new TypeError('Invalid layer composition JSON'); }
  if (data?.version !== 1) throw new TypeError('Unsupported layer composition version');
  return normalizeLayerStack(data.stack);
}
export function buildLayerStack(input, getFrames) {
  const s = normalizeLayerStack(input);
  const scope = identity(s)+'-stack';
  const exports = s.layers.map(layer=>buildExport(layer,getFrames(layer.preset)));
  const rgb = s.backgroundColor.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  const fg = rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722 > .179 ? '#0f172a' : '#f8fafc';
  const html = '<section class="'+scope+'"><div class="'+scope+'-layers" aria-hidden="true">'+exports.map(e=>e.html.replace('xMidYMid meet','xMidYMid slice')).join('\n')+'</div><div class="'+scope+'-content">Your content</div></section>';
  const css = '.'+scope+' { position: relative; isolation: isolate; overflow: hidden; box-sizing: border-box; width: 100%; min-height: clamp(16rem, 40vw, 32rem); display: grid; place-content: center; padding: 2rem; background: '+s.backgroundColor+'; color: '+fg+'; }\n.'+scope+'-layers { position: absolute; inset: 0; pointer-events: none; z-index: -1; }\n.'+scope+'-layers > svg { position: absolute; inset: 0; width: 100%; height: 100%; }\n.'+scope+'-content { position: relative; }\n'+exports.map(e=>e.css).join('\n');
  return {html,css,embed:'<style>\n'+css+'\n</style>\n'+html,react:'<>\n  <style>{'+JSON.stringify(css)+'}</style>\n  '+jsx(html)+'\n</>',composition:saveLayerStack(s)};
}
