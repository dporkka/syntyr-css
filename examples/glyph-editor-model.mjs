// Authoring only. Exported animations use the existing optional ASCII module.
export function normalizeGlyph(input={}) {
  const {frames,duration=frames?.length===8?4000:2400,mode='decorative',label=''}=input;
  if(!Array.isArray(frames)||![4,8].includes(frames.length)) throw new TypeError('Use four or eight frames');
  if(frames.some(f=>typeof f!=='string'||!f.trim()||f.split('\n').length>4||f.split('\n').some(row=>!row.length||[...row].length>12||/[\p{C}\p{Zl}\p{Zp}]/u.test(row)))) throw new TypeError('Each frame must contain 1–4 rows of 1–12 printable characters');
  if(frames.some(f=>f.split('\n').length!==frames[0].split('\n').length)) throw new TypeError('Every frame must have the same number of rows');
  if(typeof duration!=='number'||!Number.isInteger(duration)||duration<frames.length*500||duration>5000) throw new TypeError('Duration must be '+(frames.length*500)+'–5000 ms');
  if(!['decorative','status'].includes(mode)) throw new TypeError('Invalid mode');
  if(typeof label!=='string'||label.length>120||/[\p{C}\p{Zl}\p{Zp}]/u.test(label)||(mode==='status'&&!label.trim())) throw new TypeError('Enter a valid status label (1–120 characters)');
  return {frames:[...frames],duration,mode,label:mode==='status'?label.trim():''};
}
export function searchGlyphPresets(catalog,query='',family='all'){
  const words=String(query).toLowerCase().trim().split(/\s+/).filter(Boolean);
  return catalog.filter(p=>(family==='all'||p.family===family)&&words.every(w=>(p.id+' '+p.name+' '+p.family).toLowerCase().includes(w)));
}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
export function buildGlyphExport(input,css){
  const s=normalizeGlyph(input);
  if(typeof css!=='string'||!css.includes('@keyframes syn-glyph-frames')||/<\/?style|<script/i.test(css)) throw new TypeError('Invalid glyph stylesheet');
  const rows=s.frames[0].split('\n').length;
  const frames=s.frames.map(f=>'<span class="syn-glyph-cycle__frame">'+escape(f)+'</span>').join('');
  const glyph='<span class="syn-glyph-cycle" aria-hidden="true" tabindex="-1" data-syn-glyph-frames="'+s.frames.length+'" style="--syn-glyph-duration:'+s.duration+'ms;--syn-glyph-rows:'+rows+'"><span class="syn-glyph-cycle__strip">'+frames+'</span></span>';
  const html='<span class="syn-root"'+(s.mode==='status'?' role="status"':'')+'>'+glyph+(s.mode==='status'?' <span>'+escape(s.label)+'</span>':'')+'</span>';
  const reactFrames=s.frames.map(f=>'<span className="syn-glyph-cycle__frame">{'+JSON.stringify(f)+'}</span>').join('');
  const react='<span className="syn-root"'+(s.mode==='status'?' role="status"':'')+'><span className="syn-glyph-cycle" aria-hidden="true" tabIndex={-1} data-syn-glyph-frames="'+s.frames.length+'" style={{"--syn-glyph-duration": "'+s.duration+'ms", "--syn-glyph-rows": '+rows+'}}><span className="syn-glyph-cycle__strip">'+reactFrames+'</span></span>'+(s.mode==='status'?' <span>{'+JSON.stringify(s.label)+'}</span>':'')+'</span>';
  return {html,css,embed:'<style>\n'+css+'\n</style>\n'+html,react,composition:JSON.stringify({version:1,...s},null,2)};
}
export function loadGlyphComposition(raw){
  if(typeof raw!=='string'||raw.length>4096) throw new TypeError('Invalid glyph composition');
  let value;
  try{value=JSON.parse(raw)}catch{throw new TypeError('Invalid glyph composition')}
  if(!value||value.version!==1) throw new TypeError('Invalid glyph composition version');
  return normalizeGlyph(value);
}
// A blank line separates multiline frames. Single-line compositions stay compatible.
export function parseGlyphFrames(text){
  if(typeof text!=='string'||text.length>2048)throw new TypeError('Invalid frame text');
  const normalized=text.replaceAll('\r\n','\n');
  return normalized.includes('\n\n')?normalized.split('\n\n'):normalized.split('\n');
}
export function formatGlyphFrames(frames){
  return frames.join(frames.some(f=>f.includes('\n'))?'\n\n':'\n');
}
// Deterministic bounded procedural authoring; consumers receive literal frames only.
export function generateGlyphFrames({family='braille',pattern='wave',columns=8,rows=3,count=8,seed=1}={}){
  if(!['braille','ascii','unicode'].includes(family)||!['wave','ripple','scan','network','equalizer','starfield','plasma','rain','particles','circuits','terrain','orbit','gradient','noise','fractal'].includes(pattern))throw new TypeError('Invalid glyph generator family or pattern');
  if(!Number.isInteger(columns)||columns<4||columns>12||!Number.isInteger(rows)||rows<2||rows>4||![4,8].includes(count)||!Number.isInteger(seed)||seed<0||seed>4294967295)throw new TypeError('Invalid glyph generator dimensions, frame count or seed');
  const hash=(x,y)=>{let n=(Math.imul(x+17,374761393)+Math.imul(y+31,668265263)+seed)>>>0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
  const phase=hash(0,0)*Math.PI*2;
  const sample=(x,y,w,h,t)=>{
    const u=x/(w-1),v=y/(h-1),a=t/count*Math.PI*2;
    switch(pattern){
      case 'wave': return Math.abs(v-(.5+.35*Math.sin(u*Math.PI*2+a+phase)))<.18;
      case 'ripple': return Math.abs(Math.sin(Math.hypot(u-.5,v-.5)*14-a+phase))>.77;
      case 'scan': return Math.abs(u-((t/count+hash(1,0))%1))<.16;
      case 'network': return (Math.abs(v-.5)<.14||Math.abs(v-u)<.12||Math.abs(v-(1-u))<.12)&&Math.sin(u*10-a+phase)>.05;
      case 'equalizer': return v>1-(.2+.75*(.5+.5*Math.sin(u*13+a+phase)));
      case 'starfield': return hash((x+t)%w,y)>.72;
      case 'plasma': return Math.sin(u*8+a+phase)+Math.cos(v*7-a)+Math.sin((u+v)*9+a)>.65;
      case 'rain': return ((v+t/count+hash(x,0))%1)<.35 && hash(x,1)>.22;
      case 'particles': return hash((x+t)%w,(y+t)%h)>.84;
      case 'circuits': return (x%3===0||y%3===0)&&((x+y+t)%5)<2;
      case 'terrain': return v>.55+.22*Math.sin(u*9+a+phase)+.12*Math.cos(u*17-a);
      case 'gradient': return (u+v+t/count+hash(1,1))%1>.5;
      case 'noise': return hash(x+t,y+2*t)>.5;
      case 'fractal': return ((Math.floor(u*16+t)&Math.floor(v*16+phase))%5)<2;
      case 'orbit': return Math.hypot(u-(.5+.32*Math.cos(a+phase)),v-(.5+.32*Math.sin(a+phase)))<.22;
    }
  };
  const bits=[[1,8],[2,16],[4,32],[64,128]];
  return Array.from({length:count},(_,t)=>Array.from({length:rows},(_,y)=>Array.from({length:columns},(_,x)=>{
    if(family==='braille'){
      let mask=0;
      for(let dy=0;dy<4;dy++)for(let dx=0;dx<2;dx++)if(sample(x*2+dx,y*4+dy,columns*2,rows*4,t))mask|=bits[dy][dx];
      return String.fromCodePoint(0x2800+mask);
    }
    return sample(x,y,columns,rows,t)?(family==='ascii'?'#':'●'):(family==='ascii'?'.':'·');
  }).join('')).join('\n'));
}
