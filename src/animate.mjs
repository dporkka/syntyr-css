/**
 * Optional Syntyr animation companion. Native Web Animations API only.
 * No imports, DOM side effects, hidden initial states, or implicit observers.
 *
 * Import only where application-driven motion is needed. CSS-first consumers
 * can continue using syntyr.motion.css without loading any JavaScript.
 */

const PRESETS = new Set([
  'fade', 'enter', 'scale',
  'fade-in-up', 'fade-out-up', 'slide-out-up', 'fade-in-down', 'fade-out-down', 'slide-out-down', 'fade-in-left', 'fade-out-left', 'slide-out-left', 'fade-in-right', 'fade-out-right', 'slide-out-right', 'page-fade-in', 'page-fade-out',
  'fade-in', 'fade-out', 'slide-up', 'slide-down', 'slide-left', 'slide-right',
  'zoom-in', 'zoom-out', 'pop', 'bounce', 'pulse', 'shake', 'rotate-in', 'flip-in', 'rotate',
]);
const ITERATION_DIRECTIONS = new Set(['normal', 'reverse', 'alternate', 'alternate-reverse']);
const DIRECTIONS = new Set(['up', 'down', 'left', 'right']);
const NOOP = () => {};
// Tracks one-shot reveals without retaining detached DOM nodes.
const revealedElements = new WeakSet();

function reducedMotion() {
  return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true;
}

function styleOf(element) {
  return globalThis.getComputedStyle?.(element);
}

function token(style, name, fallback) {
  return style?.getPropertyValue(name)?.trim() || fallback;
}

function milliseconds(value, fallback) {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? value : fallback;
  if (typeof value !== 'string') return fallback;
  const match = /^([0-9]*\.?[0-9]+)\s*(ms|s)$/.exec(value.trim());
  return match ? Number(match[1]) * (match[2] === 's' ? 1000 : 1) : fallback;
}

function keyframes(preset, options, style) {
  if (preset === 'fade' || preset === 'fade-in' || preset === 'page-fade-in') return [{ opacity: 0 }, { opacity: 1 }];
  if (preset === 'fade-out' || preset === 'page-fade-out') return [{ opacity: 1 }, { opacity: 0 }];
  if (preset === 'zoom-out') {
    const to = options.scaleFrom ?? token(style, '--syn-motion-scale-from', '0.96');
    return [{ opacity: 1, scale: '1' }, { opacity: 0, scale: String(to) }];
  }
  if (preset === 'pop') return [
    { opacity: 0, scale: '0.85' },
    { opacity: 1, scale: '1.06', offset: 0.65 },
    { opacity: 1, scale: '1' },
  ];
  if (preset === 'pulse') return [{ scale: '1' }, { scale: '1.06' }, { scale: '1' }];
  if (preset === 'bounce') {
    const distance = options.distance ?? token(style, '--syn-motion-distance', '.75rem');
    return [{ translate: '0 0' },
      { translate: '0 calc(-.3 * ' + String(distance) + ')' },
      { translate: '0 0' }];
  }
  if (preset === 'shake') return [
    { translate: '0 0' }, { translate: '-.35rem 0' },
    { translate: '.35rem 0' }, { translate: '-.35rem 0' },
    { translate: '.35rem 0' }, { translate: '0 0' },
  ];
  if (preset === 'rotate') {
    const rotation = options.rotation === undefined ? 360 : options.rotation;
    if (typeof rotation !== 'number' || !Number.isFinite(rotation)) {
      throw new TypeError('rotation must be a finite number of degrees');
    }
    return [{ rotate: '0deg' }, { rotate: String(rotation) + 'deg' }];
  }
  if (preset === 'rotate-in') return [
    { opacity: 0, rotate: '-12deg' }, { opacity: 1, rotate: '0deg' },
  ];
  if (preset === 'flip-in') return [
    { opacity: 0, rotate: 'y -80deg' }, { opacity: 1, rotate: 'y 0deg' },
  ];
  if (preset === 'scale' || preset === 'zoom-in') {
    const from = options.scaleFrom ?? token(style, '--syn-motion-scale-from', '0.96');
    return [{ opacity: 0, scale: String(from) }, { opacity: 1, scale: '1' }];
  }

  const directional = /^(fade-in|fade-out|slide-out)-(up|down|left|right)$/.exec(preset);
  if (directional) {
    const distance = String(options.distance ?? token(style, '--syn-motion-distance', '.75rem'));
    const negative = 'calc(-1 * ' + distance + ')';
    const entrance = {up:'0 '+distance,down:'0 '+negative,left:distance+' 0',right:negative+' 0'};
    const exit = {up:'0 '+negative,down:'0 '+distance,left:negative+' 0',right:distance+' 0'};
    const [,kind,travel] = directional;
    return kind === 'fade-in'
      ? [{opacity:0,translate:entrance[travel]},{opacity:1,translate:'0 0'}]
      : [{opacity:1,translate:'0 0'},{opacity:0,translate:exit[travel]}];
  }
  if (preset.startsWith('slide-')) {
    const distance = options.distance ?? token(style, '--syn-motion-distance', '.75rem');
    const offset = String(distance);
    const origins = {
      'slide-up': '0 ' + offset,
      'slide-down': '0 calc(-1 * ' + offset + ')',
      'slide-left': offset + ' 0',
      'slide-right': 'calc(-1 * ' + offset + ') 0',
    };
    return [{ opacity: 0, translate: origins[preset] },
      { opacity: 1, translate: '0 0' }];
  }

  const direction = options.direction ?? 'up';
  if (!DIRECTIONS.has(direction)) throw new TypeError('Invalid direction: ' + direction);
  const distance = options.distance ?? token(style, '--syn-motion-distance', '.75rem');
  const offset = String(distance);
  // CSS math works with both functional lengths (calc/var) and signed values.
  // Prefixing '-' to 'calc(...)' produces invalid keyframes.
  const negative = 'calc(-1 * ' + offset + ')';
  const origin = {
    up: '0 ' + offset,
    down: '0 ' + negative,
    left: negative + ' 0',
    right: offset + ' 0',
  }[direction];
  return [{ opacity: 0, translate: origin }, { opacity: 1, translate: '0 0' }];
}

