import test from 'node:test';
import assert from 'node:assert/strict';
import {decodeBraille,encodeBraille,editGlyphFrames,transformBraille,composeBraille,buildGlyphSheet} from '../examples/glyph-visual-model.mjs';
import {generateGlyphFrames} from '../examples/glyph-editor-model.mjs';
test('all 256 Braille masks roundtrip, including blank and full cells',()=>{
 for(let n=0;n<256;n++){const s=String.fromCodePoint(0x2800+n);assert.equal(encodeBraille(decodeBraille(s)),s)}
 assert.deepEqual(decodeBraille('⠁'),[[1,0],[0,0],[0,0],[0,0]]);
 assert.throws(()=>decodeBraille('x'));
 assert.throws(()=>encodeBraille([[1]]));
});
test('frame edits preserve ordering, shape and source immutability',()=>{
 const f=['a','b','c','d'];
 assert.deepEqual(editGlyphFrames(f,1,'duplicate'),['a','b','b','c','d']);
 assert.deepEqual(editGlyphFrames(f,1,'insert'),['a','b','.','c','d']);
 assert.deepEqual(editGlyphFrames(f,1,'delete'),['a','c','d']);
 assert.deepEqual(editGlyphFrames(f,1,'left'),['b','a','c','d']);
 assert.deepEqual(editGlyphFrames(f,1,'right'),['a','c','b','d']);
 assert.deepEqual(f,['a','b','c','d']);
 assert.throws(()=>editGlyphFrames(Array(8).fill('x'),0,'duplicate'));
 assert.throws(()=>editGlyphFrames(['x'],0,'delete'));
 assert.throws(()=>editGlyphFrames(f,-1,'delete'));
});
test('pixel transforms operate across cell boundaries and preserve bounds',()=>{
 assert.equal(transformBraille('⠁⠀','mirror-x'),'⠀⠈');
 assert.equal(transformBraille('⠁','mirror-y'),'⡀');
 assert.equal(transformBraille('⠁','invert'),'⣾');
 assert.equal(transformBraille('⠁','shift-right'),'⠈');
 const s='⠁⠈\n⡀⢀';let a=s;for(let i=0;i<4;i++)a=transformBraille(a,'rotate');assert.equal(a,s);
 assert.throws(()=>transformBraille('⠁','rotate'));
 assert.throws(()=>transformBraille('x','invert'));
});
test('layer union is deterministic and refuses mismatched shape',()=>{
 assert.deepEqual(composeBraille(['⠁','⠂'],['⠈','⠐']),['⠉','⠒']);
 assert.throws(()=>composeBraille(['⠁'],['⠈','⠐']));
 assert.throws(()=>composeBraille(['⠁'],['⠈⠀']));
});
test('new procedural patterns are deterministic in all three families',()=>{
 for(const pattern of ['plasma','rain','particles','circuits','terrain','orbit'])for(const family of ['braille','ascii','unicode']){
 const opts={pattern,family,seed:42};const a=generateGlyphFrames(opts);
 assert.deepEqual(a,generateGlyphFrames(opts));assert.ok(new Set(a).size>1,pattern+' '+family);
 }
});
test('static SVG sprite sheet has escaped text and no executable or external content',()=>{
 const out=buildGlyphSheet({frames:['<','>','&','x'],duration:2400});
 assert.match(out,/^<svg /);assert.match(out,/&lt;/);assert.doesNotMatch(out,/<script|<foreignObject|href=|<animate/);
 assert.equal((out.match(/<text /g)||[]).length,4);
});

test('CLI generates reproducible versioned glyph compositions',async()=>{
 const {execFileSync}=await import('node:child_process');
 const run=()=>execFileSync(process.execPath,['scripts/glyph.mjs','--pattern','orbit','--seed','42','--format','json'],{encoding:'utf8'});
 const a=run();assert.equal(a,run());assert.equal(JSON.parse(a).version,1);assert.equal(JSON.parse(a).frames.length,8);
});

test('animated SVG remains standalone and has static preference fallbacks',async()=>{
 const {buildGlyphSVG}=await import('../examples/glyph-visual-model.mjs');
 const svg=buildGlyphSVG({frames:['<','>','&','x'],duration:2400});
 assert.match(svg,/steps\(4,end\)/);assert.match(svg,/prefers-reduced-motion/);assert.match(svg,/&lt;/);assert.doesNotMatch(svg,/<script|<foreignObject|href=/);
});
test('Braille-only GIF encodes finite 4-frame playback plus first-frame rest',async()=>{
 const {buildBrailleGIF}=await import('../examples/glyph-visual-model.mjs');
 const gif=buildBrailleGIF({frames:['⠁','⠂','⠄','⡀'],duration:2400});
 assert.equal(Buffer.from(gif.slice(0,6)).toString(),'GIF89a');assert.equal(gif.at(-1),0x3b);assert.ok(gif.length<10000);
 assert.deepEqual(gif,buildBrailleGIF({frames:['⠁','⠂','⠄','⡀'],duration:2400}));
 assert.throws(()=>buildBrailleGIF({frames:['a','b','c','d'],duration:2400}));
});
