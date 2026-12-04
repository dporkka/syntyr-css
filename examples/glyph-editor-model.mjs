// Authoring only. Exported animations use the existing optional ASCII module.
export function normalizeGlyph(input={}) {
  const {frames,duration=frames?.length===8?4000:2400,mode='decorative',label=''}=input;
  if(!Array.isArray(frames)||![4,8].includes(frames.length)) throw new TypeError('Use four or eight frames');
  if(frames.some(f=>typeof f!=='string'||!f.trim()||[...f].length>12||/[\p{C}\p{Zl}\p{Zp}]/u.test(f))) throw new TypeError('Each frame must contain 1–12 printable single-line characters');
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
  const frames=s.frames.map(f=>'<span class="syn-glyph-cycle__frame">'+escape(f)+'</span>').join('');
  const glyph='<span class="syn-glyph-cycle" aria-hidden="true" tabindex="-1" data-syn-glyph-frames="'+s.frames.length+'" style="--syn-glyph-duration:'+s.duration+'ms"><span class="syn-glyph-cycle__strip">'+frames+'</span></span>';
  const html='<span class="syn-root"'+(s.mode==='status'?' role="status"':'')+'>'+glyph+(s.mode==='status'?' <span>'+escape(s.label)+'</span>':'')+'</span>';
  const reactFrames=s.frames.map(f=>'<span className="syn-glyph-cycle__frame">{'+JSON.stringify(f)+'}</span>').join('');
  const react='<span className="syn-root"'+(s.mode==='status'?' role="status"':'')+'><span className="syn-glyph-cycle" aria-hidden="true" tabIndex={-1} data-syn-glyph-frames="'+s.frames.length+'" style={{"--syn-glyph-duration": "'+s.duration+'ms"}}><span className="syn-glyph-cycle__strip">'+reactFrames+'</span></span>'+(s.mode==='status'?' <span>{'+JSON.stringify(s.label)+'}</span>':'')+'</span>';
  return {html,css,embed:'<style>\n'+css+'\n</style>\n'+html,react,composition:JSON.stringify({version:1,...s},null,2)};
}
export function loadGlyphComposition(raw){
  if(typeof raw!=='string'||raw.length>4096) throw new TypeError('Invalid glyph composition');
  let value;
  try{value=JSON.parse(raw)}catch{throw new TypeError('Invalid glyph composition')}
  if(!value||value.version!==1) throw new TypeError('Invalid glyph composition version');
  return normalizeGlyph(value);
}