function speedMultiplier(options, style) {
  const selected = options.speed;
  if (selected !== undefined) {
    if (typeof selected !== 'number' || !Number.isFinite(selected) || selected <= 0) {
      throw new TypeError('speed must be a positive finite multiplier');
    }
    return selected;
  }
  const inherited = Number(token(style, '--syn-animation-speed', '1'));
  return Number.isFinite(inherited) && inherited > 0 ? inherited : 1;
}

function repeatCount(options, style) {
  if (options.loop !== undefined && typeof options.loop !== 'boolean') {
    throw new TypeError('loop must be a boolean');
  }
  if (options.loop === true && options.iterations !== undefined) {
    throw new TypeError('Use either loop: true or iterations, not both');
  }
  if (options.iterations !== undefined) {
    const count = options.iterations;
    if (typeof count !== 'number' || !(count === Infinity || (Number.isInteger(count) && count >= 1))) {
      throw new TypeError('iterations must be a positive integer or Infinity');
    }
    return count;
  }
  if (options.loop === true) return Infinity;
  if (options.loop === false) return 1;
  const value = token(style, '--syn-animation-iterations', '1');
  if (value === 'infinite') return Infinity;
  const count = Number(value);
  return /^\d+$/.test(value) && Number.isSafeInteger(count) && count >= 1 ? count : 1;
}

/**
 * Animate a single already-rendered element. Returns an Animation (or null when
 * reduced motion / native support is unavailable). Never mutates inline styles.
 * @param {Element} element
 * @param {string} [preset='enter'] A built-in animation name.
 * @param {{duration?: number, delay?: number, easing?: string,
 *  direction?: 'up'|'down'|'left'|'right', distance?: string, scaleFrom?: string,
 *  speed?: number, rotation?: number,
 *  iterations?: number, loop?: boolean,
 *  iterationDirection?: 'normal'|'reverse'|'alternate'|'alternate-reverse'}} [options]
 */
export function animate(element, preset = 'enter', options = {}) {
  if (!PRESETS.has(preset)) throw new TypeError('Unknown Syntyr animation: ' + preset);
  if (!element || typeof element.animate !== 'function' || reducedMotion()) return null;

  const style = styleOf(element);
  const duration = milliseconds(options.duration,
    milliseconds(token(style, '--syn-motion-duration', '220ms'), 220));
  const delay = milliseconds(options.delay, 0);
  const easing = options.easing ?? token(style, '--syn-ease-out', 'cubic-bezier(.22, 1, .36, 1)');
  const iterations = repeatCount(options, style);
  const speed = speedMultiplier(options, style);
  const iterationDirection = options.iterationDirection;
  if (iterationDirection !== undefined && !ITERATION_DIRECTIONS.has(iterationDirection)) {
    throw new TypeError('Invalid iteration direction: ' + iterationDirection);
  }

  // fill:none prevents completed animations from capturing focus, disabled,
  // transform, or opacity styles after their one-shot effect has finished.
  const animation = element.animate(keyframes(preset, options, style), {
    duration, easing, delay, iterations, fill: 'none',
    ...(iterationDirection === undefined ? {} : { direction: iterationDirection }),
  });
  // Native playbackRate updates speed without creating timers or rewriting
  // timing/keyframes. This also works for infinite and alternating cycles.
  animation.playbackRate = speed;
  return animation;
}

