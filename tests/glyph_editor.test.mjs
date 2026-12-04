import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeGlyph, searchGlyphPresets, buildGlyphExport, loadGlyphComposition } from '../examples/glyph-editor-model.mjs';
const catalog=JSON.parse(readFileSync(new URL('../examples/glyph-presets.json',import.meta.url),'utf8'));
const css=readFileSync(new URL('../dist/syntyr.ascii.css',import.meta.url),'utf8');
test('catalog has 54 unique valid sequences and search by family and name',()=>{
  assert.equal(catalog.length,54);
  assert.equal(new Set(catalog.map(p=>p.id)).size,54);
  assert.equal(new Set(catalog.map(p=>JSON.stringify(p.frames))).size,54);
  for(const family of ['braille','ascii','unicode']){
    const entries=searchGlyphPresets(catalog,'',family);
    assert.equal(entries.length,18);
    for(const p of entries){
      assert.deepEqual(normalizeGlyph({frames:p.frames,duration:4000}).frames,p.frames);
      assert.ok(p.frames.every(f=>family==='ascii'?/^[\x20-\x7e]+$/.test(f):family==='braille'?/^[\u2800-\u28ff]+$/.test(f):true));
    }
  }
  assert.equal(searchGlyphPresets(catalog,'braille orbit','all')[0].id,'braille-orbit');
  assert.equal(searchGlyphPresets(catalog,'not-a-real-preset','all').length,0);
});
test('validates frame count, line length, duration, control characters and status',()=>{
  assert.throws(()=>normalizeGlyph({frames:['a','b','c'],duration:2000}),/frames/i);
  assert.throws(()=>normalizeGlyph({frames:['a','b','c','\n'],duration:2000}),/frame/i);
  assert.throws(()=>normalizeGlyph({frames:['a','b','c','x'.repeat(13)],duration:2000}),/frame/i);
  assert.throws(()=>normalizeGlyph({frames:['a','b','c','d'],duration:1999}),/duration/i);
  assert.throws(()=>normalizeGlyph({frames:Array(8).fill('a'),duration:3999}),/duration/i);
  assert.throws(()=>normalizeGlyph({frames:['a','b','c','d'],duration:5001}),/duration/i);
  assert.throws(()=>normalizeGlyph({frames:['a','b','c','d'],duration:2000,mode:'status',label:''}),/label/i);
});
test('escapes HTML and JSX and preserves real status outside hidden glyphs',()=>{
  const s={frames:['<','>','&','{x}'],duration:2400,mode:'status',label:'Loading <results> & data'};
  const out=buildGlyphExport(s,css);
  assert.match(out.html,/role="status"/);
  assert.match(out.html,/aria-hidden="true"/);
  assert.match(out.html,/Loading &lt;results&gt; &amp; data/);
  assert.match(out.html,/&lt;<\/span>/);
  assert.match(out.react,/className=/);
  assert.match(out.react,/\{"\{x\}"\}/);
  assert.doesNotMatch(out.embed,/<script|<link/);
  assert.match(out.css,/prefers-reduced-motion/);
  assert.deepEqual(loadGlyphComposition(out.composition),normalizeGlyph(s));
  assert.throws(()=>loadGlyphComposition('{"version":9}'),/composition/i);
});
test('decorative export does not add fake loading semantics and has deterministic output',()=>{
  const s={frames:['|','/','-','\\'],duration:2400};
  const out=buildGlyphExport(s,css);
  assert.doesNotMatch(out.html,/role="status"/);
  assert.equal(out.embed,buildGlyphExport(s,css).embed);
  assert.throws(()=>buildGlyphExport(s,'</style><script>'),/stylesheet/i);
});
