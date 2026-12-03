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
