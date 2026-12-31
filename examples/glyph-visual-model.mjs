import {normalizeGlyph} from './glyph-editor-model.mjs';
const bits=[[1,8],[2,16],[4,32],[64,128]];
export function decodeBraille(cell){
 if(typeof cell!=='string'||!/^\p{Script=Braille}$/u.test(cell))throw new TypeError('Expected one Braille cell');
 const mask=cell.codePointAt(0)-0x2800;
 return bits.map(row=>row.map(bit=>Number(Boolean(mask&bit))));
}
export function encodeBraille(dots){
 if(!Array.isArray(dots)||dots.length!==4||dots.some(row=>!Array.isArray(row)||row.length!==2||row.some(v=>v!==0&&v!==1)))throw new TypeError('Expected a 2 by 4 binary dot matrix');
 return String.fromCodePoint(0x2800+bits.reduce((mask,row,y)=>mask+row.reduce((m,bit,x)=>m+bit*dots[y][x],0),0));
}
function field(frame){
 if(typeof frame!=='string'||!frame.length)throw new TypeError('Invalid Braille field');
 const rows=frame.split('\n').map(row=>[...row]);
 if(rows.length>4||rows[0].length<1||rows[0].length>12||rows.some(row=>row.length!==rows[0].length))throw new TypeError('Expected a rectangular bounded Braille field');
 const cells=rows.map(row=>row.map(decodeBraille));
 return cells.flatMap(row=>Array.from({length:4},(_,y)=>row.flatMap(cell=>cell[y])));
}
function fromField(pixels){
 const h=pixels.length,w=pixels[0].length;
 if(h%4||w%2||h>16||w>24)throw new TypeError('Transformation does not fit whole Braille cells');
 return Array.from({length:h/4},(_,y)=>Array.from({length:w/2},(_,x)=>encodeBraille(pixels.slice(y*4,y*4+4).map(row=>row.slice(x*2,x*2+2)))).join('')).join('\n');
}
export function transformBraille(frame,operation){
 let p=field(frame),h=p.length,w=p[0].length;
 switch(operation){
  case 'mirror-x':p=p.map(row=>row.slice().reverse());break;
  case 'mirror-y':p=p.slice().reverse();break;
  case 'invert':p=p.map(row=>row.map(v=>1-v));break;
  case 'rotate':p=Array.from({length:w},(_,y)=>Array.from({length:h},(_,x)=>p[h-1-x][y]));break;
  case 'shift-right':p=p.map(row=>[0,...row.slice(0,-1)]);break;
  case 'shift-left':p=p.map(row=>[...row.slice(1),0]);break;
  case 'shift-up':p=[...p.slice(1),Array(w).fill(0)];break;
  case 'shift-down':p=[Array(w).fill(0),...p.slice(0,-1)];break;
  default:throw new TypeError('Unknown transform');
 }
 return fromField(p);
}
export function editGlyphFrames(frames,index,op){
 if(!Array.isArray(frames)||frames.length<1||frames.length>8||!Number.isInteger(index)||index<0||index>=frames.length||frames.some(f=>typeof f!=='string'))throw new TypeError('Invalid draft or frame index');
 const next=[...frames];
 if(op==='duplicate'||op==='insert'){
  if(next.length===8)throw new TypeError('At most eight draft frames');
  const frame=op==='duplicate'?next[index]:next[index].split('\n').map(row=>[...row].map(c=>/^\p{Script=Braille}$/u.test(c)?'⠀':'.').join('')).join('\n');
  next.splice(index+1,0,frame);
 }else if(op==='delete'){
  if(next.length===1)throw new TypeError('Keep at least one draft frame');next.splice(index,1);
 }else if(op==='left'||op==='right'){
  const to=index+(op==='left'?-1:1);if(to<0||to>=next.length)throw new TypeError('Frame is already at boundary');
  [next[index],next[to]]=[next[to],next[index]];
 }else throw new TypeError('Unknown frame operation');
 return next;
}
export function composeBraille(a,b){
 if(!Array.isArray(a)||!Array.isArray(b)||!a.length||a.length!==b.length||a.length>8)throw new TypeError('Layers must have equal frame counts');
 return a.map((frame,i)=>{
  const p=field(frame),q=field(b[i]);if(p.length!==q.length||p[0].length!==q[0].length)throw new TypeError('Layers must have matching dimensions');
  return fromField(p.map((row,y)=>row.map((v,x)=>v|q[y][x])));
 });
}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function buildGlyphSheet(input){
 const {frames}=normalizeGlyph(input);
 const width=Math.max(...frames.flatMap(f=>f.split('\n').map(row=>[...row].length)))*12+16;
 const height=frames[0].split('\n').length*20+16;
 const body=frames.flatMap((f,i)=>f.split('\n').map((row,y)=>'<text x="'+(i*width+8)+'" y="'+(y*20+22)+'" xml:space="preserve">'+escape(row)+'</text>')).join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width*frames.length+' '+height+'" role="img" aria-label="Glyph animation sprite sheet"><g font-family="monospace" font-size="16" fill="currentColor">'+body+'</g></svg>';
}

