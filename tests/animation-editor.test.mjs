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
