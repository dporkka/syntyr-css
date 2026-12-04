import {decodeBraille,encodeBraille} from './glyph-visual-model.mjs';
import {normalizeGlyph,buildGlyphExport} from './glyph-editor-model.mjs';
export function braillePixels(frame){
 if(typeof frame!=='string')throw new TypeError('Expected Braille field');
 const rows=frame.split('\n').map(r=>[...r]);
 if(rows.length>4||!rows[0].length||rows[0].length>12||rows.some(r=>r.length!==rows[0].length))throw new TypeError('Expected rectangular Braille field');
 return rows.flatMap(row=>{const cells=row.map(decodeBraille);return Array.from({length:4},(_,y)=>cells.flatMap(c=>c[y]));});
}
export function paintBraille(frame,points,value){
 const p=braillePixels(frame);
 if(![0,1].includes(value)||!Array.isArray(points)||points.length>384)throw new TypeError('Invalid stroke');
 for(const [x,y] of points){if(!Number.isInteger(x)||!Number.isInteger(y)||!p[y]||x<0||x>=p[y].length)throw new TypeError('Dot outside field');p[y][x]=value;}
 return Array.from({length:p.length/4},(_,y)=>Array.from({length:p[0].length/2},(_,x)=>encodeBraille(p.slice(y*4,y*4+4).map(row=>row.slice(x*2,x*2+2)))).join('')).join('\n');
}
export function createHistory(present){return {past:[],present,future:[]};}
export function recordHistory(h,present){return h.present===present?h:{past:[...h.past,h.present].slice(-50),present,future:[]};}
export function undoHistory(h){return !h.past.length?h:{past:h.past.slice(0,-1),present:h.past.at(-1),future:[h.present,...h.future]};}
export function redoHistory(h){return !h.future.length?h:{past:[...h.past,h.present],present:h.future[0],future:h.future.slice(1)};}
export function normalizeLayers(input){
 if(!input||input.version!==undefined&&input.version!==2||!Array.isArray(input.layers)||input.layers.length<1||input.layers.length>4)throw new TypeError('Use one to four layers');
 return {version:2,layers:input.layers.map(layer=>{
  if(!layer||!Number.isInteger(layer.x)||layer.x<0||layer.x>24||!Number.isInteger(layer.y)||layer.y<0||layer.y>8)throw new TypeError('Layer offset outside bounds');
  const {frames,duration}=normalizeGlyph({...layer,mode:'decorative',label:''});
  return {frames,duration,x:layer.x,y:layer.y};
 })};
}
export function exportLayers(input,css){
 const s=normalizeLayers(input);
 const width=Math.max(...s.layers.map(l=>l.x+Math.max(...l.frames.flatMap(f=>f.split('\n').map(r=>[...r].length)))));
 const height=Math.max(...s.layers.map(l=>l.y+l.frames[0].split('\n').length));
 const body=s.layers.map(l=>'<span style="grid-area:1/1;justify-self:start;align-self:start;transform:translate('+l.x+'ch,'+Number((l.y*1.4).toFixed(2))+'em)">'+buildGlyphExport(l,css).html+'</span>').join('');
 const html='<span class="syn-root" aria-hidden="true" style="display:inline-grid;vertical-align:middle;font-family:ui-monospace,monospace;line-height:1.4;min-inline-size:'+width+'ch;min-block-size:'+Number((height*1.4).toFixed(2))+'em">'+body+'</span>';
 return {html,embed:'<style>\n'+css+'\n</style>\n'+html,composition:JSON.stringify(s,null,2)};
}