export function buildGlyphTSX(output){
 if(typeof output?.react!=='string')throw new TypeError('Expected normalized glyph export');
 return 'import type { CSSProperties } from "react";\nexport function GlyphAnimation() { return (\n'+output.react.replace('}}><span className="syn-glyph-cycle__strip"','} as CSSProperties}><span className="syn-glyph-cycle__strip"')+'\n); }';
}

// Standalone one-shot SVG. Text uses the viewer's monospace font.
export function buildGlyphSVG(input){
 const {frames,duration}=normalizeGlyph(input);
 const width=Math.max(...frames.flatMap(f=>f.split('\n').map(row=>[...row].length)))*12+16;
 const height=frames[0].split('\n').length*20+16;
 const body=frames.flatMap((f,i)=>f.split('\n').map((row,y)=>'<text x="8" y="'+(i*height+y*20+22)+'" xml:space="preserve">'+escape(row)+'</text>')).join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'" overflow="hidden" aria-hidden="true" focusable="false"><style>@keyframes syn-glyph-svg{to{transform:translateY(-'+height*frames.length+'px)}}.syn-glyph-svg-strip{animation:syn-glyph-svg '+duration+'ms steps('+frames.length+',end)}@media (prefers-reduced-motion:reduce),(prefers-contrast:more),(forced-colors:active),print{.syn-glyph-svg-strip{animation:none}}</style><g class="syn-glyph-svg-strip" font-family="monospace" font-size="16" fill="currentColor">'+body+'</g></svg>';
}
// Finite two-color dot raster, deliberately simple GIF LZW: a clear before
// each literal keeps codes at three bits. Bounded field sizes keep output small.
export function buildBrailleGIF(input){
 const {frames,duration}=normalizeGlyph(input);
 const grids=frames.map(field),h=grids[0].length,w=grids[0][0].length;
 if(grids.some(p=>p.length!==h||p[0].length!==w))throw new TypeError('GIF requires matching rectangular Braille frames');
 const scale=4;
 const rasters=grids.map(grid=>Array.from({length:h*scale},(_,y)=>Array.from({length:w*scale},(_,x)=>grid[Math.floor(y/scale)][Math.floor(x/scale)]&&y%scale<2&&x%scale<2?1:0)));
 return buildRasterGIF(rasters,duration);
}
export function buildRasterGIF(grids,duration){
 if(!Array.isArray(grids)||![4,8].includes(grids.length)||!Number.isInteger(duration)||duration<grids.length*500||duration>5000)throw new TypeError('Invalid raster frame count or duration');
 const height=grids[0]?.length,width=grids[0]?.[0]?.length;
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>256||height>128||grids.some(g=>!Array.isArray(g)||g.length!==height||g.some(row=>!Array.isArray(row)||row.length!==width||row.some(v=>v!==0&&v!==1))))throw new TypeError('Invalid binary raster dimensions or pixels');
 const frames=grids,bytes=[];
 const word=n=>bytes.push(n&255,(n>>>8)&255);
 bytes.push(...[... 'GIF89a'].map(c=>c.charCodeAt(0)));word(width);word(height);
 bytes.push(0x80,0,0,255,255,255,0,0,0);
 // No loop extension. Repeat the first frame as the final static rest.
 const delay=Math.ceil(duration/frames.length/10);
 for(const grid of [...grids,grids[0]]){
  bytes.push(0x21,0xf9,4,0x04);word(delay);bytes.push(0,0,0x2c);
  word(0);word(0);word(width);word(height);bytes.push(0,2);
  let bits=0,used=0;const packed=[];
  const code=n=>{bits|=n<<used;used+=3;while(used>=8){packed.push(bits&255);bits>>>=8;used-=8;}};
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   code(4);code(grid[y][x]);
  }
  code(5);if(used)packed.push(bits&255);
  for(let i=0;i<packed.length;i+=255){const block=packed.slice(i,i+255);bytes.push(block.length,...block);}
  bytes.push(0);
 }
 bytes.push(0x3b);return Uint8Array.from(bytes);
}
