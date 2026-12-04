// Editor-only model. Canonical named keyframes live in syntyr.motion.css.
export const presets = Object.freeze([
  ...('fade-in fade-out fade-in-up fade-out-up slide-out-up fade-in-down fade-out-down slide-out-down fade-in-left fade-out-left slide-out-left fade-in-right fade-out-right slide-out-right page-fade-in page-fade-out shadow-bottom-pulse slide-up slide-down slide-left slide-right zoom-in zoom-out pop bounce pulse shake rotate rotate-in flip-in float wiggle heartbeat swing blur-in skew-in expand-in flip-out'.split(' ').map(id => Object.freeze({id, kind:'css'}))),
  ...('stroke-draw stroke-erase stroke-draw-erase stroke-flow stroke-pulse'.split(' ').map(id => Object.freeze({id, kind:'stroke'}))),
  ...('electron-flow electron-reverse electron-train electron-packet electron-surge electron-scan electron-burst electron-dual electron-dotted electron-comet'.split(' ').map(id => Object.freeze({id, kind:'circuit'}))),
  ...('grid-trace-flow grid-trace-reverse grid-trace-pulse grid-trace-scan'.split(' ').map(id => Object.freeze({id, kind:'grid'}))),
]);
// Search human-friendly names and common use cases without a second inventory.
export function searchPresets(query = '') {
  const terms = String(query).toLowerCase().replaceAll('-', ' ').trim().split(/\s+/).filter(Boolean);
  return presets.filter(({id,kind}) => {
    const aliases = kind === 'circuit' ? 'pcb electronic circuit trace signal' :
      kind === 'grid' ? 'grid trace background' : kind === 'stroke' ? 'svg path stroke' :
      id.startsWith('shadow-') ? 'scroll shadow slider search bar overflow' :
      id.startsWith('page-') ? 'page route navigation transition' : 'css element motion';
    const haystack = id.replaceAll('-', ' ')+' '+aliases;
    return terms.every(term=>haystack.includes(term));
  });
}
export function galleryEntries(query = '') {
  return searchPresets(query).map(({id,kind}) => ({id,kind,editor:'animation-editor.html?preset='+encodeURIComponent(id)}));
}
export function editorPreset(search) {
  const values = new URLSearchParams(search).getAll('preset');
  return values.length === 1 && presets.some(p=>p.id===values[0]) ? values[0] : null;
}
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
  'grid-voronoi': generateGrid({pattern:'voronoi',density:6,seed:17}),
  'grid-triangular': generateGrid({pattern:'triangular',density:6,seed:17}),
  'grid-contour': generateGrid({pattern:'contour',density:6,seed:17}),
  'grid-organic': generateGrid({pattern:'organic',density:6,seed:17}),
  'network-fanout': 'M 5 50 L 35 50\nM 35 50 L 65 15 L 95 15\nM 35 50 L 65 38 L 95 38\nM 35 50 L 65 62 L 95 62\nM 35 50 L 65 85 L 95 85',
  'network-tree': 'M 5 50 L 30 50\nM 30 50 L 55 25\nM 30 50 L 55 75\nM 55 25 L 95 10\nM 55 25 L 95 40\nM 55 75 L 95 60\nM 55 75 L 95 90',
  'network-dual-source': 'M 5 20 L 35 20\nM 5 80 L 35 80\nM 35 20 L 65 50\nM 35 80 L 65 50\nM 65 50 L 95 50',
  pcb: 'M 5 15 H 30 L 45 30 H 72 V 50 H 95\nM 5 50 H 24 V 70 H 55 L 70 85 H 95\nM 5 85 H 20 L 35 70\nM 55 5 V 30\nM 72 50 V 70 H 95',
  'ring-bus': 'M 15 15 H 85 V 85 H 15 Z\nM 30 30 H 70 V 70 H 30 Z\nM 5 50 H 30\nM 70 50 H 95',
  fanout: 'M 5 50 H 30 L 60 15 H 95\nM 30 50 L 60 35 H 95\nM 30 50 L 60 65 H 95\nM 30 50 L 60 85 H 95',
  serpentine: 'M 5 15 H 85 V 35 H 15 V 55 H 85 V 75 H 15 V 95 H 95\nM 5 5 H 95 V 45 H 35\nM 35 65 H 95 V 85 H 35',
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
export function normalizeEasing(value) {
  if (easings.includes(value)) return value;
  if (typeof value !== 'string' || value.length > 96) throw new TypeError('Invalid easing');
  const match = /^cubic-bezier\(\s*(-?(?:\d+\.?\d*|\.\d+))\s*,\s*(-?(?:\d+\.?\d*|\.\d+))\s*,\s*(-?(?:\d+\.?\d*|\.\d+))\s*,\s*(-?(?:\d+\.?\d*|\.\d+))\s*\)$/.exec(value);
  if (!match) throw new TypeError('Invalid easing');
  const [x1,y1,x2,y2] = match.slice(1).map(Number);
  if (![x1,y1,x2,y2].every(Number.isFinite)||x1<0||x1>1||x2<0||x2>1||Math.abs(y1)>2||Math.abs(y2)>2) throw new TypeError('Invalid easing control points');
  return 'cubic-bezier('+[x1,y1,x2,y2].join(', ')+')';
}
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
  if (!['orthogonal','irregular','staggered','diagonal','voronoi','triangular','contour','organic'].includes(pattern)) throw new TypeError('Invalid grid pattern');
  density = bounded(density,5,2,8,'density');
  seed = bounded(seed,1,0,4294967295,'seed');
  spacing = bounded(spacing,8,4,24,'spacing');
  if (!Number.isInteger(density) || !Number.isInteger(seed)) throw new TypeError('Invalid density or seed');
  let state = seed >>> 0;
  const rand = () => ((state = (Math.imul(state,1664525)+1013904223) >>> 0) / 4294967296);
  const end = 100-spacing, step = (end-spacing)/(density-1);
  const f = v => Math.round(v*100)/100;
  const paths = [];
  if (pattern === 'voronoi') {
    // Clip each cell against the perpendicular bisectors of the other sites.
    const sites=Array.from({length:density},(_,i)=>[spacing+(end-spacing)*(.15+.7*(i%3+rand())/3),spacing+(end-spacing)*(.12+.76*(Math.floor(i/3)+rand())/Math.ceil(density/3))]);
    for (const a of sites) {
      let poly=[[spacing,spacing],[end,spacing],[end,end],[spacing,end]];
      for (const b of sites) {
        if (a===b) continue;
        const dx=b[0]-a[0],dy=b[1]-a[1],k=(b[0]**2+b[1]**2-a[0]**2-a[1]**2)/2;
        const side=p=>p[0]*dx+p[1]*dy-k;
        const next=[];
        for(let i=0;i<poly.length;i++){
          const p=poly[i],q=poly[(i+1)%poly.length],u=side(p),v=side(q);
          if(u<=0) next.push(p);
          if((u<=0)!==(v<=0)){const t=u/(u-v);next.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}
        }
        poly=next;
      }
      if(poly.length>=3) paths.push('M '+poly.map(p=>p.map(f).join(' ')).join(' L ')+' Z');
    }
  } else if (pattern === 'triangular') {
    const rows=Array.from({length:2},(_,r)=>Array.from({length:density},(_,i)=>[f(spacing+i*step),f(spacing+(end-spacing)*(r? .64+.24*rand():.12+.24*rand()))]));
    for(let i=0;i<density-1;i++){
      const a=rows[0][i],b=rows[0][i+1],c=rows[1][i],d=rows[1][i+1];
      paths.push('M '+[a,b,c,a].map(p=>p.join(' ')).join(' L '));
      paths.push('M '+[b,d,c].map(p=>p.join(' ')).join(' L '));
    }
  } else if (pattern === 'contour') {
    const cx=50+(rand()-.5)*8,cy=50+(rand()-.5)*8;
    for(let i=0;i<density;i++){
      const radius=(end-spacing)*(.12+.34*i/(density-1));
      const pts=Array.from({length:18},(_,j)=>{const t=j*Math.PI/9;const r=radius*(.85+.12*Math.sin(3*t+cx)+.03*rand());return [f(cx+r*Math.cos(t)),f(cy+r*Math.sin(t))];});
      paths.push('M '+pts.map(p=>p.join(' ')).join(' L ')+' Z');
    }
  } else if (pattern === 'organic') {
    for(let i=0;i<density;i++){
      const y=spacing+i*step,dy=step*.22;
      const c1=Math.max(spacing,Math.min(end,y+(rand()-.5)*dy*3)),c2=Math.max(spacing,Math.min(end,y+(rand()-.5)*dy*3));
      paths.push('M '+f(spacing)+' '+f(y)+' C '+f(spacing+(end-spacing)*.3)+' '+f(c1)+' '+f(spacing+(end-spacing)*.7)+' '+f(c2)+' '+f(end)+' '+f(y));
      paths.push('M '+f(y)+' '+f(spacing)+' C '+f(c2)+' '+f(spacing+(end-spacing)*.3)+' '+f(c1)+' '+f(spacing+(end-spacing)*.7)+' '+f(y)+' '+f(end));
    }
  }
  if(paths.length) return normalizePaths(paths.join('\n')).join('\n');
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
  const easing = normalizeEasing(input.easing ?? (grid ? 'linear' : 'ease-out'));
  const direction = input.direction ?? 'normal';
  const trigger = input.trigger ?? 'load';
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
  const mask = normalizeMask(input.mask,input.maskStrength);
  const packetCount = bounded(input.packetCount,1,1,4,'packet count');
  if (!Number.isInteger(packetCount)) throw new TypeError('Invalid packet count');
  const propagation = input.propagation ?? 'stagger';
  if(!['stagger','network'].includes(propagation)) throw new TypeError('Invalid propagation');
  if(propagation==='network' && (!['grid-trace-flow','electron-flow'].includes(preset)||trigger!=='load'||normalizeViewBox(input.viewBox)!=='0 0 100 100')) throw new TypeError('Network propagation requires forward-flow, on-load, 0 0 100 100 geometry');
  const networkSources = propagation==='network' ? sourceIndices(input.networkSources ?? '1',paths.length).map(i=>i+1).join(',') : '1';
  if(propagation==='network') networkTiming(paths.join('\n'),input.duration,input.delay,networkSources);
  const packetDefault = preset === 'grid-trace-pulse' ? .04 : preset === 'grid-trace-scan' ? .12 : .06;

  if (![color,trackColor,backgroundColor].every(c => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c))) throw new TypeError('Invalid color');
  return {
    preset, kind:entry.kind, duration:bounded(input.duration, 800, 50, 10000, 'duration'),
    delay:trigger === 'scroll' ? 0 : bounded(input.delay, 0, 0, 5000, 'delay'), easing:propagation==='network'?'linear':easing, direction:propagation==='network'?'normal':direction, iterations:trigger === 'scroll'||propagation==='network' ? 1 : iterations, trigger, propagation, networkSources,
    distance:bounded(input.distance, 16, 0, 100, 'distance'),
    scale:bounded(input.scale, .85, .1, 2, 'scale'),
    rotation:bounded(input.rotation, 360, -720, 720, 'rotation'),
    strokeWidth:bounded(input.strokeWidth, grid ? 2 : 4, .5, 20, 'stroke width'),
    stagger:trigger === 'scroll'||propagation==='network' ? 0 : bounded(input.stagger, grid ? 80 : 0, 0, 2000, 'stagger'),
    path:paths.join('\n'), paths, color, trackColor, viewBox:normalizeViewBox(input.viewBox),
    presentation:['stroke','circuit','grid'].includes(entry.kind) ? presentation : 'inline', backgroundColor,
    trackOpacity:bounded(input.trackOpacity,1,0,1,'track opacity'),
    ...mask, packetCount, packetLength:bounded(input.packetLength,packetDefault,.01,.25,'packet length'),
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
  const timings=pathTimings(s);
  const count=timings.length;
  const hover = s.trigger === 'hover', click = s.trigger === 'click', scroll = s.trigger === 'scroll';
  const toggle = click ? '<label><input type="checkbox"/> Play animation</label>' : '';
  const focus = hover ? ' tabindex="0" role="group" aria-label="Animation preview: hover or focus to play"' : '';
  const svgAttrs = 'xmlns="http://www.w3.org/2000/svg" viewBox="'+s.viewBox+'"'+(responsive?' width="100%" height="100%" preserveAspectRatio="xMidYMid '+(background?'slice':'meet')+'"':' width="160" height="160"');
  const pathAttrs = (path, color, width) => ' d="'+path+'" pathLength="1" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"'+(responsive?' vector-effect="non-scaling-stroke"':'');
  const content = (native) => {
    const marker = i => native ? 'data-syn-animate="'+s.preset+'" style="'+tokens({...s,duration:timings[i].duration},timings[i].delay)+'"' : 'class="'+scope+'-p'+i+'"';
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
  const artMask = maskCSS(s);
  const layoutCSS = background ?
    '.'+scope+' { position: relative; isolation: isolate; overflow: hidden; box-sizing: border-box; width: 100%; min-height: '+(s.presentation==='hero'?'clamp(16rem, 40vw, 32rem)':'12rem')+'; background: '+s.backgroundColor+'; color: '+foreground+'; display: grid; place-content: center; padding: 2rem; }\n.'+scope+'-art { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: -1; '+artMask+' }\n.'+scope+'-content { position: relative; }\n' :
    responsive ? '.'+scope+(click?' > svg':'')+' { display: block; width: 100%; height: auto; aspect-ratio: '+s.viewBox.split(' ').slice(2).join(' / ')+'; }\n' : '';
  const rule = Array.from({length:count},(_,i)=>{
      const {delay,duration}=timings[i];
      return '  .'+scope+(hover?':is(:hover, :focus-within)':click?':has(> label > input:checked)':'')+' .'+scope+'-p'+i+' {\n    '+tokens({...s,duration},delay)+';\n    animation: '+animation+' '+duration+'ms '+s.easing+' '+delay+'ms '+s.iterations+' '+s.direction+';'+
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
  const pathBudget=bounded(input.pathBudget,64,1,64,'path budget');
  if(!Number.isInteger(pathBudget)||layers.reduce((n,l)=>n+l.paths.length,0)>pathBudget) throw new TypeError('Layer path budget exceeded');
  return {layers,backgroundColor,pathBudget,...normalizeMask(input.mask,input.maskStrength)};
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
  const artMask = maskCSS(s);
  const css = '.'+scope+' { position: relative; isolation: isolate; overflow: hidden; box-sizing: border-box; width: 100%; min-height: clamp(16rem, 40vw, 32rem); display: grid; place-content: center; padding: 2rem; background: '+s.backgroundColor+'; color: '+fg+'; }\n.'+scope+'-layers { position: absolute; inset: 0; pointer-events: none; z-index: -1; '+artMask+' }\n.'+scope+'-layers > svg { position: absolute; inset: 0; width: 100%; height: 100%; }\n.'+scope+'-content { position: relative; }\n'+exports.map(e=>e.css).join('\n');
  return {html,css,embed:'<style>\n'+css+'\n</style>\n'+html,react:'<>\n  <style>{'+JSON.stringify(css)+'}</style>\n  '+jsx(html)+'\n</>',composition:saveLayerStack(s)};
}

function normalizeMask(mask='none',maskStrength=60) {
  if(!['none','edge-fade','clear-center','fade-left','fade-right','fade-top','fade-bottom'].includes(mask)) throw new TypeError('Invalid mask');
  return {mask,maskStrength:bounded(maskStrength,60,0,100,'mask strength')};
}
function maskCSS(s) {
  if(s.mask==='none'||s.maskStrength===0) return '';
  const reach=Math.round(s.maskStrength*.65);
  const gradient=s.mask==='clear-center'?'radial-gradient(ellipse at center, transparent 0%, transparent '+Math.round(reach/2)+'%, black '+(reach+25)+'%)':
    s.mask==='edge-fade'?'radial-gradient(ellipse at center, black '+(100-reach)+'%, transparent 100%)':
    'linear-gradient(to '+({ 'fade-left':'right','fade-right':'left','fade-top':'bottom','fade-bottom':'top'}[s.mask])+', transparent 0%, black '+reach+'%)';
  return '-webkit-mask-image: '+gradient+'; mask-image: '+gradient+';';
}
const galleryRecipes=[
  ['architect','Architectural light','Square grid with a clean central reading area','#f8fafc','clear-center',[['grid-trace-flow','grid-asymmetric','#2563eb','#94a3b8',4000]]],
  ['night','Midnight network','Subtle electronic signals on a dark canvas','#0f172a','edge-fade',[['electron-flow','mesh','#38bdf8','#334155',3500],['grid-trace-reverse','grid-broken','#818cf8','#1e293b',5400]]],
  ['paper','Paper lattice','Warm, restrained geometric structure','#faf8f3','fade-left',[['grid-trace-scan','grid-isometric','#78716c','#d6d3d1',6000]]],
  ['cellular','Cellular map','Irregular cellular network','#071a19','clear-center',[['grid-trace-flow','grid-voronoi','#2dd4bf','#315956',5200]]],
  ['contour','Contour field','Quiet topographic rings','#f1f5f9','edge-fade',[['grid-trace-pulse','grid-contour','#475569','#cbd5e1',7000]]],
  ['organic','Organic weave','Soft curving intersecting paths','#f0fdfa','fade-bottom',[['grid-trace-flow','grid-organic','#0f766e','#99f6e4',5000]]],
  ['triad','Triangular mesh','Angular network with understated accent','#18181b','clear-center',[['grid-trace-reverse','grid-triangular','#c4b5fd','#52525b',4800]]],
  ['signal','Signal corridor','Layered diagonal and offset routes','#ffffff','fade-right',[['grid-trace-flow','grid-diagonal','#2563eb','#dbeafe',3000],['electron-packet','grid-offset','#0f766e','#e2e8f0',6500]]],
];
export const gallery=Object.freeze(galleryRecipes.map(([id,title,description])=>Object.freeze({id,title,description})));
export function getGalleryComposition(id) {
  const recipe=galleryRecipes.find(r=>r[0]===id);
  if(!recipe) throw new TypeError('Invalid gallery recipe');
  const [,,,backgroundColor,mask,rows]=recipe;
  return normalizeLayerStack({backgroundColor,mask,layers:rows.map(([preset,layout,color,trackColor,duration])=>({preset,layout,color,trackColor,duration,iterations:'infinite',easing:'linear',strokeWidth:1,stagger:120,trackOpacity:.55,signalOpacity:.7}))});
}
export function serializePolylinePaths(paths) {
  if(!Array.isArray(paths)||paths.length<1||paths.length>16) throw new TypeError('Invalid polyline count');
  return normalizePaths(paths.map(points=>{
    if(!Array.isArray(points)||points.length<2||points.length>64) throw new TypeError('Invalid polyline point count');
    const clean=points.map(p=>{
      if(!Array.isArray(p)||p.length!==2||p.some(n=>typeof n!=='number'||!Number.isFinite(n)||n<0||n>100)) throw new TypeError('Invalid point');
      return p.map(n=>Math.round(n*100)/100).join(' ');
    });
    if(clean.some((p,i)=>i>0&&p===clean[i-1])) throw new TypeError('Duplicate point');
    return 'M '+clean.join(' L ');
  }).join('\n')).join('\n');
}
export function parsePolylinePaths(data) {
  const paths=normalizePaths(data).map(path=>{
    const tokens=path.match(/[A-Za-z]|[-+]?(?:\d+\.?\d*|\.\d+)/g)||[];
    if(tokens.join('')!==path.replace(/[\s,]/g,'')) throw new TypeError('Invalid polyline syntax');
    const points=[];
    for(let i=0;i<tokens.length;){
      const command=tokens[i++];
      const number=()=>{const n=tokens[i++];if(n===undefined||!/^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(n)) throw new TypeError('Invalid polyline point');return Number(n);};
      if((command==='M'&&points.length===0)||(command==='L'&&points.length)) points.push([number(),number()]);
      else if(command==='H'&&points.length) points.push([number(),points.at(-1)[1]]);
      else if(command==='V'&&points.length) points.push([points.at(-1)[0],number()]);
      else throw new TypeError('Unsupported polyline command');
    }
    return points;
  });
  serializePolylinePaths(paths);
  return paths;
}

// Directed endpoint graph: earliest-arrival propagation, with equal speed in viewBox units.
// Only explicit shared endpoints connect; crossings and curved paths are not inferred.
function sourceIndices(value,count) {
  if(typeof value!=='string'||value.length>64||!/^\s*\d{1,2}(?:\s*,\s*\d{1,2})*\s*$/.test(value)) throw new TypeError('Invalid network source indices');
  const indices=value.split(',').map(v=>Number(v)-1);
  if(indices.length>16||new Set(indices).size!==indices.length||indices.some(i=>i<0||i>=count)) throw new TypeError('Invalid network source indices');
  return indices;
}
export function networkTiming(data,duration=1000,delay=0,sources='1') {
  duration=bounded(duration,1000,50,10000,'network speed');
  delay=bounded(delay,0,0,5000,'network delay');
  const paths=parsePolylinePaths(data);
  const edges=paths.map(points=>({from:points[0].join(','),to:points.at(-1).join(','),length:points.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0)}));
  const distance=new Map(sourceIndices(sources,edges.length).map(i=>[edges[i].from,0]));
  for(let i=0;i<edges.length;i++) {
    for(const e of edges) {
      if(!distance.has(e.from)) continue;
      const next=distance.get(e.from)+e.length;
      if(next<(distance.get(e.to)??Infinity)) distance.set(e.to,next);
    }
  }
  return edges.map(e=>{
    if(!distance.has(e.from)) throw new TypeError('Disconnected network: orient every trace from a selected source');
    const start=Math.round(distance.get(e.from)*duration/100)+delay;
    const span=Math.max(1,Math.round(e.length*duration/100));
    if(start+span>120000) throw new TypeError('Network duration exceeds 120 seconds');
    return {delay:start,duration:span};
  });
}
export function pathTimings(s) {
  if(s.propagation==='network') return networkTiming(s.path,s.duration,s.delay,s.networkSources);
  const count=['grid','stroke','circuit'].includes(s.kind)?s.paths.length:1;
  return Array.from({length:count},(_,i)=>({delay:s.delay+i*s.stagger,duration:s.duration}));
}

// Finite, deterministic per-target timelines. Repeated target intervals cannot
// overlap, so CSS animation lists never compete for the same properties.
export function normalizeTimeline(input) {
  if (!input || !Array.isArray(input.steps) || input.steps.length<1 || input.steps.length>16) throw new TypeError('Invalid timeline step count (1–16)');
  const integer=(v,f,min,max,label)=>{
    const n=bounded(v,f,min,max,label);
    if(!Number.isInteger(n)) throw new TypeError('Invalid '+label);
    return n;
  };
  const targets=integer(input.targets,3,1,8,'target count');
  const repeat=integer(input.repeat,1,1,4,'repeat');
  const gap=integer(input.gap,0,0,5000,'gap');
  const tracks=Array.from({length:targets},()=>[]);
  const steps=input.steps.map(step=>{
    if(!step || !presets.some(p=>p.id===step.preset&&p.kind==='css')) throw new TypeError('Invalid timeline preset');
    const target=integer(step.target,1,1,targets,'target');
    const count=integer(step.count,1,1,targets-target+1,'target count');
    const start=integer(step.start,0,0,30000,'start');
    const duration=integer(step.duration,400,50,10000,'duration');
    const stagger=integer(step.stagger,0,0,2000,'stagger');
    const easing=normalizeEasing(step.easing??'ease-out');
    for(let i=0;i<count;i++){
      const offset=start+i*stagger;
      if(offset+duration>30000) throw new TypeError('Timeline duration exceeds 30 seconds');
      tracks[target+i-1].push({preset:step.preset,start:offset,duration,easing});
    }
    return {preset:step.preset,target,count,start,duration,stagger,easing};
  });
  let duration=0;
  for(const track of tracks){
    track.sort((a,b)=>a.start-b.start);
    for(let i=0;i<track.length;i++){
      const step=track[i],end=step.start+step.duration;
      if(i&&track[i-1].start+track[i-1].duration>step.start) throw new TypeError('Overlapping timeline steps for the same target');
      duration=Math.max(duration,end);
    }
  }
  const cycleDuration=duration;
  duration=cycleDuration*repeat+gap*(repeat-1);
  if(duration>30000) throw new TypeError('Repeated timeline duration exceeds 30 seconds');
  if(tracks.reduce((n,track)=>n+track.length,0)*repeat>256) throw new TypeError('Repeated timeline exceeds animation budget');
  const expanded=tracks.map(track=>Array.from({length:repeat},(_,cycle)=>track.map(step=>({...step,start:step.start+cycle*(cycleDuration+gap)}))).flat());
  return {targets,steps,tracks:expanded,duration,cycleDuration,repeat,gap};
}
export function saveTimeline(input) {
  const {targets,steps,repeat,gap}=normalizeTimeline(input);
  return JSON.stringify({version:1,timeline:{targets,steps,...(repeat!==1?{repeat}:{}),...(gap?{gap}:{})}},null,2);
}
export function loadTimeline(source) {
  if(typeof source!=='string'||source.length>32768) throw new TypeError('Invalid timeline size');
  let data;try{data=JSON.parse(source)}catch{throw new TypeError('Invalid timeline JSON')}
  if(data?.version!==1) throw new TypeError('Invalid timeline version');
  return normalizeTimeline(data.timeline);
}
export function timelineRecipe(name) {
  if(name==='staggered-cards') return {targets:4,steps:[{preset:'fade-in-up',target:1,count:4,start:0,duration:400,stagger:90}]};
  if(name==='enter-hold-exit') return {targets:3,steps:[{preset:'fade-in-up',target:1,count:3,start:0,duration:350,stagger:90},{preset:'fade-out-up',target:1,count:3,start:1100,duration:250,stagger:90}]};
  if(name==='page-sections') return {targets:3,steps:[{preset:'page-fade-in',target:1,start:0,duration:300},{preset:'slide-right',target:2,start:300,duration:350},{preset:'fade-in-up',target:3,start:450,duration:400}]};
  if(name==='notification-stack') return {targets:3,steps:[{preset:'slide-left',target:1,count:3,start:0,duration:300,stagger:120},{preset:'fade-out-right',target:1,count:3,start:1800,duration:250,stagger:120}]};
  if(name==='dashboard-reveal') return {targets:4,steps:[{preset:'page-fade-in',target:1,start:0,duration:250},{preset:'fade-in-up',target:2,count:3,start:200,duration:350,stagger:100}]};
  if(name==='attention-wave') return {targets:4,repeat:3,gap:500,steps:[{preset:'pulse',target:1,count:4,start:0,duration:300,stagger:100}]};
  throw new TypeError('Unknown timeline recipe');
}
export function buildTimelineExport(input,getFrames) {
  const t=normalizeTimeline(input),scope=identity(t);
  const names=[...new Set(t.steps.map(s=>s.preset))];
  const definitions=names.map((id,i)=>{
    const source=getFrames(id),name='syn-animate-'+id;
    if(typeof source!=='string'||!source.startsWith('@keyframes '+name+' ')||/[<>]/.test(source)) throw new TypeError('Invalid timeline keyframes');
    return source.replace('@keyframes '+name,'@keyframes '+scope+'-'+i);
  });
  const rules=t.tracks.map((track,i)=>track.length?
    '.'+scope+' > [data-syn-timeline-target="'+(i+1)+'"] { animation: '+track.map(step=>scope+'-'+names.indexOf(step.preset)+' '+step.duration+'ms '+step.easing+' '+step.start+'ms 1 normal none').join(', ')+'; }':'').filter(Boolean);
  const html='<div class="'+scope+'">\n'+t.tracks.map((_,i)=>'  <div data-syn-timeline-target="'+(i+1)+'">Content '+(i+1)+'</div>').join('\n')+'\n</div>';
  const css='@media (prefers-reduced-motion: no-preference) {\n'+definitions.concat(rules).join('\n')+'\n}';
  return {html,css,embed:'<style>\n'+css+'\n</style>\n'+html,react:'<>\n  <style>{'+JSON.stringify(css)+'}</style>\n  '+jsx(html)+'\n</>',composition:saveTimeline(t)};
}

// The visible clip is a projection of one editable step, not an independent
// animation. Moving any staggered member moves the whole group atomically.
export function timelineClips(input) {
  const t=normalizeTimeline(input),tracks=Array.from({length:t.targets},()=>[]);
  for(const [stepIndex,step] of t.steps.entries()) {
    for(let cycle=0;cycle<t.repeat;cycle++) {
      for(let member=0;member<step.count;member++) {
        const offset=member*step.stagger+cycle*(t.cycleDuration+t.gap);
        tracks[step.target+member-1].push({stepIndex,cycle,offset,start:step.start+offset,duration:step.duration,preset:step.preset});
      }
    }
  }
  for(const track of tracks)track.sort((a,b)=>a.start-b.start);
  return tracks;
}
export function moveTimelineClip(input,stepIndex,start,snap=50) {
  const t=normalizeTimeline(input);
  if(!Number.isInteger(stepIndex)||stepIndex<0||stepIndex>=t.steps.length)throw new TypeError('Invalid timeline clip');
  if(!Number.isInteger(snap)||snap<1||snap>1000)throw new TypeError('Invalid snap interval');
  if(!Number.isFinite(start))throw new TypeError('Invalid clip start');
  const moved=Math.max(0,Math.round(start/snap)*snap);
  return normalizeTimeline({...t,steps:t.steps.map((s,i)=>i===stepIndex?{...s,start:moved}:s)});
}
// Directed binary-tree generator: one trunk and up to three branching levels.
// Distinct, shared integer endpoints are preserved exactly.
export function generateNetwork({depth=2,seed=1}={}) {
  depth=bounded(depth,2,1,3,'network depth');
  seed=bounded(seed,1,0,2147483647,'network seed');
  if(!Number.isInteger(depth)||!Number.isInteger(seed))throw new TypeError('Invalid network depth or seed');
  let state=seed>>>0;
  const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
  const paths=[[[4,50],[22,50]]];
  function branch(from,level,lo,hi) {
    if(level>depth)return;
    const mid=(lo+hi)/2;
    for(const [a,b] of [[lo,mid],[mid,hi]]) {
      const x=Math.round(22+level*74/depth);
      const y=Math.round((a+b)/2+(random()-.5)*(b-a)*.35);
      const to=[x,y];paths.push([from,to]);branch(to,level+1,a,b);
    }
  }
  branch([22,50],1,4,96);
  return serializePolylinePaths(paths);
}
