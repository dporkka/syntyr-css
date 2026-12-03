// Opt-in host-owned preview. Caller supplies a verified, locally bundled Mermaid
// classic script; this module does not fetch, vendor or trust arbitrary URLs.
const node = '[A-Za-z][A-Za-z0-9_]{0,31}(?:\\[[A-Za-z0-9 _.,:/?+()!-]{1,80}\\])?';
const edge = new RegExp('^'+node+'\\s*-->\\s*'+node+'$');
export function validatePreviewSource(source) {
  if(typeof source!=='string'||source.length>12000)throw new TypeError('Diagram too large.');
  const lines=source.trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  if(lines.length<2||lines.length>101||!/^flowchart (TD|TB|LR|RL|BT)$/.test(lines[0])||!lines.slice(1).every(s=>edge.test(s)))throw new TypeError('Preview supports plain flowchart edges with optional text labels only.');
  return lines.join('\n');
}
const runtime = `(()=>{
const root=document.getElementById('diagram');
const parentWindow=window.parent;
let busy=false;
addEventListener('message',async event=>{
  if(event.source!==parentWindow||busy||event.data?.kind!=='syntyr-diagram'||typeof event.data.source!=='string')return;
  busy=true;
  try{
    const source=event.data.source;
    const rows=source.split('\\n');
    const node='[A-Za-z][A-Za-z0-9_]{0,31}(?:\\\\[[A-Za-z0-9 _.,:/?+()!-]{1,80}\\\\])?';
    const edge=new RegExp('^'+node+'\\\\s*-->\\\\s*'+node+'$');
    if(source.length>12000||rows.length<2||rows.length>101||!/^flowchart (TD|TB|LR|RL|BT)$/.test(rows[0])||!rows.slice(1).every(r=>edge.test(r)))throw Error('invalid');
    const dark=event.data.dark===true;
    mermaid.initialize({startOnLoad:false,securityLevel:'strict',htmlLabels:false,maxTextSize:12000,maxEdges:100,suppressErrorRendering:true,theme:'base',themeVariables:{darkMode:dark,background:dark?'#111827':'#ffffff',primaryColor:dark?'#25334a':'#eaf0ff',primaryTextColor:dark?'#f1f5f9':'#172033',lineColor:dark?'#cbd5e1':'#334155'}});
    const result=await mermaid.render('preview',source);
    const parsed=new DOMParser().parseFromString(result.svg,'image/svg+xml');
    if(parsed.querySelector('parsererror,script,foreignObject,a,image'))throw Error('unsupported output');
    for(const el of parsed.querySelectorAll('*'))for(const attr of [...el.attributes])if(/^on/i.test(attr.name)||(/(?:^|:)href$/i.test(attr.name)&&!attr.value.startsWith('#')))el.removeAttribute(attr.name);
    root.replaceChildren(document.importNode(parsed.documentElement,true));
    document.body.style.background=dark?'#111827':'#ffffff';
    parentWindow.postMessage({kind:'syntyr-diagram-status',ok:true},'*');
  }catch{root.textContent='Diagram could not be rendered.';parentWindow.postMessage({kind:'syntyr-diagram-status',ok:false},'*')}
  finally{busy=false}
});
parentWindow.postMessage({kind:'syntyr-diagram-ready'},'*');
})();`;
async function scriptHash(source){
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(source));
  return btoa(String.fromCharCode(...new Uint8Array(digest)));
}
export async function makePreviewDocument(bundle){
  if(typeof bundle!=='string'||!bundle||bundle.length>8000000||/<\/script/i.test(bundle))throw new TypeError('Invalid trusted renderer bundle.');
  const hashes=await Promise.all([bundle,runtime].map(scriptHash));
  return '<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src '+hashes.map(h=>"'sha256-"+h+"'").join(' ')+'; style-src \'unsafe-inline\'; connect-src \'none\'; img-src \'none\'; font-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'; frame-src \'none\'"><style>body{margin:0;font-family:system-ui}svg{display:block;max-width:100%;height:auto;margin:auto}</style></head><body><main id="diagram" aria-label="Diagram preview"></main><script>'+bundle+'</script><script>'+runtime+'</script></body></html>';
}
// The caller owns a suitable host CSP. Restrictive inherited CSP may block
// srcdoc inline hashes, in which case the preview fails closed on timeout.
export async function mountMermaidPreview(container,bundle,source,{dark=false,timeout=10000}={}){
  source=validatePreviewSource(source);
  const html=await makePreviewDocument(bundle);
  const frame=document.createElement('iframe');
  frame.setAttribute('sandbox','allow-scripts');
  frame.setAttribute('referrerpolicy','no-referrer');
  frame.title='Isolated Mermaid diagram preview';
  frame.style.cssText='width:100%;min-height:300px;border:0';
  return new Promise((resolve,reject)=>{
    let sent=false,finished=false;
    const cleanup=()=>{clearTimeout(timer);window.removeEventListener('message',receive)};
    const fail=()=>{if(finished)return;finished=true;cleanup();frame.remove();reject(Error('Isolated preview unavailable.'))};
    const receive=event=>{
      if(event.source!==frame.contentWindow||event.origin!=='null'||finished)return;
      if(event.data?.kind==='syntyr-diagram-ready'&&!sent){sent=true;frame.contentWindow.postMessage({kind:'syntyr-diagram',source,dark:dark===true},'*')}
      else if(sent&&event.data?.kind==='syntyr-diagram-status'){
        if(event.data.ok!==true){fail();return}
        finished=true;cleanup();resolve(frame);
      }
    };
    const timer=setTimeout(fail,Math.min(15000,Math.max(100,timeout)));
    window.addEventListener('message',receive);
    frame.srcdoc=html;
    container.replaceChildren(frame);
  });
}
