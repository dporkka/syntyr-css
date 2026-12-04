/* Docs-only interaction; exported markup uses CSS alone. */
(() => {
  const byId = id => document.getElementById(id);
  const keys = ['fonts','palettes','scales','headings','subheadings'];
  const controls = keys.map(byId);
  const preview = byId('specimen');
  const heading = byId('sample-heading');
  const subheading = byId('sample-subheading');
  const allowed = select => Array.from(select.options, option => option.value);
  const luminance = value => {
    const hex = value.trim();
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return NaN;
    return [1,3,5].map((i,j) => {
      const v = parseInt(hex.slice(i,i+2),16)/255;
      return (v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4)*[.2126,.7152,.0722][j];
    }).reduce((a,b)=>a+b,0);
  };
  const match = byId('font-matches');
  const compare = byId('compare-font');
  const filter = byId('font-filter');
  function filterFonts() {
    const query=filter.value.trim().toLocaleLowerCase();
    const options=Array.from(controls[0].options).filter(option=>option.textContent.toLocaleLowerCase().includes(query));
    match.replaceChildren(new Option(options.length ? 'Choose a match ('+options.length+')' : 'No matching pairings',''));
    for(const option of options) match.add(new Option(option.textContent,option.value));
  }
  function tokenValues(style) {
    const names=['font','font-display','font-ui','mono','type-surface','text-heading','text-subheading','text-body','text-caption','text-link','type-display','type-section','type-heading','type-body','type-page-title','type-card-heading','leading-body'];
    return Object.fromEntries(names.map(name=>['--syn-'+name,style.getPropertyValue('--syn-'+name).trim()]));
  }
  function dtcg(values) {
    const out={font:{},palette:{},scale:{}};
    for(const [key,value] of Object.entries(values)) {
      const name=key.slice(6);
      if (['font','font-ui','font-display','mono'].includes(name)) {
        out.font[name]={$type:'fontFamily',$value:value.split(',').map(x=>x.trim().replace(/^["']|["']$/g,''))};
      } else if(/^#[0-9a-f]{6}$/i.test(value)) {
        out.palette[name]={$type:'color',$value:{colorSpace:'srgb',components:[1,3,5].map(i=>Number((parseInt(value.slice(i,i+2),16)/255).toFixed(8))),alpha:1,hex:value.toUpperCase()}};
      } else if(/^\d*\.?\d+rem$/.test(value)) {
        out.scale[name]={$type:'dimension',$value:{value:parseFloat(value),unit:'rem'}};
      } else if(name==='leading-body') {
        out.scale[name]={$type:'number',$value:Number(value)};
      } else if(value.startsWith('clamp(')) {
        out.scale.$extensions ||= {'com.syntyr.responsive-css':{}};
        out.scale.$extensions['com.syntyr.responsive-css'][name]=value;
      }
    }
    return out;
  }
  function jsxText(value) {
    return '{'+JSON.stringify(value).replaceAll('<','\\u003c').replaceAll('>','\\u003e')+'}';
  }
  function update() {
    const values = controls.map(select=>allowed(select).includes(select.value) ? select.value : select.options[0].value);
    const [font,palette,scale,head,sub] = values;
    preview.dataset.synFont=font;
    preview.dataset.synTextPalette=palette;
    preview.dataset.synTypeScale=scale;
    heading.className='syn-display syn-type-heading syn-type-heading--'+head;
    subheading.className='syn-type-subheading syn-type-subheading--'+sub;
    heading.textContent=byId('specimen-text').value;
    const style=getComputedStyle(preview);
    const bg=luminance(style.getPropertyValue('--syn-type-surface'));
    const ratios=['heading','subheading','body','caption','link'].map(role=>{
      const fg=luminance(style.getPropertyValue('--syn-text-'+role));
      return (Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05);
    });
    const min=Math.min(...ratios);
    byId('contrast').textContent=Number.isFinite(min) ? 'Minimum palette text contrast: '+min.toFixed(2)+':1 ('+(min>=4.5?'AA normal text':'review required')+').' : 'Contrast unavailable.';
    const exported=preview.cloneNode(true);
    exported.removeAttribute('id');
    exported.className='syn-root';
    exported.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    exported.querySelector('a').setAttribute('href','#');
    const comparison=byId('comparison');
    const comparisonFont=allowed(compare).includes(compare.value)?compare.value:'';
    comparison.hidden=!comparisonFont;
    if(comparisonFont) {
      comparison.dataset.synFont=comparisonFont;
      comparison.dataset.synTextPalette=palette;
      comparison.dataset.synTypeScale=scale;
      const copy=Array.from(preview.children,child=>child.cloneNode(true));
      for(const el of copy) el.removeAttribute('id');
      comparison.replaceChildren(...copy);
      comparison.querySelector('.syn-type-caption').textContent=compare.selectedOptions[0].textContent;
    }
    const tokens=tokenValues(style);
    const format=byId('export-format').value;
    let output=exported.outerHTML;
    if(format==='css') {
      output='/* Apply with matching Syntyr core and profile markup. */\n.syn-root[data-syn-font="'+font+'"][data-syn-text-palette="'+palette+'"][data-syn-type-scale="'+scale+'"] {\n'+Object.entries(tokens).map(([k,v])=>'  '+k+': '+v+';').join('\n')+'\n}';
    } else if(format==='json') {
      output=JSON.stringify({schema_version:1,source:'syntyr-typography',font,palette,scale,heading_style:head,subheading_style:sub,heading:heading.textContent,tokens},null,2);
    } else if(format==='dtcg') {
      output=JSON.stringify(dtcg(tokens),null,2);
    } else if(format==='tsx') {
      output='export function TypographySpecimen() {\n  return (\n    <section className="syn-root" data-syn-font="'+font+'" data-syn-text-palette="'+palette+'" data-syn-type-scale="'+scale+'">\n      <h2 className="'+heading.className+'">'+jsxText(heading.textContent)+'</h2>\n      <p className="'+subheading.className+'">'+jsxText(subheading.textContent)+'</p>\n      <p className="syn-type-body">'+jsxText(preview.querySelector('.syn-type-body').textContent)+'</p>\n    </section>\n  );\n}';
    }
    byId('snippet').value=output;
  }
  controls.forEach(el=>el.addEventListener('change',update));
  filter.addEventListener('input',filterFonts);
  match.addEventListener('change',()=>{if(allowed(controls[0]).includes(match.value)){controls[0].value=match.value;update();}});
  compare.addEventListener('change',update);
  byId('export-format').addEventListener('change',update);
  filterFonts();
  byId('specimen-text').addEventListener('input',update);
  byId('copy').addEventListener('click',async()=>{
    try { await navigator.clipboard.writeText(byId('snippet').value); byId('copy-status').textContent='Copied export.'; }
    catch { byId('snippet').focus(); byId('snippet').select(); byId('copy-status').textContent='Select and copy the export manually.'; }
  });
  update();
})();
