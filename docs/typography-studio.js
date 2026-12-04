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
    byId('snippet').value=exported.outerHTML;
  }
  controls.forEach(el=>el.addEventListener('change',update));
  byId('specimen-text').addEventListener('input',update);
  byId('copy').addEventListener('click',async()=>{
    try { await navigator.clipboard.writeText(byId('snippet').value); byId('copy-status').textContent='Copied HTML.'; }
    catch { byId('snippet').focus(); byId('snippet').select(); byId('copy-status').textContent='Select and copy the HTML manually.'; }
  });
  update();
})();
