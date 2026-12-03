import { presets, normalize, buildExport } from './animation-editor-model.mjs';
import { copyText } from '../dist/syntyr.copy.mjs';

const $ = id => document.getElementById(id);
const form = $('settings');
const select = form.elements.preset;
for (const kind of ['css', 'stroke']) {
  const group = document.createElement('optgroup');
  group.label = kind === 'css' ? 'CSS website animations' : 'SVG stroke animations';
  for (const {id} of presets.filter(p => p.kind === kind)) group.append(new Option(id.replaceAll('-', ' '), id));
  select.append(group);
}
function findFrames(rules, name) {
  for (const rule of rules) {
    if (rule.type === CSSRule.KEYFRAMES_RULE && rule.name === name) return rule.cssText;
    if (rule.cssRules) {
      const nested = findFrames(rule.cssRules, name);
      if (nested) return nested;
    }
  }
}
let output = null, target = null, settings = null;
function showCode() {
  const format = $('format').value;
  $('code').value = output?.[format] ?? '';
  $('copy').disabled = !output;
  $('select').disabled = !output;
  $('copy-status').textContent = '';
  $('export-help').textContent = {
    embed: 'Paste the whole snippet into an HTML embed. For strict CSP, copy HTML and CSS separately.',
    html: 'Paste the matching HTML and copy the CSS format into your stylesheet.',
    css: 'Add this CSS to your stylesheet and paste the matching HTML format.',
    syntyr: 'Load the matching source-candidate syntyr.motion.css locally. Paste this markup into your page.',
  }[format];
}
function render() {
  $('editor-error').textContent = '';
  const stroke = select.value.startsWith('stroke-');
  $('stroke-options').hidden = !stroke;
  $('css-options').hidden = stroke;
  try {
    settings = normalize(Object.fromEntries(new FormData(form)));
    const sheet = $('motion-styles').sheet;
    const frames = findFrames(sheet.cssRules, 'syn-animate-' + settings.preset);
    output = buildExport(settings, frames);
    // The model emits only fixed markup and validated path, color and numeric values.
    // No arbitrary pasted HTML is ever inserted.
    const template = document.createElement('template');
    template.innerHTML = output.syntyr;
    const node = template.content.querySelector('[data-syn-animate]');
    if (settings.kind === 'css') node.classList.add('animation-sample');
    $('preview').replaceChildren(template.content);
    target = node;
    $('seek').value = '0';
    $('preview-status').textContent = matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'Reduced motion enabled: showing the static result.' : 'Preview updated. Replay, pause or scrub the first cycle.';
    $('pause').disabled = $('seek').disabled = matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (error) {
    output = target = null;
    $('preview').replaceChildren();
    $('pause').disabled = $('seek').disabled = true;
    $('editor-error').textContent = error instanceof Error ? error.message : 'Unable to generate this animation.';
  }
  showCode();
}
form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('input', render);
$('replay').addEventListener('click', render);
$('format').addEventListener('change', showCode);
$('pause').addEventListener('click', () => {
  const animation = target?.getAnimations()[0];
  if (!animation) return;
  if (animation.playState === 'paused') animation.play();
  else animation.pause();
});
$('seek').addEventListener('input', () => {
  // Recreate a finished animation before seeking; no continuous JS timer.
  let animation = target?.getAnimations()[0];
  const position = Number($('seek').value);
  if (!animation && settings) {
    render();
    animation = target?.getAnimations()[0];
    $('seek').value = String(position);
  }
  if (!animation) return;
  animation.pause();
  animation.currentTime = settings.delay + settings.duration * position / 100;
});
$('copy').addEventListener('click', async () => {
  const code = $('code').value;
  try {
    await copyText(code);
    if ($('code').value === code) $('copy-status').textContent = 'Copied to clipboard.';
  } catch {
    if ($('code').value === code) {
      $('code').focus();
      $('code').select();
      $('copy-status').textContent = 'Clipboard unavailable. Copy the selected code manually.';
    }
  }
});
$('select').addEventListener('click', () => { $('code').focus(); $('code').select(); });
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', render);
$('editor').hidden = false;
render();
