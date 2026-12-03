// Editor-only model. The canonical keyframes live in syntyr.motion.css.
export const presets = Object.freeze([
  ...('fade-in fade-out slide-up slide-down slide-left slide-right zoom-in zoom-out pop bounce pulse shake rotate rotate-in flip-in float wiggle heartbeat swing blur-in skew-in expand-in flip-out'.split(' ').map(id => Object.freeze({id, kind:'css'}))),
  ...('stroke-draw stroke-erase stroke-draw-erase stroke-flow stroke-pulse'.split(' ').map(id => Object.freeze({id, kind:'stroke'}))),
]);
export const defaultPath = 'M 12 50 L 38 76 L 88 24';
const easings = ['ease', 'ease-in', 'ease-out', 'ease-in-out', 'linear', 'cubic-bezier(.22, 1, .36, 1)'];
const directions = ['normal','reverse','alternate','alternate-reverse'];

function bounded(value, fallback, min, max, label) {
  const n = value === undefined ? fallback : typeof value === 'string' && value.trim() === '' ? NaN : Number(value);
  if (!Number.isFinite(n) || n < min || n > max) throw new TypeError('Invalid ' + label);
  return n;
}
export function normalize(input = {}) {
  const preset = input.preset ?? 'fade-in';
  const entry = presets.find(p => p.id === preset);
  if (!entry) throw new TypeError('Invalid preset');
  const easing = input.easing ?? 'ease-out';
  const direction = input.direction ?? 'normal';
  if (!easings.includes(easing)) throw new TypeError('Invalid easing');
  if (!directions.includes(direction)) throw new TypeError('Invalid direction');
  const iterations = input.iterations === 'infinite' ? 'infinite' : bounded(input.iterations, 1, 1, 20, 'iterations');
  if (iterations !== 'infinite' && !Number.isInteger(iterations)) throw new TypeError('Invalid iterations');
  const path = input.path ?? defaultPath;
  const color = input.color ?? '#2563eb';
  if (typeof path !== 'string' || path.length > 4000 || !/^\s*[Mm][0-9\s.,+\-eEMmLlHhVvCcSsQqTtAaZz]+$/.test(path)) throw new TypeError('Invalid SVG path data');
  if (typeof color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(color)) throw new TypeError('Invalid color');
  return {
    preset, kind:entry.kind, duration:bounded(input.duration, 800, 50, 10000, 'duration'),
    delay:bounded(input.delay, 0, 0, 5000, 'delay'), easing, direction, iterations,
    distance:bounded(input.distance, 16, 0, 100, 'distance'),
    scale:bounded(input.scale, .85, .1, 2, 'scale'),
    rotation:bounded(input.rotation, 360, -720, 720, 'rotation'),
    strokeWidth:bounded(input.strokeWidth, 4, .5, 20, 'stroke width'), path, color,
  };
}
function identity(settings) {
  // Stable settings-derived scope; full preset and settings are used in the hash.
  let a = 2166136261, b = 5381;
  for (const char of JSON.stringify(settings)) {
    const code = char.codePointAt(0);
    a = Math.imul(a ^ code, 16777619);
    b = Math.imul(b, 33) ^ code;
  }
  return 'syn-embed-' + (a >>> 0).toString(36) + '-' + (b >>> 0).toString(36);
}
export function buildExport(input, keyframes) {
  const s = normalize(input);
  const name = 'syn-animate-' + s.preset;
  if (typeof keyframes !== 'string' || !keyframes.startsWith('@keyframes ' + name + ' ') || /[<>]/.test(keyframes)) throw new TypeError('Invalid keyframes');
  const scope = identity(s);
  const animation = scope + '-motion';
  const tokens = '--syn-animation-duration: ' + s.duration + 'ms; --syn-animation-delay: ' + s.delay + 'ms; --syn-animation-easing: ' + s.easing + '; --syn-animation-iterations: ' + s.iterations + '; --syn-animation-direction: ' + s.direction + '; --syn-animation-distance: ' + s.distance + 'px; --syn-animation-scale: ' + s.scale + '; --syn-animation-rotation: ' + s.rotation + 'deg';
  const marker = s.kind === 'stroke'
    ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="160" height="160" aria-hidden="true" focusable="false"><path CLASS d="' + s.path + '" pathLength="1" fill="none" stroke="' + s.color + '" stroke-width="' + s.strokeWidth + '" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    : '<div CLASS>Animated content</div>';
  const html = marker.replace('CLASS', 'class="' + scope + '"');
  const syntyr = '<div class="syn-root">\n  ' + marker.replace('CLASS', 'data-syn-animate="' + s.preset + '" style="' + tokens + '"') + '\n</div>';
  const css = '@media (prefers-reduced-motion: no-preference) {\n  ' + keyframes.replace('@keyframes ' + name, '@keyframes ' + animation) + '\n  .' + scope + ' {\n    ' + tokens + ';\n    animation: ' + animation + ' ' + s.duration + 'ms ' + s.easing + ' ' + s.delay + 'ms ' + s.iterations + ' ' + s.direction + ';\n  }\n}';
  return {html, css, embed:'<style>\n' + css + '\n</style>\n' + html, syntyr};
}
