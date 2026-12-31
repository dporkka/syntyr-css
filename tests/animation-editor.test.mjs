import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { presets, normalize, buildExport } from '../examples/animation-editor-model.mjs';

const source = readFileSync(new URL('../src/motion.css', import.meta.url), 'utf8');
test('all editor presets have canonical CSS keyframes and opt-in selectors', () => {
  assert.ok(presets.filter(p => p.kind === 'css').length >= 23);
  assert.ok(presets.filter(p => p.kind === 'stroke').length >= 5);
  for (const {id} of presets) {
    assert.ok(source.includes('@keyframes syn-animate-' + id + ' '), id);
    assert.ok(source.includes('data-syn-animate="' + id + '"'), id);
  }
});
test('normalizes bounded timing and rejects unsafe path and color input', () => {
  assert.throws(() => normalize({preset:'unknown'}), /preset/i);
  assert.throws(() => normalize({preset:'stroke-draw', path:'M0 0"><script>'}), /path/i);
  assert.throws(() => normalize({preset:'stroke-draw', color:'red; }'}), /color/i);
  assert.throws(() => normalize({duration:'-1'}), /duration/i);
  assert.throws(() => normalize({easing:'ease; color:red'}), /easing/i);
  assert.equal(normalize({iterations:'infinite'}).iterations, 'infinite');
});
test('exports scoped standalone HTML and CSS with normalized stroke and reduced motion', () => {
  const settings = normalize({preset:'stroke-draw', path:'M 0 0 L 10 10', duration:800, delay:100, iterations:'3', direction:'alternate', color:'#123456', strokeWidth:4});
  const out = buildExport(settings, '@keyframes syn-animate-stroke-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }');
  assert.match(out.html, /pathLength="1"/);
  assert.match(out.html, /d="M 0 0 L 10 10"/);
  assert.match(out.css, /800ms/);
  assert.match(out.css, /100ms/);
  assert.match(out.css, /alternate/);
  assert.match(out.css, /prefers-reduced-motion: no-preference/);
  assert.match(out.embed, /<style>/);
  assert.doesNotMatch(out.embed, /<script|<link/);
  assert.match(out.syntyr, /data-syn-animate="stroke-draw"/);
  assert.notEqual(out.css, buildExport({...settings, duration:900}, '@keyframes syn-animate-stroke-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }').css);
});
test('does not export the wrong keyframes or arbitrary markup', () => {
  const s = normalize({preset:'fade-in'});
  assert.throws(() => buildExport(s,'@keyframes syn-animate-fade-out {to {opacity:0}}'), /keyframes/i);
  assert.throws(() => buildExport(s,'@keyframes syn-animate-fade-in {}</style><script>'), /keyframes/i);
});

