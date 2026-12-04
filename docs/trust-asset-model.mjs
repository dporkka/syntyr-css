import {assets} from '../assets/trust/editor-data.mjs';
const byId = new Map(assets.map(a=>[a.id,a]));
const themes = {
 light:['#f8fafc','#cbd5e1','#0f172a','#334155'],
 dark:['#0f172a','#64748b','#f8fafc','#e2e8f0'],
 mono:['#ffffff','#333333','#111111','#111111']
};
const esc = s => s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function palette(theme) {
 if(!Object.hasOwn(themes,theme)) throw Error('Unsupported appearance');
 return themes[theme];
}
export function renderBadge({id='money-back',label=byId.get(id)?.label,shape='bar',theme='light',accent}={}) {
 const a=byId.get(id);
 if(!a||typeof label!=='string'||!label.trim()||Array.from(label).length>80||/[\u0000-\u001f\u007f]/u.test(label)) throw Error('Choose a template and a label of 1–80 characters');
 const [bg,border,fg,defaultAccent]=palette(theme);
 const color=typeof accent==='string'&&/^#[0-9a-f]{6}$/i.test(accent)?accent:defaultAccent;
 const shapes={
  bar:'<rect x="1" y="1" width="262" height="46" rx="8"/>',
  circle:'<circle cx="100" cy="100" r="96"/>',
  shield:'<path d="M100 5 190 28v68c0 43-39 77-90 99C49 173 10 139 10 96V28z"/>',
  ribbon:'<path d="M45 125 30 196l40-20 30 18 30-18 40 20-15-71z"/><circle cx="100" cy="84" r="78"/>'
 };
 if(!Object.hasOwn(shapes,shape)) throw Error('Unsupported shape');
 const bar=shape==='bar',w=bar?264:200,h=bar?48:200, title=esc(label);
 const chars=Array.from(label), lines=bar?[label]:[chars.slice(0,27).join(''),chars.slice(27,54).join(''),chars.slice(54).join('')].filter(Boolean);
 const text=lines.map((line,i)=>{
  const len=Array.from(line).length, max=bar?207:138, size=Math.min(15,Math.max(10,Math.floor(max/(Math.max(1,len)*.7))));
  const fit=len*size*.75>max?' textLength="'+max+'" lengthAdjust="spacingAndGlyphs"':'';
  return '<text x="'+(bar?46:100)+'" y="'+(bar?29:95+i*18)+'"'+(bar?'':' text-anchor="middle"')+' font-family="system-ui,sans-serif" font-size="'+size+'" font-weight="600" fill="'+fg+'"'+fit+'>'+esc(line)+'</text>';
 }).join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+title+'"><title>'+title+'</title><g fill="'+bg+'" stroke="'+border+'" stroke-width="2">'+shapes[shape]+'</g><g transform="'+(bar?'translate(12 12)':'translate(82 42) scale(1.5)')+'" fill="none" stroke="'+color+'" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+a.glyph+'</g>'+text+'</svg>';
}
export function rasterSize(w,h,scale) {
 if(![1,2,3].includes(scale)||![w,h].every(n=>Number.isInteger(n)&&n>0&&n<=512)) throw Error('Unsupported raster dimensions');
 return [w*scale,h*scale];
}
export function renderTrustBar(ids,theme='light') {
 palette(theme);
 if(!Array.isArray(ids)||ids.length>byId.size||new Set(ids).size!==ids.length||ids.some(id=>!byId.has(id))) throw Error('Invalid trust bar assets');
 return '<div role="group" aria-label="Payment and service information" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">'+ids.map(id=>'<img src="/assets/trust/'+id+'-badge'+(theme==='light'?'':'-'+theme)+'.svg" width="264" height="48" alt="'+esc(byId.get(id).label)+'" style="max-width:100%;height:auto">').join('')+'</div>';
}