/**
 * Coordinate independent animations through WAAPI delays, with no timers.
 * @param {Iterable<Element>} elements
 * @param {string} [preset='enter']
 * @param {object} [options] Supports animate() options plus interval (ms).
 * @returns {Array<Animation|null>}
 */
export function stagger(elements, preset = 'enter', options = {}) {
  const targets = Array.from(elements ?? []);
  const style = targets.length ? styleOf(targets[0]) : null;
  const interval = milliseconds(options.interval,
    milliseconds(token(style, '--syn-motion-stagger', '65ms'), 65));
  const initialDelay = milliseconds(options.delay, 0);
  return targets.map((element, index) =>
    animate(element, preset, { ...options, delay: initialDelay + interval * index }));
}

/**
 * Progressive one-time viewport animations. Elements remain visible until their
 * intersection actually triggers; unsupported APIs do not hide content.
 * Call explicitly after rendering an HTML fragment. No MutationObserver.
 *
 * <div class="syn-root"><p data-syn-reveal="enter">New feature</p></div>
 *
 * @param {Document|Element} [root=document] Query scope.
 * @returns {() => void} Disconnects the observer.
 */
export function observeReveals(root = globalThis.document) {
  if (!root?.querySelectorAll || !globalThis.IntersectionObserver || reducedMotion()) return NOOP;

  const targets = Array.from(root.querySelectorAll('.syn-root [data-syn-reveal]'))
    .filter(element => !revealedElements.has(element));
  if (!targets.length) return NOOP;

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      // Two observers can queue callbacks for the same target. Mark before
      // animating so rescans and queued entries cannot replay a reveal.
      if (revealedElements.has(entry.target)) continue;
      revealedElements.add(entry.target);
      const preset = entry.target.dataset?.synReveal || 'enter';
      animate(entry.target, PRESETS.has(preset) ? preset : 'enter', { iterations: 1 });
    }
  }, { threshold: 0.1 });

  for (const element of targets) observer.observe(element);
  return () => observer.disconnect();
}

/**
 * Optional scroll affordance for a separate, non-scrolling wrapper.
 * Pass content for resize tracking, or refresh after application-driven updates.
 * Current browsers report negative scrollLeft for RTL; the magnitude is travel.
 */
export function observeScrollCue(wrapper, scroller, {axis='vertical',content,edges=false} = {}) {
  if (!['horizontal','vertical'].includes(axis)) throw new TypeError('Invalid scroll cue axis');
  if (!wrapper?.dataset || !scroller?.addEventListener) throw new TypeError('Expected wrapper and scroller');
  let active = true;
  const refresh = () => {
    if (!active) return;
    const horizontal = axis === 'horizontal';
    const extent = horizontal ? scroller.scrollWidth-scroller.clientWidth : scroller.scrollHeight-scroller.clientHeight;
    const offset = horizontal ? Math.abs(scroller.scrollLeft) : Math.max(0,scroller.scrollTop);
    wrapper.dataset.synScrollCue = extent-offset > 1 ? 'more' : 'end';
    if (edges) {
      wrapper.dataset.synScrollAxis = axis;
      const start = extent > 1 && offset > 1;
      const end = extent-offset > 1;
      wrapper.dataset.synScrollEdges = start ? (end ? 'start end' : 'start') : (end ? 'end' : 'none');
    }
  };
  scroller.addEventListener('scroll',refresh,{passive:true});
  const observer = typeof globalThis.ResizeObserver === 'function' ? new globalThis.ResizeObserver(refresh) : null;
  observer?.observe(scroller);
  if (content && content !== scroller) observer?.observe(content);
  refresh();
  return {refresh,disconnect() {
    if (!active) return;
    active=false;
    observer?.disconnect();
    scroller.removeEventListener('scroll',refresh);
    delete wrapper.dataset.synScrollCue;
    if (edges) {
      delete wrapper.dataset.synScrollAxis;
      delete wrapper.dataset.synScrollEdges;
    }
  }};
}

/**
 * Progressively enhance an application-owned same-document page update.
 * Resolves after the update callback, not the visual transition. Never
 * intercepts links or navigation; failures from the host update propagate.
 */
export async function transitionPage(update, doc=globalThis.document) {
  if (typeof update !== 'function') throw new TypeError('Expected page update callback');
  let pending;
  const runOnce = () => pending ??= Promise.resolve().then(update);
  if (reducedMotion() || typeof doc?.startViewTransition !== 'function') {
    await runOnce();
    return;
  }
  let transition;
  try { transition = doc.startViewTransition(runOnce); }
  catch { await runOnce();return; }
  // The browser may skip the animation (e.g. a hidden document). That
  // must not turn a successful update into an unhandled rejection.
  transition.ready?.catch(()=>{});
  transition.finished?.catch(()=>{});
  await transition.updateCallbackDone;
}
