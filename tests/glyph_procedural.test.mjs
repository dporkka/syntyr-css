import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeGlyph,buildGlyphExport,loadGlyphComposition,parseGlyphFrames,formatGlyphFrames,generateGlyphFrames} from '../examples/glyph-editor-model.mjs';
const css=readFileSync(new URL('../dist/syntyr.ascii.css',import.meta.url),'utf8');
test('multiline frames round trip and reserve a common row height',()=>{
 const frames=['aa\nbb','ab\nba','ba\nab','bb\naa'];
 assert.deepEqual(parseGlyphFrames(formatGlyphFrames(frames)),frames);
 assert.deepEqual(parseGlyphFrames('|\n/\n-\n\\'),['|','/','-','\\']);
 const out=buildGlyphExport({frames,duration:2400},css);
 assert.match(out.html,/--syn-glyph-rows:2/);
 assert.match(out.react,/"--syn-glyph-rows": 2/);
 assert.deepEqual(loadGlyphComposition(out.composition).frames,frames);
 assert.match(out.css,/clamp\(1, var\(--syn-glyph-rows, 1\), 4\)/);
});
test('invalid frame shapes and embedded controls are rejected',()=>{
 for(const bad of ['a\nb\nc\nd\ne','a\u0000','a\u202e','a\n','a\n\nb']){
  assert.throws(()=>normalizeGlyph({frames:[bad,bad,bad,bad],duration:2400}),/frame/i);
 }
 assert.throws(()=>normalizeGlyph({frames:['a\nb','a','a\nb','a\nb'],duration:2400}),/rows/i);
});
test('procedural families are deterministic, bounded and animated',()=>{
 for(const family of ['braille','ascii','unicode'])for(const pattern of ['wave','ripple','scan','network','equalizer','starfield']){
  const options={family,pattern,columns:8,rows:3,count:8,seed:42};
  const frames=generateGlyphFrames(options);
  assert.deepEqual(frames,generateGlyphFrames(options));
  assert.equal(frames.length,8);
  assert.ok(new Set(frames).size>1,pattern+' '+family);
  assert.ok(frames.every(f=>f.split('\n').length===3&&f.split('\n').every(row=>[...row].length===8)));
  assert.ok(frames.every(f=>family==='braille'?/^[\u2800-\u28ff\n]+$/.test(f):family==='ascii'?/^[\x20-\x7e\n]+$/.test(f):true));
  normalizeGlyph({frames,duration:4000});
 }
 assert.notDeepEqual(generateGlyphFrames({seed:1}),generateGlyphFrames({seed:2}));
 for(const options of [{columns:13},{rows:5},{count:5},{seed:-1},{pattern:'unknown'},{family:'unknown'}])assert.throws(()=>generateGlyphFrames(options));
});
