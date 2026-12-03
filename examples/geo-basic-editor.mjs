// Optional MIT documentation tool, not part of the runtime CSS.
const keys=['land','water','road','point'];
export function exportGeoColors(values){
 if(!values||Object.keys(values).length!==keys.length||!keys.every(k=>Object.hasOwn(values,k)&&typeof values[k]==='string'&&/^#[0-9a-f]{6}$/i.test(values[k])))throw Error('Expected four hexadecimal colors');
 return '.syn-root .syn-geo-shell.geo-custom, .syn-root.syn-geo-shell.geo-custom {\n'+keys.map(k=>'  --syn-geo-'+k+': '+values[k].toLowerCase()+';').join('\n')+'\n}';
}
if(typeof document!=='undefined'){
 const by=id=>document.getElementById(id);
 function render(){
  const colors=Object.fromEntries(keys.map(k=>[k,by(k).value]));
  by('geo-css').value=exportGeoColors(colors);
  for(const k of keys)by('geo-preview').style.setProperty('--syn-geo-'+k,colors[k]);
 }
 by('geo-colors').addEventListener('input',render);
 by('geo-copy').addEventListener('click',async()=>{
  by('geo-css').focus();by('geo-css').select();
  try{await navigator.clipboard.writeText(by('geo-css').value);by('geo-status').textContent='Copied.';}catch{by('geo-status').textContent='Text selected; use your device copy command.';}
 });
 render();
}
