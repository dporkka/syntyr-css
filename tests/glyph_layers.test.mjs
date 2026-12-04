import test from 'node:test';
import assert from 'node:assert/strict';
import {paintBraille,createHistory,recordHistory,undoHistory,redoHistory,normalizeLayers,exportLayers} from '../examples/glyph-layer-model.mjs';
import {generateGlyphFrames} from '../examples/glyph-editor-model.mjs';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../dist/syntyr.ascii.css',import.meta.url),'utf8');
test('continuous stroke crosses cells, clips invalid points and supports erasure',()=>{
 const f='⠀⠀\n⠀⠀';const painted=paintBraille(f,[[0,0],[3,7]],1);
 assert.notEqual(painted,f);
 assert.equal(paintBraille(painted,[[0,0],[3,7]],0),f);
 assert.equal(paintBraille(f,[[0,0]],1),'⠁⠀\n⠀⠀');
 assert.throws(()=>paintBraille(f,[[4,0]],1));
});
test('stroke history undo/redo and branching preserve source state',()=>{
 const a=createHistory('a'),b=recordHistory(a,'b'),c=recordHistory(b,'c');
 assert.equal(undoHistory(c).present,'b');
 assert.equal(redoHistory(undoHistory(c)).present,'c');
 assert.equal(redoHistory(recordHistory(undoHistory(c),'d')).present,'d');
 assert.equal(a.present,'a');
});
test('independent layers retain source frames, timing and offsets in portable export',()=>{
 const s={layers:[{frames:['⠁','⠂','⠄','⡀'],duration:2400,x:0,y:0},{frames:['a','b','c','d'],duration:3200,x:2,y:1}]};
 const n=normalizeLayers(s);
 assert.deepEqual(n.layers[1].frames,s.layers[1].frames);
 const o=exportLayers(n,css);
 assert.match(o.html,/--syn-glyph-duration:2400ms/);
 assert.match(o.html,/--syn-glyph-duration:3200ms/);
 assert.match(o.html,/translate\(2ch,1.4em\)/);
 assert.doesNotMatch(o.embed,/<script/);
 assert.deepEqual(normalizeLayers(JSON.parse(o.composition)),n);
 assert.throws(()=>normalizeLayers({layers:[{...s.layers[0],x:100}]}));
 assert.throws(()=>normalizeLayers({layers:Array(5).fill(s.layers[0])}));
});
test('new generators produce deterministic fields',()=>{
 for(const pattern of ['gradient','noise','fractal'])for(const family of ['braille','ascii','unicode']){
  const a=generateGlyphFrames({pattern,family,seed:42});assert.deepEqual(a,generateGlyphFrames({pattern,family,seed:42}));assert.ok(new Set(a).size>1,pattern+' '+family);
 }
});

test('binary raster GIF validates dimensions, frames and palette indices',async()=>{
 const {buildRasterGIF}=await import('../examples/glyph-visual-model.mjs');
 const grids=[[[1,0]],[[0,1]],[[1,1]],[[0,0]]];const data=buildRasterGIF(grids,2400);
 assert.equal(Buffer.from(data.slice(0,6)).toString(),'GIF89a');assert.equal(data[6],2);assert.equal(data[8],1);
 assert.throws(()=>buildRasterGIF([[[2]],[[1]],[[0]],[[1]]],2400));
 assert.throws(()=>buildRasterGIF([[[1]],[[1,0]],[[0]],[[1]]],2400));
 assert.throws(()=>buildRasterGIF(grids,100));
});