test('electron circuit presets use canonical normalized stroke animations and visible static tracks', () => {
  const circuit = presets.filter(p => p.kind === 'circuit');
  assert.ok(circuit.length >= 6);
  for (const {id} of circuit) {
    assert.ok(source.includes('@keyframes syn-animate-' + id + ' '));
    assert.ok(source.includes('data-syn-animate="' + id + '"'));
  }
  const out = buildExport({preset:'electron-flow', path:'M 0 0 L 10 10\nM 10 0 L 20 10', stagger:125, delay:100}, '@keyframes syn-animate-electron-flow { from { stroke-opacity: 1; } to { stroke-opacity: 1; } }');
  assert.equal((out.html.match(/<path /g) || []).length, 4);
  assert.equal((out.html.match(/stroke-opacity="0"/g) || []).length, 2);
  assert.match(out.css, /225ms/);
  assert.match(out.syntyr, /--syn-animation-delay: 225ms/);
  assert.match(out.svg, /^<svg[\s\S]+<style>[\s\S]+<\/svg>$/);
  assert.doesNotMatch(out.svg, /<script|<link/);
});
test('multiple path data is bounded and every path is validated', () => {
  const s = normalize({preset:'stroke-draw', path:'M 1 2 L 3 4\nM 5 6 L 7 8', stagger:200, viewBox:'-10 -20 120 80'});
  assert.deepEqual(s.paths, ['M 1 2 L 3 4','M 5 6 L 7 8']);
  assert.equal(s.viewBox, '-10 -20 120 80');
  assert.throws(() => normalize({path:'M 1 2\n<script>'}), /path/i);
  assert.throws(() => normalize({path:Array(17).fill('M 1 2 L 3 4').join('\n')}), /path/i);
  assert.throws(() => normalize({viewBox:'0 0 -1 10'}), /viewBox/i);
  assert.throws(() => normalize({stagger:-1}), /stagger/i);
});
test('custom keyframes are ordered, bounded and generate a standalone React-compatible embed', () => {
  const frames = [
    {offset:100, opacity:1, x:0, y:0, scale:1, rotation:0},
    {offset:0, opacity:0, x:10, y:20, scale:.8, rotation:20}
  ];
  const s = normalize({preset:'custom', frames, trigger:'hover'});
  assert.deepEqual(s.frames.map(f=>f.offset), [0,100]);
  const out = buildExport(s);
  assert.match(out.css, /0% \{ opacity: 0; translate: 10px 20px; scale: 0.8; rotate: 20deg;/);
  assert.match(out.css, /:hover/);
  assert.match(out.css, /:focus-within/);
  assert.match(out.react, /className=/);
  assert.equal(out.syntyr, null);
  assert.throws(() => normalize({preset:'custom', frames:[frames[0], frames[0]]}), /keyframe/i);
  assert.throws(() => normalize({preset:'custom', frames:[{...frames[1], x:'0; color:red'}, frames[0]]}), /translate/i);
  assert.throws(() => normalize({trigger:'onclick'}), /trigger/i);
});

test('native click toggle is accessible, CSS-only and leaves SVG export disabled', () => {
  const out = buildExport({preset:'electron-flow', trigger:'click'}, '@keyframes syn-animate-electron-flow { from { stroke-opacity: 1; } to { stroke-opacity: 1; } }');
  assert.match(out.html, /<label><input type="checkbox"\/> Play animation<\/label>/);
  assert.match(out.css, /:has\(> label > input:checked\)/);
  assert.match(out.syntyr, /data-syn-animation-trigger="click"/);
  assert.equal(out.svg,null);
  assert.doesNotMatch(out.embed, /<script/);
});
test('scroll-linked export is guarded by feature detection and normalizes incompatible timing', () => {
  const out = buildExport({preset:'fade-in', trigger:'scroll', delay:300, iterations:'infinite'}, '@keyframes syn-animate-fade-in { from {opacity:0;} to {opacity:1;} }');
  assert.match(out.css, /@supports \(animation-timeline: view\(\)\)/);
  assert.match(out.css, /animation-timeline: --syn-embed-[\w-]+-view/);
  assert.match(out.css, /animation-range: entry 0% cover 50%/);
  assert.match(out.syntyr, /data-syn-animation-trigger="scroll"/);
  assert.equal(normalize({trigger:'scroll',delay:300,iterations:'infinite',stagger:50}).iterations,1);
  assert.equal(normalize({trigger:'scroll',delay:300,iterations:'infinite',stagger:50}).delay,0);
  assert.equal(normalize({trigger:'scroll',stagger:50}).stagger,0);
});

test('minimalist grid family provides four scoped keyframes and three bounded orthogonal layouts', () => {
  const grid = presets.filter(p => p.kind === 'grid');
  assert.deepEqual(grid.map(p=>p.id), ['grid-trace-flow','grid-trace-reverse','grid-trace-pulse','grid-trace-scan']);
  for (const {id} of grid) {
    assert.ok(source.includes('@keyframes syn-animate-' + id + ' '));
    assert.ok(source.includes('data-syn-animate="' + id + '"'));
  }
  for (const [name,count] of [['grid-square',10],['grid-columns',7],['grid-crosshatch',6]]) {
    const s = normalize({preset:'grid-trace-flow', layout:name});
    assert.equal(s.paths.length,count);
    assert.ok(s.paths.every(path=>/^M \d+ \d+ [HV] \d+$/.test(path)));
  }
});
test('grid defaults are deliberately thin and sparse, with overridable colors and stagger', () => {
  const s = normalize({preset:'grid-trace-flow'});
  assert.equal(s.paths.length,10);
  assert.equal(s.strokeWidth,2);
  assert.equal(s.trackColor,'#cbd5e1');
  assert.equal(s.color,'#2563eb');
  assert.equal(s.stagger,80);
  assert.equal(s.easing,'linear');
  assert.equal(s.iterations,1);
  const out = buildExport({...s,strokeWidth:1.5,trackColor:'#334155',color:'#e2e8f0'}, '@keyframes syn-animate-grid-trace-flow { from { stroke-opacity: 1; } to { stroke-opacity: 1; } }');
  assert.equal((out.html.match(/<path /g)||[]).length,20);
  assert.equal((out.html.match(/stroke-opacity="0"/g)||[]).length,10);
  assert.match(out.html,/stroke="#334155" stroke-width="1.5"/);
  assert.match(out.html,/stroke="#e2e8f0" stroke-width="1.875"/);
  assert.match(out.css,/720ms/);
  assert.match(out.svg,/<style>/);
  assert.doesNotMatch(out.embed,/<script|<link/);
});
test('grid input preserves explicit path and styling and rejects unknown layouts', () => {
  const s = normalize({preset:'grid-trace-scan',path:'M 0 0 H 100',strokeWidth:3,stagger:0,easing:'ease-in'});
  assert.deepEqual(s.paths,['M 0 0 H 100']);
  assert.equal(s.strokeWidth,3);
  assert.equal(s.stagger,0);
  assert.equal(s.easing,'ease-in');
  assert.throws(()=>normalize({preset:'grid-trace-flow',layout:'bad'}),/layout/i);
  assert.equal(normalize({preset:'electron-flow'}).strokeWidth,4);
});

test('irregular layouts and seeded procedural patterns are bounded and reproducible', async () => {
  const {layouts, generateGrid} = await import('../examples/animation-editor-model.mjs');
  for (const name of ['grid-asymmetric','grid-broken','grid-offset','grid-maze','grid-diagonal','grid-isometric','grid-hex','grid-dots']) {
    assert.ok(Object.hasOwn(layouts,name),name);
    assert.ok(normalize({preset:'grid-trace-flow',layout:name}).paths.length <= 16);
  }
  const a = generateGrid({pattern:'irregular',density:6,seed:42,spacing:12});
  assert.equal(a,generateGrid({pattern:'irregular',density:6,seed:42,spacing:12}));
  assert.notEqual(a,generateGrid({pattern:'irregular',density:6,seed:43,spacing:12}));
  assert.notEqual(a,generateGrid({pattern:'irregular',density:6,seed:42,spacing:20}));
  assert.equal(normalize({preset:'grid-trace-flow',path:a}).paths.length,12);
  assert.equal(normalize({preset:'grid-trace-flow',path:generateGrid({pattern:'orthogonal',density:8})}).paths.length,16);
  assert.throws(()=>generateGrid({density:9}),/density/i);
  assert.throws(()=>generateGrid({seed:-1}),/seed/i);
});
test('responsive background embeds keep layout outside reduced-motion media and content above the art', () => {
  const frames = '@keyframes syn-animate-grid-trace-flow { from {stroke-opacity:1;} to {stroke-opacity:1;} }';
  const out = buildExport({preset:'grid-trace-flow',presentation:'hero',backgroundColor:'#0f172a',trackOpacity:.4,packetLength:.09,signalOpacity:.6},frames);
  assert.match(out.html,/<svg[^>]*aria-hidden="true"/);
  assert.match(out.html,/Your content/);
  assert.match(out.css,/position: absolute/);
  assert.match(out.css,/pointer-events: none/);
  assert.ok(out.css.indexOf('position: absolute') < out.css.indexOf('@media (prefers-reduced-motion'));
  assert.match(out.css,/--syn-grid-packet-length: 0.09/);
  assert.match(out.css,/--syn-grid-signal-opacity: 0.6/);
  assert.match(out.html,/opacity="0.4"/);
  assert.equal(out.svg,null);
  assert.equal(out.syntyr,null);
  assert.doesNotMatch(out.embed,/<script|<link/);
  assert.throws(()=>normalize({preset:'grid-trace-flow',presentation:'hero',backgroundColor:'red;display:none'}),/color/i);
  assert.throws(()=>normalize({preset:'grid-trace-flow',packetLength:1}),/packet/i);
});
test('saved composition JSON round-trips normalized settings and rejects malformed or unsafe inputs', async () => {
  const {saveComposition, loadComposition} = await import('../examples/animation-editor-model.mjs');
  const s = normalize({preset:'grid-trace-scan',layout:'grid-asymmetric',presentation:'card',packetLength:.11,signalOpacity:.8});
  assert.deepEqual(loadComposition(saveComposition(s)),s);
  assert.throws(()=>loadComposition('{"version":2,"settings":{}}'),/version/i);
  assert.throws(()=>loadComposition('{"version":1,"settings":{"preset":"grid-trace-flow","path":"<script>"}}'),/path/i);
  assert.throws(()=>loadComposition('x'.repeat(65537)),/composition/i);
});

test('layered backgrounds preserve independent timings and preset styling in a bounded composition', async () => {
  const {buildLayerStack,saveLayerStack,loadLayerStack} = await import('../examples/animation-editor-model.mjs');
  const layers = [
    {preset:'grid-trace-flow',layout:'grid-offset',duration:1500,delay:200,color:'#2563eb',iterations:'infinite'},
    {preset:'electron-reverse',layout:'branch',duration:3200,delay:900,color:'#22c55e',iterations:2}
  ];
  const stack = {layers,backgroundColor:'#0f172a'};
  const frames = {'grid-trace-flow':'@keyframes syn-animate-grid-trace-flow { from {stroke-opacity:1;} to {stroke-opacity:1;} }','electron-reverse':'@keyframes syn-animate-electron-reverse { from {stroke-opacity:1;} to {stroke-opacity:1;} }'};
  const out = buildLayerStack(stack, id=>frames[id]);
  assert.match(out.css,/1500ms/);
  assert.match(out.css,/3200ms/);
  assert.match(out.css,/900ms/);
  assert.equal((out.html.match(/<svg /g)||[]).length,2);
  assert.match(out.html,/Your content/);
  assert.match(out.css,/pointer-events: none/);
  assert.doesNotMatch(out.embed,/<script|<link/);
  assert.deepEqual(loadLayerStack(saveLayerStack(stack)),loadLayerStack(saveLayerStack(loadLayerStack(saveLayerStack(stack)))));
  assert.throws(()=>buildLayerStack({layers:Array(5).fill(layers[0])},id=>frames[id]),/layer/i);
  assert.throws(()=>buildLayerStack({layers:[{preset:'fade-in'}]},id=>frames[id]),/layer/i);
  assert.throws(()=>buildLayerStack({layers:[{...layers[0],trigger:'click'}]},id=>frames[id]),/trigger/i);
});

test('packet count controls repeated signals without changing the period or allowing unsafe gaps', () => {
  const frames = '@keyframes syn-animate-grid-trace-flow { from {stroke-opacity:1;} to {stroke-opacity:1;} }';
  const s = normalize({preset:'grid-trace-flow',packetLength:.08,packetCount:4});
  assert.equal(s.packetCount,4);
  const out = buildExport(s,frames);
  assert.match(out.css,/--syn-grid-packet-length: 0.02;/);
  assert.match(out.css,/--syn-grid-packet-gap: 0.2300;/);
  assert.throws(()=>normalize({preset:'grid-trace-flow',packetCount:5}),/packet/i);
  assert.throws(()=>normalize({preset:'grid-trace-flow',packetCount:1.5}),/packet/i);
});

test('background masks are allowlisted, remain static under reduced motion, and cover the art only', async () => {
  const {buildLayerStack,loadLayerStack,saveLayerStack} = await import('../examples/animation-editor-model.mjs');
  const frames = id => '@keyframes syn-animate-'+id+' { from {stroke-opacity:1;} to {stroke-opacity:1;} }';
  const s = normalize({preset:'grid-trace-flow',presentation:'hero',mask:'clear-center',maskStrength:75});
  const out=buildExport(s,frames(s.preset));
  assert.match(out.css,/-art \{[^}]*mask-image: radial-gradient/);
  assert.ok(out.css.indexOf('mask-image:') < out.css.indexOf('@media (prefers-reduced-motion'));
  assert.match(out.css,/transparent 0%/);
  const stack={layers:[s],mask:'edge-fade',maskStrength:50};
  const composed=buildLayerStack(stack,frames);
  assert.match(composed.css,/-layers \{[^}]*mask-image: radial-gradient/);
  assert.equal(loadLayerStack(saveLayerStack(stack)).mask,'edge-fade');
  assert.throws(()=>normalize({mask:'url(https://example.org)'}),/mask/i);
  assert.throws(()=>normalize({maskStrength:101}),/mask/i);
});
test('gallery recipes are valid, distinct, bounded and exportable without runtime JavaScript', async () => {
  const {gallery,getGalleryComposition,buildLayerStack} = await import('../examples/animation-editor-model.mjs');
  assert.ok(gallery.length>=8);
  const configurations=new Set();
  for(const recipe of gallery) {
    const stack=getGalleryComposition(recipe.id);
    assert.ok(stack.layers.length<=4);
    configurations.add(JSON.stringify(stack));
    const out=buildLayerStack(stack,id=>'@keyframes syn-animate-'+id+' { from {stroke-opacity:1;} to {stroke-opacity:1;} }');
    assert.doesNotMatch(out.embed,/<script|<link/);
    assert.match(out.html,/Your content/);
  }
  assert.equal(configurations.size,gallery.length);
  assert.throws(()=>getGalleryComposition('__proto__'),/recipe/i);
});
test('organic geometry patterns are deterministic, valid and bounded across seeds',async()=>{
  const {generateGrid,layouts}=await import('../examples/animation-editor-model.mjs');
  for(const pattern of ['voronoi','triangular','contour','organic']) {
    assert.ok(Object.hasOwn(layouts,'grid-'+pattern));
    for(const density of [2,5,8]) {
      const data=generateGrid({pattern,density,seed:42});
      assert.equal(data,generateGrid({pattern,density,seed:42}));
      assert.notEqual(data,generateGrid({pattern,density,seed:43}));
      assert.ok(normalize({preset:'grid-trace-flow',path:data}).paths.length<=16);
      assert.doesNotMatch(data,/NaN|Infinity/);
    }
  }
});
test('visual polylines roundtrip without silently discarding unsupported curves',async()=>{
  const {parsePolylinePaths,serializePolylinePaths}=await import('../examples/animation-editor-model.mjs');
  assert.deepEqual(parsePolylinePaths('M 5 6 H 30 V 40 L 80 90'),[[[5,6],[30,6],[30,40],[80,90]]]);
  assert.equal(serializePolylinePaths([[[5,6],[30,6],[30,40]]]),'M 5 6 L 30 6 L 30 40');
  assert.throws(()=>parsePolylinePaths('M 1 2 C 3 4 5 6 7 8'),/polyline/i);
  assert.throws(()=>serializePolylinePaths([[[0,0],[0,0]]]),/point/i);
  assert.throws(()=>serializePolylinePaths([[[0,0],[101,1]]]),/point/i);
});

test('network propagation derives connected branch arrival times and rejects disconnected paths', async()=>{
  const {networkTiming}=await import('../examples/animation-editor-model.mjs');
  const path='M 10 50 L 40 50\nM 40 50 L 70 50\nM 40 50 L 40 90\nM 70 50 L 40 90';
  const times=networkTiming(path,1000,100);
  assert.deepEqual(times.map(t=>t.delay),[100,400,400,700]);
  assert.deepEqual(times.map(t=>t.duration),[300,300,400,500]);
  const out=buildExport({preset:'grid-trace-flow',path,propagation:'network',duration:1000,delay:100},'@keyframes syn-animate-grid-trace-flow {from {stroke-opacity:1;} to {stroke-opacity:1;} }');
  assert.match(out.css,/700ms/);
  assert.match(out.syntyr,/--syn-animation-duration: 500ms/);
  assert.throws(()=>networkTiming('M 1 1 L 2 2\nM 9 9 L 10 10',1000,0),/disconnected/i);
  assert.throws(()=>normalize({preset:'grid-trace-flow',propagation:'network',trigger:'scroll'}),/network/i);
});

test('layer rendering budget rejects excessive animated paths instead of silently dropping art',async()=>{
  const {normalizeLayerStack,saveLayerStack,loadLayerStack}=await import('../examples/animation-editor-model.mjs');
  const layers=[{preset:'grid-trace-flow',layout:'grid-square'},{preset:'grid-trace-flow',layout:'grid-square'}];
  assert.throws(()=>normalizeLayerStack({layers,pathBudget:16}),/budget/i);
  assert.equal(normalizeLayerStack({layers,pathBudget:32}).pathBudget,32);
  assert.equal(loadLayerStack(saveLayerStack({layers,pathBudget:32})).pathBudget,32);
  assert.throws(()=>normalizeLayerStack({layers,pathBudget:65}),/budget/i);
});

test('directional motion, page fades, shadow and circuit presets are discoverable and embeddable', async () => {
  const {searchPresets,layouts}=await import('../examples/animation-editor-model.mjs');
  for (const direction of ['up','down','left','right']) {
    for (const prefix of ['fade-in','fade-out','slide-out']) {
      const id=prefix+'-'+direction;
      assert.equal(normalize({preset:id}).kind,'css');
      assert.ok(searchPresets(id.replaceAll('-',' ')).some(p=>p.id===id));
    }
  }
  for(const id of ['page-fade-in','page-fade-out','shadow-bottom-pulse','electron-burst','electron-dual','electron-dotted','electron-comet']) {
    const entry=presets.find(p=>p.id===id);
    assert.ok(entry,id);
    assert.ok(source.includes('@keyframes syn-animate-'+id+' '));
    const out=buildExport({preset:id},'@keyframes syn-animate-'+id+' { from { opacity: 0; } to { opacity: 1; } }');
    assert.match(out.embed,/prefers-reduced-motion: no-preference/);
    assert.doesNotMatch(out.embed,/<script|<link/);
    if(entry.kind==='circuit') assert.ok(out.svg);
  }
  assert.ok(searchPresets('PCB').some(p=>p.id==='electron-comet'));
  assert.ok(searchPresets('scroll shadow').some(p=>p.id==='shadow-bottom-pulse'));
  for(const name of ['pcb','ring-bus','fanout','serpentine']) assert.ok(normalize({preset:'electron-comet',layout:name}).paths.length>1);
});

test('gallery uses the canonical preset catalog and produces a validated editor link for each preview', async () => {
  const {galleryEntries,editorPreset}=await import('../examples/animation-editor-model.mjs');
  const entries=galleryEntries();
  assert.equal(entries.length,presets.length);
  assert.equal(new Set(entries.map(e=>e.id)).size,presets.length);
  for (const entry of entries) {
    assert.equal(editorPreset(new URL(entry.editor,'https://example.test').search),entry.id);
    assert.equal(normalize({preset:entry.id}).iterations,1);
  }
  assert.ok(galleryEntries('pcb').every(e=>e.kind==='circuit'));
  assert.equal(editorPreset('?preset=%3Cscript%3E'),null);
  assert.equal(editorPreset('?preset=fade-in&preset=fade-out'),null);
});

test('multiple explicit network sources synchronize branches without inferring crossings', async()=>{
  const {networkTiming,pathTimings,layouts}=await import('../examples/animation-editor-model.mjs');
  const path='M 0 20 L 30 20\nM 0 80 L 30 80\nM 30 20 L 60 20\nM 30 80 L 60 80';
  assert.deepEqual(networkTiming(path,1000,50,'1,2').map(t=>t.delay),[50,50,350,350]);
  const settings=normalize({preset:'electron-flow',path,propagation:'network',networkSources:'1, 2',duration:1000,delay:50});
  assert.equal(settings.networkSources,'1,2');
  assert.deepEqual(pathTimings(settings).map(t=>t.delay),[50,50,350,350]);
  assert.throws(()=>networkTiming(path,1000,0,'1,1'),/source/i);
  assert.throws(()=>networkTiming(path,1000,0,'1,5'),/source/i);
  assert.throws(()=>networkTiming(path,1000,0,'1;2'),/source/i);
  assert.equal(networkTiming(layouts['network-fanout'],1000,0).length,5);
});

test('custom easing is canonicalized and rejects unbounded or injected CSS',async()=>{
  const {normalizeEasing}=await import('../examples/animation-editor-model.mjs');
  assert.equal(normalizeEasing('cubic-bezier( .2, -0.5, .8, 1.3 )'),'cubic-bezier(0.2, -0.5, 0.8, 1.3)');
  assert.equal(normalize({easing:'cubic-bezier(.2, -.5, .8, 1.3)'}).easing,'cubic-bezier(0.2, -0.5, 0.8, 1.3)');
  for(const value of ['cubic-bezier(-.1,0,.5,1)','cubic-bezier(0,9,1,1)','linear; color:red','cubic-bezier(0,0,1,NaN)']) assert.throws(()=>normalizeEasing(value),/easing/i);
});

test('timeline composes bounded non-overlapping steps, stagger and standalone static-safe export',async()=>{
  const {normalizeTimeline,buildTimelineExport,timelineRecipe,saveTimeline,loadTimeline}=await import('../examples/animation-editor-model.mjs');
  const input={targets:3,steps:[{preset:'fade-in-up',target:1,count:3,start:0,duration:300,stagger:80,easing:'ease-out'},{preset:'fade-out-up',target:1,count:3,start:800,duration:200,stagger:80,easing:'ease-in'}]};
  const result=normalizeTimeline(input);
  assert.equal(result.duration,1160);
  assert.deepEqual(result.tracks[1].map(s=>s.start),[80,880]);
  assert.deepEqual(loadTimeline(saveTimeline(input)),result);
  assert.throws(()=>normalizeTimeline({...input,steps:[input.steps[0],{...input.steps[1],start:200}]}),/overlap/i);
  assert.throws(()=>normalizeTimeline({targets:1,steps:[{preset:'electron-flow',target:1,start:0,duration:300}]}),/preset/i);
  assert.throws(()=>normalizeTimeline({targets:2,steps:[{preset:'fade-in',target:2,count:2,start:0,duration:300}]}),/target/i);
  const frames=id=>'@keyframes syn-animate-'+id+' { from {opacity:0;} to {opacity:1;} }';
  const out=buildTimelineExport(input,frames);
  assert.match(out.css,/prefers-reduced-motion: no-preference/);
  assert.match(out.css,/80ms/);assert.match(out.css,/880ms/);
  assert.equal((out.html.match(/data-syn-timeline-target=/g)||[]).length,3);
  assert.doesNotMatch(out.embed,/<script|<link/);
  assert.ok(normalizeTimeline(timelineRecipe('staggered-cards')).duration>0);
  assert.ok(normalizeTimeline(timelineRecipe('enter-hold-exit')).duration>0);
});

test('timeline clip moves snap as a group, preserve stagger and reject collisions atomically',async()=>{
  const {moveTimelineClip,timelineClips,timelineRecipe}=await import('../examples/animation-editor-model.mjs');
  const input=timelineRecipe('enter-hold-exit');
  const clips=timelineClips(input);
  assert.deepEqual(clips[1].map(c=>[c.stepIndex,c.start,c.offset]),[[0,90,90],[1,1190,90]]);
  const moved=moveTimelineClip(input,0,127,50);
  assert.equal(moved.steps[0].start,150);
  assert.equal(moved.tracks[1][0].start,240);
  assert.equal(input.steps[0].start,0);
  assert.throws(()=>moveTimelineClip(input,0,1000,50),/overlap/i);
  assert.throws(()=>moveTimelineClip(input,9,100,50),/clip/i);
  assert.throws(()=>moveTimelineClip(input,0,100,0),/snap/i);
});
test('finite repeated sequence preserves group timing and exports every cycle',async()=>{
  const {normalizeTimeline,saveTimeline,loadTimeline,buildTimelineExport,timelineRecipe}=await import('../examples/animation-editor-model.mjs');
  const input={...timelineRecipe('staggered-cards'),repeat:3,gap:100};
  const t=normalizeTimeline(input);
  assert.equal(t.cycleDuration,670);assert.equal(t.duration,2210);
  assert.deepEqual(t.tracks[0].map(s=>s.start),[0,770,1540]);
  assert.deepEqual(loadTimeline(saveTimeline(input)),t);
  const out=buildTimelineExport(input,id=>'@keyframes syn-animate-'+id+' {from {opacity:0} to {opacity:1}}');
  assert.match(out.css,/1540ms/);
  assert.throws(()=>normalizeTimeline({...input,repeat:9}),/repeat/i);
  assert.throws(()=>normalizeTimeline({...input,gap:30000}),/gap/i);
});
test('generated connected circuit trees are deterministic, bounded and traversable',async()=>{
  const {generateNetwork,networkTiming,parsePolylinePaths}=await import('../examples/animation-editor-model.mjs');
  for(const depth of [1,2,3]){
    const path=generateNetwork({depth,seed:17});
    assert.equal(path,generateNetwork({depth,seed:17}));
    assert.equal(parsePolylinePaths(path).length,2**(depth+1)-1);
    assert.equal(networkTiming(path,1000,0).length,2**(depth+1)-1);
  }
  assert.notEqual(generateNetwork({depth:3,seed:17}),generateNetwork({depth:3,seed:18}));
  assert.throws(()=>generateNetwork({depth:4,seed:17}),/depth/i);
  assert.throws(()=>generateNetwork({depth:2,seed:'evil'}),/seed/i);
});
