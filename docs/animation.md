# Optional Syntyr animation library

`syntyr.animate.mjs` is an **opt-in, dependency-free ES module** for
application-triggered motion. It delegates timing and compositing to the native
**Web Animations API** and viewport detection to **IntersectionObserver**.
There are no imports, startup side effects, global listeners, background timers,
framework adapters, CSS resets, or changes to core Syntyr.

Use the CSS-only `syntyr.motion.css` for static declarative effects. Load this
JavaScript module only when you actually need to trigger animations in code or
observe viewport entry; either add-on can be used without the other.

## Install and invoke

Copy `dist/syntyr.animate.mjs` and, if desired, `dist/syntyr.core.css` to
your own static directory. The module needs no bundler and runs in evergreen
browsers that support ES modules.

```html
<link rel="stylesheet" href="/css/syntyr.core.css">
<main class="syn-root">
  <button id="show" type="button">Animate card</button>
  <article id="card">Card content stays visible without JavaScript.</article>
</main>
<script type="module" src="/js/animation-demo.mjs"></script>
```

```js
// /js/animation-demo.mjs
import { animate, stagger, observeReveals } from '/js/syntyr.animate.mjs';

document.querySelector('#show')?.addEventListener('click', () => {
  const card = document.querySelector('#card');
  animate(card, 'enter', { direction: 'up', duration: 280 });
});

stagger(document.querySelectorAll('.syn-root .card'), 'fade', {
  interval: 75, delay: 0,
});

// This does nothing until invoked, and only animates opted-in descendants.
const disconnect = observeReveals(document);
// Call disconnect() when unmounting the page/region.
```

When the experimental `@syntyr/css` npm package is published, the module
also has a dedicated typed subpath:

```js
import { animate } from '@syntyr/css/animate';
```

That subpath exposes only the optional animation code and matching TypeScript
declarations. The default package import remains the CSS entrypoint.

## Minimal API

| Export | Purpose | Result |
| --- | --- | --- |
| `animate(element, preset = 'enter', options?)` | Animate one element on demand | Native `Animation` or `null` |
| `stagger(iterable, preset = 'enter', options?)` | Animate each element with an incremental WAAPI delay | Array of animations or `null` entries |
| `observeReveals(root = document)` | Observe `.syn-root [data-syn-reveal]` once per element | `disconnect()` cleanup function |

Presets include `fade-in`, `fade-out`, `slide-up`, `slide-down`,
`slide-left`, `slide-right`, `zoom-in`, `zoom-out`, `pop`, `bounce`,
`pulse`, `shake`, `rotate-in`, `flip-in` and `rotate`. The existing `fade`,
`enter` and `scale` aliases remain supported. `enter` takes
`direction: 'up' | 'down' | 'left' | 'right'` (direction of entrance),
while named `slide-*` presets specify travel direction.
Use `distance` and `scaleFrom` to customize supported effects.

**Playback controls:** `iterations: 3` repeats three times;
`loop: true` (or `iterations: Infinity`) repeats indefinitely.
Repetition is **off by default** (`iterations: 1`).
Use `iterationDirection: 'alternate'` to reverse every other cycle.
Also supported: `normal`, `reverse`, `alternate-reverse`.
`loop: true` and `iterations` cannot both be set;
invalid counts/directions throw `TypeError`. The native Animation
returned by `animate()` exposes `pause()`, `play()` and `cancel()`.

**Speed and rotation:** `speed: 2` runs at double speed; `speed: .5`
runs at half speed. The value is a positive finite multiplier of
native playback rate, and defaults to `--syn-animation-speed` or `1`.
`rotation: -360` makes the `rotate` preset spin counterclockwise
(`360` degrees is the default clockwise turn). The JavaScript
options are also available through `stagger()`.
Use `iterationDirection: 'reverse'` to reverse an entire
animation sequence, including its keyframe progression.

All presets accept `duration` and `delay` in milliseconds and `easing`
as a CSS timing function. `stagger` additionally accepts `interval` in
milliseconds. The module reads existing CSS custom properties when options
are omitted: `--syn-motion-duration` (220ms default),
`--syn-motion-stagger` (65ms), `--syn-motion-distance` (.75rem),
`--syn-motion-scale-from` (.96), and `--syn-ease-out`
(`cubic-bezier(.22, 1, .36, 1)`). These defaults also work without a Syntyr
stylesheet, and per-element CSS tokens can override them.

The CSS token `--syn-animation-iterations: 3` (or `infinite`) can
supply the JS helper's default repetition count. Explicit options win.
`stagger()` accepts repetition options; `observeReveals()` always
uses a single cycle, even when the CSS token requests looping.

```js
const running = animate(card, 'rotate', {
  loop: true, speed: 2, rotation: 360, duration: 900,
});
running?.pause();
running?.play();
running?.cancel();

animate(card, 'slide-up', {
  iterations: 3, iterationDirection: 'alternate', duration: 300,
});

// Exit effects are visual, not semantic hiding:
const exit = animate(card, 'fade-out', { duration: 220, iterations: 1 });
if (exit) exit.finished.then(() => { card.hidden = true; }).catch(() => {});
else card.hidden = true; // Reduced-motion and missing-API fallback
```

Unknown presets and invalid directions throw `TypeError`; missing target,
missing Web Animations API, or a reduced-motion preference return `null`
without modifying the DOM. Prefer `animation?.cancel()` for interruption and
`animation?.finished` when coordinating an actual transition (cancellation
rejects its promise). Animation properties are released at the end rather
than persisting a hidden or transformed element.

## Viewport reveals

```html
<section class="syn-root">
  <h2>Visible with CSS alone</h2>
  <p data-syn-reveal="enter">Animate on first viewport entry.</p>
  <p data-syn-reveal="fade">Fade when first seen.</p>
</section>
```

```js
import { observeReveals } from '/js/syntyr.animate.mjs';
const disconnect = observeReveals(document);
```

No `IntersectionObserver` is created automatically; call `observeReveals`
after rendering the relevant HTML fragment. It observes only descendants of
`.syn-root` with a `data-syn-reveal` attribute, runs each animation once,
and does **not** add `opacity: 0` to page content before JavaScript starts.
A region can be re-scanned after HTMX/Datastar/React renders new nodes.
The root argument limits the query, and the return function disconnects it.
There is no `MutationObserver` or automatic event interception.

## Accessibility and performance

- `prefers-reduced-motion: reduce` takes precedence over all presets and
  custom durations. Reduced-motion users always get visible, immediate content;
  if that preference changes while observing, animation is checked again.
- Content is never hidden while waiting for JavaScript, scroll observation,
  or native feature detection. Effects do not replace semantic HTML, focus
  management, ARIA announcements, or actual state-change notifications.
- Keyframes use composited `opacity`, `translate`, and `scale` rather than
  layout dimensions. Avoid animating essential text and high-density data,
  where fading can temporarily reduce readability. An element with custom
  individual transform properties may need a wrapper for composition.
- The module defaults to `fill: 'none'` and `iterations: 1`.
  A fade-out resets to visible CSS state unless your application
  separately removes/hides the content. Loops also use `fill: 'none'`;
  cancel long-running effects on component teardown.
- For layout changes, prefer native View Transitions where available. For
  interactive scrubbing and complex timelines, use a specialized animation
  engine *outside* Syntyr instead of expanding this low-level module.

## Verification

```sh
node --test tests/animate.test.mjs
# Optional local Chromium smoke test; install Playwright separately
python3 tests/website_animation_browser.py
python3 scripts/build.py --check
python3 -m unittest discover -s tests -v
```

Node is for the optional JavaScript behavior tests, **not** for building
Syntyr or using the CSS library. The production JS is copied byte-for-byte
by Syntyr's existing Python build, allowing deterministic release checks.


## Website animation presets (CSS only)

`syntyr.motion.css` provides **15 opt-in, non-scroll-linked website
animations**. No JavaScript or animation framework is needed. Only
elements with `data-syn-animate` animate, independently of the
`data-syn-scroll` view timeline and the optional icon animations.
These are **unreleased alpha.5 source candidate** features.

```html
<link rel="stylesheet" href="/css/syntyr.core.css">
<link rel="stylesheet" href="/css/syntyr.motion.css">
<main class="syn-root">
  <h2 data-syn-animate="fade-in">Welcome back</h2>
  <div class="syn-panel" data-syn-animate="slide-up">
    CSS-only entrance.
  </div>
  <span class="syn-badge" data-syn-animate="pulse"
        style="--syn-animation-iterations: 3;
               --syn-animation-duration: 800ms">Three pulses</span>
  <span class="syn-badge syn-animate--loop" data-syn-animate="bounce"
        aria-hidden="true"
        style="--syn-animation-duration: 1200ms;
               --syn-animation-direction: alternate">●</span>
  <span class="syn-badge syn-animate--loop"
        data-syn-animate="rotate" aria-hidden="true"
        style="--syn-animation-duration: 1.2s;
               --syn-animation-speed: 2;
               --syn-animation-rotation: -360deg">◌</span>
</main>
```

### Available effects

| Animation | Purpose |
| --- | --- |
| `data-syn-animate="fade-in"` | Gentle opacity entrance |
| `data-syn-animate="fade-out"` | Visual opacity exit |
| `data-syn-animate="slide-up"` | Move upward into place |
| `data-syn-animate="slide-down"` | Move downward into place |
| `data-syn-animate="slide-left"` | Move leftward into place |
| `data-syn-animate="slide-right"` | Move rightward into place |
| `data-syn-animate="zoom-in"` | Scale up and appear |
| `data-syn-animate="zoom-out"` | Scale down and disappear |
| `data-syn-animate="pop"` | Brief overshoot entrance |
| `data-syn-animate="bounce"` | Vertical bounce |
| `data-syn-animate="pulse"` | Gentle scale emphasis |
| `data-syn-animate="shake"` | Horizontal shake |
| `data-syn-animate="rotate"` | Complete turn, clockwise or counterclockwise |
| `data-syn-animate="rotate-in"` | Rotate gently into view |
| `data-syn-animate="flip-in"` | 3D Y-axis entrance |

### Timing and loop controls

| CSS variable | Default | Purpose |
| --- | --- | --- |
| `--syn-animation-duration` | `420ms` | Duration of each cycle |
| `--syn-animation-speed` | `1` | Positive speed multiplier: `0.5` slow, `2` fast (modern CSS typed arithmetic) |
| `--syn-animation-delay` | `0ms` | Delay before start |
| `--syn-animation-easing` | `ease-out` | Timing function |
| `--syn-animation-iterations` | `1` | Count or `infinite` |
| `--syn-animation-direction` | `normal` | `normal` / `reverse` / `alternate` / `alternate-reverse` |
| `--syn-animation-play-state` | `running` | `running` or `paused` |
| `--syn-animation-fill-mode` | `none` | Native CSS fill mode |
| `--syn-animation-distance` | `1rem` | Slide / bounce distance |
| `--syn-animation-scale` | `.94` | Zoom start or end scale |
| `--syn-animation-rotation` | `360deg` | Rotation angle; set `-360deg` for counterclockwise |

`syn-animate--loop` is shorthand for an infinite iteration count.
Set `--syn-animation-iterations: 2` or any positive CSS iteration count
to make a finite loop. Combine with
`--syn-animation-direction: alternate` to avoid abrupt jumps.
A host can pause via `--syn-animation-play-state: paused` without
shipping a Syntyr runtime. `--syn-animation-speed: 2` halves the cycle
duration; `--syn-animation-speed: 0.5` doubles it. Modern CSS engines
with typed arithmetic support the multiplier directly. Browsers without
typed CSS division retain the explicit `--syn-animation-duration`
instead. CSS users can always set that duration directly for universal
speed control. The CSS speed multiplier changes cycle duration but
does not change delay; native JavaScript playback rate changes the
animation clock (including delays).

**Accessibility:** Animations do not create a hidden baseline state.
Under `prefers-reduced-motion: reduce` all presets and loops are
disabled. `fade-out` and `zoom-out` are visual only: by default,
they return to visible state afterward, because fill is `none`.
When dismissing a dialog, button or actionable content, update the
DOM/HTML state and focus as well—opacity or
`animation-fill-mode: forwards` is not a semantic hide.
Keep infinite loops decorative and avoid moving essential text.

## Responsive two-row logo marquee (CSS only)

The optional `syntyr.motion.css` module includes a seamless, continuous
logo marquee for landing pages, customer galleries and partner strips.
The `.syn-logo-marquee` wrapper holds two `.syn-logo-marquee__row`
elements, each containing a `.syn-logo-marquee__track` and two matching
`.syn-logo-marquee__group` lists. One row moves left and the other right;
each row has adjustable speed and direction. **No JavaScript** or
animation library is needed, and no logos, fonts, or network assets are
bundled with Syntyr. This is an **unreleased alpha.5 source candidate**.

### Copy-and-paste HTML

Load `syntyr.motion.css` alongside the chosen Syntyr core stylesheet.
Replace the sample paths and logo names with your own, and repeat
each row's *exact same group* once. The second copy must remain
`aria-hidden="true"` and `inert` so assistive technology and keyboard
navigation never encounter duplicate logos or links.

```html
<link rel="stylesheet" href="/css/syntyr.core.css">
<link rel="stylesheet" href="/css/syntyr.motion.css">

<section class="syn-root syn-logo-marquee" aria-label="Our customers"
         style="--syn-logo-gap: 2rem; --syn-logo-height: 2rem">
  <!-- Row 1: leftward, 30 seconds per cycle -->
  <div class="syn-logo-marquee__row" data-syn-logo-direction="left"
       style="--syn-logo-duration: 30s">
    <div class="syn-logo-marquee__track">
      <ul class="syn-logo-marquee__group">
        <li><img src="/logos/acme.svg" alt="Acme" width="120" height="40"></li>
        <li><img src="/logos/north.svg" alt="North" width="120" height="40"></li>
        <li><img src="/logos/orbit.svg" alt="Orbit" width="120" height="40"></li>
      </ul>
      <!-- Identical second copy; purely decorative -->
      <ul class="syn-logo-marquee__group" aria-hidden="true" inert>
        <li><img src="/logos/acme.svg" alt="" width="120" height="40"></li>
        <li><img src="/logos/north.svg" alt="" width="120" height="40"></li>
        <li><img src="/logos/orbit.svg" alt="" width="120" height="40"></li>
      </ul>
    </div>
  </div>

  <!-- Row 2: rightward, 40 seconds per cycle (1.5× speed) -->
  <div class="syn-logo-marquee__row" data-syn-logo-direction="right"
       style="--syn-logo-duration: 40s; --syn-logo-speed: 1.5">
    <div class="syn-logo-marquee__track">
      <ul class="syn-logo-marquee__group">
        <li><img src="/logos/lumen.svg" alt="Lumen" width="120" height="40"></li>
        <li><img src="/logos/pixel.svg" alt="Pixel" width="120" height="40"></li>
        <li><img src="/logos/zenith.svg" alt="Zenith" width="120" height="40"></li>
      </ul>
      <ul class="syn-logo-marquee__group" aria-hidden="true" inert>
        <li><img src="/logos/lumen.svg" alt="" width="120" height="40"></li>
        <li><img src="/logos/pixel.svg" alt="" width="120" height="40"></li>
        <li><img src="/logos/zenith.svg" alt="" width="120" height="40"></li>
      </ul>
    </div>
  </div>
</section>
```

Rows accept `data-syn-logo-direction="left"` (the default) or
`data-syn-logo-direction="right"`. Set the duration and multiplier on
each row independently, or set shared defaults on the root.
The layout adapts to narrow and wide viewports using container query
units, flexible logo widths, and gap variables; small lists expand to
fill each row, while long lists keep their intrinsic width.
The exact visual loop uses two *identical* groups and shifts the
combined track by **half its width**, so there is no abrupt reset.
Keep both copies in the **same order with matching sizing**; differing
logos or reordered items cause a visible seam.

### Maintaining one source list (optional enhancement)

If logos change frequently, generate the two identical lists from one array
in your SSR/CMS template instead of editing both by hand. You can also
render **one** group per row and use this small, optional enhancement to
duplicate it after load. With JavaScript disabled, the original logos remain
visible and the incomplete track stays still; CSS-only copied markup above
needs **no** JavaScript.

```js
// Copy into your own local module. Run after rendering the logo rows.
for (const row of document.querySelectorAll('.syn-root .syn-logo-marquee__row')) {
  const track = row.querySelector(':scope > .syn-logo-marquee__track');
  const source = track?.querySelector(':scope > .syn-logo-marquee__group:only-child');
  if (!source) continue; // Idempotent: never duplicate again
  const copy = source.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.inert = true;
  copy.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
  copy.querySelectorAll('img').forEach(image => { image.alt = ''; });
  track.append(copy);
}
```

This optional snippet has no imports or dependencies. Host it locally to
satisfy sites with strict Content Security Policy; do not attach event
listeners or forms to decorative duplicates. For server-rendered pages,
duplicating the same template fragment twice avoids JavaScript entirely.

### Style and playback variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `--syn-logo-duration` | `32s` | Baseline duration for one full pass (lower = faster) |
| `--syn-logo-speed` | `1` | Positive playback multiplier; `2` = twice as fast, `0.5` = half as fast |
| `--syn-logo-gap` | `clamp(1rem, 3vw, 3rem)` | Horizontal spacing between logos |
| `--syn-logo-height` | `clamp(1.4rem, 3vw, 2.4rem)` | Logo image/SVG block height |
| `--syn-logo-max-width` | `10rem` | Maximum image/SVG width |
| `--syn-logo-row-gap` | `clamp(.75rem, 2vw, 1.5rem)` | Vertical distance between rows |
| `--syn-logo-play-state` | `running` | `running` or `paused` |

`--syn-logo-duration` works in all supported browsers; newer CSS
engines supporting typed division also apply
`calc(var(--syn-logo-duration) / var(--syn-logo-speed))`. To maximize
cross-browser precision, set `--syn-logo-duration` explicitly.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:ba62471601719527dd45406f875cda9bb1983ea2c413a8faa60e5c5439ad68f7 -->

**Accessibility and fallback:** Hover pauses scrolling in place. When a
row or one of its links receives focus, that row shows the original
logos as a static, wrapped list and hides the decorative copy. Scrolling
starts again when focus leaves. For a row without links, add
`tabindex="0"`, `role="group"` and a distinct accessible name to let
keyboard users reach it.

With reduced motion or just one group, the original logos stay static
and wrap without horizontal clipping. No JavaScript is required. Only
the original logo links are interactive; duplicated links must remain
`inert` and hidden from assistive technologies. Provide real `alt` text
for meaningful logos and empty `alt=""` for decorative copies.

<!-- /coderabbit-ai-generated:v1 -->

This composition lives in the optional motion stylesheet, not core.
There is no mandatory runtime or external asset. See the
[animation showcase](../examples/animation.html) for a self-contained
two-row version using fictional wordmarks. That showcase also provides
optional per-row speed/direction sliders and a pause/resume button; those
controls are demonstration JavaScript only, not a requirement for the
CSS-only component or the embeddable HTML recipe.

## Website block effects (CSS only)

Load the optional `syntyr.motion.css` stylesheet **alongside core**. These
effects can be applied to existing Syntyr Blocks, sections, React-rendered
markup, and CMS templates. No JavaScript, hydration, observer setup, or new
framework is required. This section describes the **unreleased alpha.5
candidate**, not the published alpha.4 assets.

```html
<link rel="stylesheet" href="/css/syntyr.core.css">
<link rel="stylesheet" href="/css/syntyr.motion.css">

<section class="syn-root syn-region" aria-labelledby="features-heading">
  <h2 id="features-heading" data-syn-scroll="rise">Built for clarity</h2>
  <div class="syn-grid">
    <article class="syn-panel" data-syn-scroll="fade">Feature one</article>
    <article class="syn-panel" data-syn-scroll="slide-left">Feature two</article>
    <article class="syn-panel" data-syn-scroll="zoom">Feature three</article>
    <article class="syn-panel" data-syn-scroll="slide-right">Feature four</article>
  </div>
</section>
```

`data-syn-scroll` accepts `fade`, `rise`, `slide-left`,
`slide-right`, or `zoom`. Add it to a short block or an individual
heading/card. Native CSS view timelines link animation progress to scroll
position, with short blocks completing when they have fully entered the viewport,
without JavaScript scroll handlers. Override
`--syn-block-reveal-distance` (default `1.5rem`) or
`--syn-block-reveal-scale` (default `.94`) per element.
Avoid scroll-linked opacity on long-form text or content essential to
understanding the page.

### Image parallax blocks

Apply `data-syn-parallax` to a section with a natural or explicit height.
Include one decorative media layer as a **direct child** marked
`data-syn-parallax-layer`, plus a foreground `data-syn-parallax-content`.

```html
<section class="syn-root syn-region" data-syn-parallax
         style="min-block-size: 26rem; --syn-parallax-travel: 2rem"
         aria-labelledby="parallax-title">
  <img data-syn-parallax-layer src="/images/landscape.webp"
       alt="" width="1600" height="900" loading="lazy">
  <div class="syn-site-hero" data-syn-parallax-content>
    <h2 id="parallax-title">A more engaging hero</h2>
    <p>Important content stays in normal document flow.</p>
    <a class="syn-button syn-button--primary" href="/start">Explore</a>
  </div>
</section>
```

Media is oversized and clipped inside its section. The parent defines a
native view timeline, and the media moves over its visible scroll range.
Use `--syn-parallax-travel` (default `2.5rem` each way) to keep movement
subtle. Make sure foreground text stays readable against the image; add
an overlay if needed. The layer should never contain essential content
or controls. When motion is reduced or view timelines are unsupported,
the image is **static** and all foreground content remains visible.
Avoid `background-attachment: fixed` and JavaScript scroll handlers.

### Button and link microinteractions

Unreleased alpha.5 source preview. Load core plus the optional motion module.
Use native buttons for actions and anchors for navigation. The optional
`syn-action-icon` class sizes an inline decorative glyph or SVG; it also works
without motion.css. Put it before or after the label. A text label stays
visible; icon-only buttons still need an accessible name.

```html
<button type="button" class="syn-button syn-button--primary syn-button--lift">
  <span class="syn-action-content">Continue</span> <span class="syn-action-icon" data-syn-icon-motion="end" aria-hidden="true">→</span>
</button>
<a href="/features" class="syn-link--underline">
  Learn more <span class="syn-action-icon" data-syn-icon-motion="end" aria-hidden="true">→</span>
</a>
```

| Opt-in | Behavior |
|---|---|
| `syn-button--lift` | Move the wrapped label up 2px on hover or keyboard focus |
| `syn-button--scale` | Scale the wrapped label to 1.035 on hover or keyboard focus |
| `syn-button--press` | Scale the wrapped label to .97 during native activation |
| `syn-link--underline` | Keep the underline visible and animate its offset |
| `data-syn-icon-motion="end"` or `"start"` | Move a direct child icon 4px horizontally toward end or start (RTL-aware; physical X axis in vertical writing) |
| `data-syn-icon-motion="up"`, `"down"`, `"rotate"` | Nudge vertically or rotate 12 degrees |

Customize with `--syn-action-duration`, `--syn-action-lift`,
`--syn-action-scale`, `--syn-action-press-scale`, `--syn-action-icon-size`,
`--syn-action-icon-travel`, and `--syn-action-icon-rotation`. Existing
`syn-button--arrow`, shimmer, ripple and gradient-border variants remain
available. Avoid adding both legacy and explicit motion to the same icon.
Wrap plain button label text in a direct child `span.syn-action-content` for lift, scale, or press. The label moves, while the native button surface and hit area remain stationary; plain unwrapped text stays static. Keep interactive descendants out of buttons. Optional icons remain direct siblings of the label. Use one primary button motion style; press can be combined with lift.
Hover effects require a fine hover-capable pointer; keyboard focus still
works without hover. Disabled, ARIA-disabled and busy actions suppress the new
motion effects. Reduced motion and forced colors keep the static controls
and link underline. No runtime JavaScript, layout-space changes, or external
icon dependencies are required. Directional artwork itself is caller-supplied.

### Media hover zoom and existing hover lift

```html
<a class="syn-root syn-panel" style="display: block" href="/portfolio/project" data-syn-hover="zoom">
  <img src="/images/project.webp" alt="Project preview"
       width="640" height="420" data-syn-hover-media>
  <span>Explore the project</span>
</a>
```

Use `data-syn-hover="zoom"` on an image block and
`data-syn-hover-media` on its image. Hover or keyboard focus-within
scales only the media by `--syn-hover-zoom` (default `1.06`) on
fine-pointer devices. For cards, reuse the existing
`syn-surface--lift` from `syntyr.recipes.css` instead of another
hover-lift class. You can use CSS-only scroll effects and static
Syntyr effects together, but check contrast and visual distraction.

**Fallback and accessibility:** Unsupported browsers simply show the
static blocks; no baseline CSS hides content. All new scroll, parallax,
and hover motion is disabled by `prefers-reduced-motion: reduce`.
The module never intercepts input, alters semantics, starts a timer, or
ships an animation dependency. Existing `data-syn-reveal` belongs to
the separate optional JavaScript `observeReveals()` API; it does not
control CSS-only `data-syn-scroll`.


### Animated gradient wash (composable CSS)

Use the existing static `syn-gradient-wash` from `syntyr.effects.css`.
The optional `syntyr.motion.css` adds a decorative, slowly drifting
gradient layer when `data-syn-gradient="drift"` is present. The background
remains static if motion is reduced or unsupported, and all content remains
visible. The animated layer never accepts pointer events.

```html
<link rel="stylesheet" href="/css/syntyr.core.css">
<link rel="stylesheet" href="/css/syntyr.effects.css">
<link rel="stylesheet" href="/css/syntyr.motion.css">

<section class="syn-root syn-gradient-wash" data-syn-gradient="drift"
         style="--syn-gradient-drift-duration: 16s"
         aria-labelledby="gradient-title">
  <div data-syn-gradient-content class="syn-site-hero">
    <h2 id="gradient-title">An atmospheric landing page</h2>
    <p>The content stays stationary and remains readable.</p>
  </div>
</section>
```

Keep the `data-syn-gradient-content` wrapper as a direct child for the
foreground stacking order. The animation moves only a decorative pseudo-element
with a composited `translate`, rather than repainting the entire gradient
on every frame. Use modest sections and inspect contrast against actual
photography or themes. Do not mix `data-syn-gradient` and `data-syn-parallax`
on the same element; instead nest separate wrappers.

### Text accents (no splitting or JavaScript)

```html
<section class="syn-root" aria-labelledby="text-effects-title">
  <h2 id="text-effects-title" data-syn-text="underline">
    A headline with an animated underline
  </h2>
  <p>Supporting information stays completely static.</p>
  <p class="syn-heading" data-syn-text="glint">
    A restrained shifting headline accent
  </p>
</section>
```

`data-syn-text="underline"` uses a native CSS view timeline to
transition underline color as a short heading enters. Without view timelines,
the accent underline is **static** and visible. It preserves natural line
wrapping, selectable text, and the document's accessible name.

`data-syn-text="glint"` animates a text-clipped theme gradient, when
`background-clip: text` is supported; set
`--syn-text-glint-duration` (default `9s`). Reduced motion or increased
contrast leaves the original solid text color. Forced-colors mode also
restores a solid system text color. Do not apply shifting text gradients to
essential text, body paragraphs, form labels, or critical navigation.
Check the foreground contrast in all custom themes: an animated accent
is decorative and is not guaranteed to preserve every arbitrary token
combination's contrast.

The two effects are independent of the optional JavaScript animation
companion and do not add timers, DOM cloning, inaccessible character
splitting, or component variants. They are **alpha.5 source-candidate APIs**
until included in a published Syntyr version.

### Post-freeze review candidate: editorial text reveals

These experimental additions are **not part of the frozen alpha.5 release**.
Use them only on short, non-interactive display headings in a horizontal
writing mode. The optional motion stylesheet is sufficient.

```html
<section class="syn-root">
  <h2 data-syn-text="reveal-up">Ideas into action</h2>
  <h2 data-syn-text="reveal-start">Start with clarity</h2>
  <h2 data-syn-text="reveal-center">Make it memorable</h2>
</section>
```

| Value | Behavior |
| --- | --- |
| `reveal-up` | Bottom-to-top editorial wipe |
| `reveal-start` | Wipe from the reading start; right-to-left in RTL |
| `reveal-center` | Reveal outward from the center |

Each uses a single 650ms clip animation, no permanent clipping, no text
duplication and no JavaScript. Reuse `--syn-animation-duration` (clamped
to 1–1500ms) and `--syn-animation-easing`; delay and looping are deliberately
not exposed. The unanimated text remains in the original layout and DOM.
Unsupported clipping, reduced motion, high contrast, forced colors and print
all keep the static baseline. Avoid combining with other animation attributes
on the same element, interactive descendants, essential instructions, or
long body copy. The reveal clips the whole heading rather than its individual
lines or characters.

For a staggered word entrance, compose existing `slide-up` and delay tokens
on authored inline-block spans (keep actual spaces between words). No new
splitting API or duplicate accessible label is needed:

```html
<h2 class="syn-root">
  <span data-syn-animate="slide-up" style="display:inline-block;--syn-animation-fill-mode:backwards">Create</span>
  <span data-syn-animate="slide-up" style="display:inline-block;--syn-animation-fill-mode:backwards;--syn-animation-delay:90ms">with intent.</span>
</h2>
```

## CSS and SVG animation editor

Open the [animation editor](../examples/animation-editor.html) to preview and
customize 23 website CSS presets, five SVG stroke presets, six electronic
circuit trace presets, four minimalist grid trace presets, and custom keyframes. Adjust duration, delay, easing,
repetition, direction, geometry, and stagger. In on-load and click-toggle
modes, replay, pause or scrub the first cycle across all paths. Hover/focus
and scroll-linked modes follow their native triggers instead.

Paste up to 16 SVG paths, one per line, or import a geometry-only SVG
(up to 64 KiB). Import accepts plain SVG path elements and groups, retains
the viewBox, discards presentation attributes, and rejects transforms,
scripts, event attributes, external references, and unsupported elements.
Set stroke width, trace color, and static track color in the editor.
The default viewBox is 0 0 100 100; adjust it for your own geometry.

The custom keyframe editor supports 2–12 unique offsets, including 0%
and 100%, with opacity, X/Y translation, scale and rotation. Intermediate
frames are sorted by offset during export.

Copy standalone HTML + CSS, matching separate HTML/CSS, a standalone SVG,
a React JSX fragment, or Syntyr markup
that uses the source-candidate `syntyr.motion.css`. Standalone code needs no
Syntyr dependency or JavaScript. Custom keyframes require standalone CSS;
the click-toggle trigger requires HTML (not a standalone SVG). Use separate CSS for strict content security
policies. All exports honor reduced-motion preferences, and the unanimated
state is visible. Infinite repeats are opt-in; use them only for decorative
content and provide pause controls in your own application when needed.

New website CSS presets: `float`, `wiggle`, `heartbeat`, `swing`,
`blur-in`, `skew-in`, `expand-in`, and `flip-out`.
SVG presets: `stroke-draw`, `stroke-erase`, `stroke-draw-erase`,
`stroke-flow`, and `stroke-pulse`. Apply these directly to an SVG path
with `pathLength="1"` so stroke lengths are normalized. They are CSS-only,
not new presets for the optional JavaScript helper.

```html
<svg class="syn-root" viewBox="0 0 100 100" width="100" height="100" aria-hidden="true">
  <path d="M 12 50 L 38 76 L 88 24" pathLength="1"
    fill="none" stroke="currentColor" stroke-width="4"
    data-syn-animate="stroke-draw"
    style="--syn-animation-duration: 900ms"/>
</svg>
```

## Electronic circuit traces

The editor includes chip traces, parallel bus, branching circuit and network
mesh layouts, each with multiple paths. Circuit effects animate a separate
highlight path over a solid static track. The effect represents a decorative
signal or charge packet, not a physical simulation of electron movement.
Use a linear easing and an explicit repeat count or loop for continuous flow.

| Preset | Visual effect |
|---|---|
| electron-flow | Single forward charge packet |
| electron-reverse | Reverse-direction charge packet |
| electron-train | Repeating train of short pulses |
| electron-packet | Paired short and long data pulses |
| electron-surge | Expanding and fading burst |
| electron-scan | Back-and-forth scanning pulse |

Use a normalized pathLength="1" on the animated overlay and retain an
ordinary static SVG path beneath it. The animated overlay has a baseline
stroke-opacity="0", so reduced-motion users and unsupported browsers see
only the static circuit. Avoid essential information encoded solely in motion.

### Native triggers

| Trigger | Behavior |
|---|---|
| On load | Timed animation; delay, stagger and repeats are available |
| Hover / focus | Timed animation while the wrapper is hovered or focused |
| Click / checkbox | Accessible native checkbox toggles animation; no script |
| Scroll-linked viewport entry | A named CSS view timeline drives animation from entry to cover 50% |

The latter three triggers are opt-in wrapper attributes in Syntyr markup:
`data-syn-animation-trigger="hover"`, `"click"` and `"scroll"`.
The click wrapper contains a direct label with its checkbox. Scroll motion
is feature-detected and has no time-based delay, repeat or stagger; browsers
without scroll-timeline support retain a visible static state. Scroll-linked
entry is not a one-shot JavaScript viewport observer.

Standalone exports use isolated, settings-derived selectors and keyframes.
No editor script, CDN or CSS framework is required for playback.

## Minimalist grid traces

The grid family uses fine orthogonal lines and short, sparse signal packets
rather than dense glowing circuit art. Choose square grid (10 paths),
column grid (7 paths), or crosshatch grid (6 paths), then customize the
geometry using the existing SVG path controls.

| Preset | Effect |
|---|---|
| grid-trace-flow | Short forward-moving signal |
| grid-trace-reverse | Short reverse-moving signal |
| grid-trace-pulse | Expanding and fading signal |
| grid-trace-scan | Back-and-forth scanning line |

Default styling is a 2-unit static stroke with a 2.5-unit overlay, slate
track color #cbd5e1, blue signal #2563eb, linear easing, and 80 ms stagger.
For a dark dashboard, use #334155 tracks and #e2e8f0 signals. All colors,
widths, delays, and paths remain editable. The editor offers a dedicated
style reset without discarding custom geometry. Repeats are opt-in.

Grid traces reuse the normalized path and static track contract of the
circuit family, support all four native triggers and six applicable export
formats, and preserve the static tracks under reduced motion. Scroll-linked
mode intentionally omits time-based stagger; standalone SVG does not include
the HTML checkbox trigger.

### Irregular grids and responsive backgrounds

Eight additional layouts expand the editor's geometric library to fifteen:
asymmetric, broken segments, offset junctions, maze traces, diagonal
lattice, isometric lattice, hexagonal network and dot matrix.

Use the grid generator to create irregular segments, staggered turns,
orthogonal lines or diagonal traces. Choose 2–8 lines per axis (at most
16 paths), an unsigned 32-bit seed and 4–24 viewBox units of edge spacing.
The same settings produce the same geometry. Generated paths remain
editable; there is no random generator in the exported code.

The presentation selector offers inline SVG, responsive SVG, hero
background and card background. Background exports contain a decorative
SVG behind replaceable content, use non-scaling strokes, preserve aspect
ratio with crop-to-cover and retain static geometry under reduced motion.
Layout CSS is outside the motion media query. The SVG cannot intercept
pointer input. Responsive SVG and background modes use standalone HTML/CSS
or JSX rather than Syntyr-native markup; a responsive SVG can also be
exported as SVG when the trigger does not require HTML. Hero and card
wrappers are HTML-only compositions, not standalone SVG files.

Grid signal controls include packet length (0.01–0.25 of the packet
period), one to four packets per path, signal opacity, track opacity,
duration and stagger. The editor emits optional grid-specific custom
properties for the normalized dash lengths, gaps and opacity. Scroll
triggers still use viewport progress instead of time-based timing.
Adjust background and signal contrast for the final page; the geometry
is decorative rather than a source of essential information.

### Saved and layered compositions

Copy a versioned composition JSON file and paste it into Restore saved
composition to restore the validated settings and geometry. JSON is an
editor configuration, not an embeddable animation. Imports are bounded
and never interpreted as markup or executable code.

Use Layered background to capture up to four independently timed on-load
SVG stroke, circuit or grid layers. Change settings in the main editor,
add another layer, or edit/replace/reorder/remove existing layers. Each
layer retains its preset, geometry, color, duration, delay, easing,
direction, iteration count and stagger. The exported hero wrapper stacks
decorative SVGs behind replaceable content. Copy HTML/CSS, JSX or versioned
layer JSON; restore a saved layer composition independently of the main
editor. Independent hover, click and scroll triggers are not supported in
layer stacks. Repeats remain opt-in, and playback needs no runtime library.

### Background masks and composition gallery

Select an edge fade, clear center, or directional left/right/top/bottom
fade and adjust its strength. The CSS mask applies only to decorative art,
not the foreground content, and remains outside the reduced-motion media
query. Unsupported mask implementations retain the unmasked background.

The composition gallery loads eight ready-to-customize backgrounds:
Architectural light, Midnight network, Paper lattice, Cellular map,
Contour field, Organic weave, Triangular mesh and Signal corridor.
Select a recipe and load it into the layered editor, then customize its
layers, mask and background color or copy the standalone HTML/CSS,
React JSX or versioned layer JSON.

Four additional named layouts and seeded procedural patterns extend the
geometry library to 19 layouts and eight generator patterns: clipped
Voronoi cells, triangulated strips, topographic contour rings and organic
cubic curves. Voronoi cell boundaries may overlap adjacent cells; contour
rings are decorative rather than actual elevation measurements.

### Visual polyline editing and connected propagation

Open the visual polyline editor to load simple absolute M/L/H/V geometry,
start a new drawing, add or remove nodes, drag a point, or edit its X/Y
coordinates using keyboard-accessible inputs. Apply explicitly replaces
the active geometry. This editor is bounded to 16 paths and 64 points per
path in a 0 0 100 100 viewBox. Unsupported curves, closed paths and
relative commands are rejected rather than silently converted.

Connected network propagation supports on-load forward grid and electron
flow. It calculates first-arrival delays over directed paths sharing
explicit endpoints, using the first path's start as the source. Duration
is milliseconds per 100 SVG units; each trace receives a length-dependent
duration. Disconnected traces, non-polyline paths and schedules longer
than 120 seconds are rejected. Network mode uses linear, normal, one-shot
playback. It does not infer connectivity at geometric crossings, simulate
electricity, or wait for multiple signals to converge. Split paths at
junctions and orient them explicitly to create branches. All scheduling
is baked into exported CSS; no graph traversal runs on the consuming site.

### Preview performance

The layered editor accepts an animated path budget from 1 to 64 paths.
Exceeding the selected budget disables export with an error rather than
discarding geometry. Both previews can suspend offscreen timed CSS
animations using IntersectionObserver and resume automatically when
visible. Scroll-linked animations are excluded from automatic suspension.
Manual pause/resume is available for layers as well as the single preview.
The offscreen observer is editor-only: standalone embeds remain CSS-only
and do not carry an offscreen runtime controller.

## Directional fades, page motion and scroll affordances

The source candidate adds eight directional fades: fade-in-up, fade-in-down,
fade-in-left, fade-in-right, fade-out-up, fade-out-down, fade-out-left and
fade-out-right. Directions describe travel (fade-in-right enters from the left).
Existing slide-up, slide-down, slide-left and slide-right retain their
opacity-plus-translation behavior. Use slide-out-up, slide-out-down,
slide-out-left and slide-out-right for exits. All directional presets work
with the CSS module and the optional typed WAAPI helper.

    <main class="syn-root" data-syn-animate="page-fade-in"
          style="--syn-animation-duration: 240ms">
      <article data-syn-animate="fade-in-up">Content</article>
    </main>

Page-fade-in and page-fade-out animate an opted-in page region, not browser
navigation itself. For an application-owned exit, call
animate(region, 'page-fade-out', { duration: 180 }) and await the returned
animation's finished promise before removing the outgoing region. Handle
cancellation and a null return (including reduced motion) by continuing
navigation. Do not delay normal links or permanently hide focusable content.
CSS and WAAPI release animation properties at completion.

For a decorative bottom box-shadow pulse, select shadow-bottom-pulse in the
editor. For search filters, sliding rails and scrollable results, prefer a
state-driven cue: it fades out at the end and does not falsely indicate more
content when everything fits.

    <div class="syn-root" id="cue" data-syn-scroll-cue="end">
      <div id="rail" tabindex="0" aria-label="Search filters" role="region"
           style="overflow-x:auto">
        <div id="filters" style="display:flex;width:max-content;gap:1rem">
          <button type="button">Available</button>
          <button type="button">Nearby</button>
          <button type="button">Price range</button>
        </div>
      </div>
    </div>

    import { observeScrollCue } from '@syntyr/css/animate';
    const cue = observeScrollCue(document.querySelector('#cue'),
      document.querySelector('#rail'), {
        axis: 'horizontal', content: document.querySelector('#filters')
      });
    // Call cue.refresh() after content changes not captured by resizing.
    // Call cue.disconnect() when unmounting.

For vertical content use the default axis. The wrapper is distinct from the
scroller, so the shadow is stationary and pointer-transparent. The cue remains
static under reduced motion. Host applications can also set
data-syn-scroll-cue="more" or "end" directly without JavaScript from Syntyr.
Customize with --syn-scroll-shadow-color.

The [animation editor](../examples/animation-editor.html) has searchable
preset groups; search for fade, slide, page, PCB, scroll shadow, slider, or
circuit trace. Additional normalized SVG circuit signals include
electron-burst, electron-dual, electron-dotted and electron-comet,
with PCB routing, ring bus, fan-out and serpentine layouts. Export standalone
HTML/CSS, SVG (for trace presets), JSX, or Syntyr markup. The static circuit
track remains visible with reduced motion and the signal is opt-in.

## Visual gallery and directional overflow shadows

Browse the [animation gallery](../examples/animation-gallery.html) to find
every canonical named preset, play an isolated one-shot preview, copy its
standalone HTML/CSS embed, or open the editor with that preset selected.
The gallery and editor share the same preset inventory. No animation
autoplays across the gallery; reduced motion keeps previews static.

For card carousels, compose the existing syn-scroll-rail recipe from the
optional recipes stylesheet with directional scroll cues from the motion
stylesheet. Keep the wrapper separate from the scrolling element:

    <div class="syn-root" id="edges">
      <div class="syn-scroll-rail" id="cards" role="region"
           aria-label="Product highlights" tabindex="0">
        <article class="syn-panel">First card</article>
        <article class="syn-panel">Second card</article>
        <article class="syn-panel">Third card</article>
      </div>
    </div>

    const cue = observeScrollCue(document.querySelector('#edges'),
      document.querySelector('#cards'), {axis: 'horizontal', edges: true});
    // On unmount: cue.disconnect();

With edges enabled, the wrapper receives data-syn-scroll-axis and
data-syn-scroll-edges. Start and end shadows independently reflect actual
remaining overflow, including RTL horizontal scrolling. The existing bottom
cue remains the default when edges is omitted. Use axis: 'vertical' for
top and bottom shadows. Native scroll snapping, keyboard scrolling and
ordinary links work without JavaScript; only the affordance is enhanced.

## Native same-document view transitions

The optional transitionPage helper uses the browser View Transition API when
available and reduced motion is not requested. It otherwise invokes the
application's update directly, once. No routing framework is required.

    import { transitionPage } from '@syntyr/css/animate';
    await transitionPage(() => {
      // Commit the new page content here using your application's renderer.
    });

The promise resolves after the host's update callback completes, not after
the animation finishes. Host update errors are propagated. A skipped native
animation does not prevent a successful update. For asynchronous framework
renderers, return a promise that resolves only after the DOM commit.
Keep navigation, focus management and announcements in the application.
This helper does not enable cross-document navigation transitions or change
global CSS.

## Animation sequences and synchronized circuit sources

The [timeline editor](../examples/animation-timeline.html) composes the
existing CSS motion presets across one to eight targets, with explicit start
times, durations, easing and optional stagger. Start with the staggered cards,
enter/hold/exit or page sections recipe. Preview and scrub the first cycle,
export standalone HTML/CSS or JSX, or save a versioned composition JSON.
Up to 16 steps and 30 seconds are supported; overlapping steps on a single
target are rejected rather than silently overriding animation properties.
Every target remains visible when CSS animation is unavailable or reduced
motion is enabled. Exit effects release properties when finished; removing
content and managing focus remain the application's responsibility.

The single-animation editor supports a custom cubic-bezier curve with a
visual graph and four bounded control-point inputs. It validates X coordinates
within 0–1 and Y coordinates within -2–2. Exported timing is native CSS.

Connected network propagation supports one or more explicit source paths.
Select the connected fan-out, connected tree or dual-source network layout,
then specify comma-separated 1-based source path numbers (for example 1,2).
The existing directed endpoint graph computes earliest arrivals at a common
junction and preserves equal signal speed per SVG distance. Only explicit
shared endpoints connect; crossings and curved paths are not inferred.
Networks remain one-shot, linear and bounded, with static tracks under
reduced motion.

### Framework adoption

In React, put the data-syn-animate attribute on the rendered element and
include the motion stylesheet; for same-document updates, call transitionPage
with an update callback that resolves after the DOM commit. For HTMX and
Datastar, include motion attributes in swapped server-rendered fragments;
for Alpine, apply the attributes to the element rendered by the existing
state transition. Use application-owned removal/focus logic for exits.
No framework adapter is required for the CSS-only presets.

### Move, repeat and generate

Drag a first-cycle clip horizontally or use its Left/Right arrow keys to
move by the selected 25, 50, 100 or 250 ms snap interval. The entire
staggered step moves together; collisions are rejected without modifying
the sequence. Later cycles are derived, not independently editable.
Repeat the complete sequence up to four times with an optional cycle gap.
Exports expand finite cycles into ordinary CSS animation lists, so no
script or timer is needed. The 30-second total duration and 256-animation
budget protect previews from excessive concurrent work. Notification stack,
dashboard reveal and attention wave recipes complement the original three.

In the single-animation editor, choose electron-flow or grid-trace-flow and
generate a directed connected tree from a seed and one to three branching
levels. The generated trunk and branches share exact integer endpoints,
use the existing network timing model, and remain editable as SVG paths.

## Loading indicators and skeletons

These Community (MIT), CSS-only patterns use the optional `syntyr.motion.css`
alongside `syntyr.core.css`. They are candidate APIs, not part of the published
alpha.4 release. Every indicator remains visible without animation under
`prefers-reduced-motion`. Use the host request lifecycle to insert and remove
loading states; CSS does not detect network activity.

| Pattern | Classes | Use |
| --- | --- | --- |
| Ring | `syn-loader syn-loader--ring` | Compact inline or button loading |
| Dashed ring | `syn-loader syn-loader--dashed` | Alternate spinner |
| Bouncing dots | `syn-loader syn-loader--dots` | Typing or background work |
| Equalizer bars | `syn-loader syn-loader--bars` | Processing |
| SVG icon | `syn-loader syn-loader--icon` | Custom inline vector icon |
| Shimmer skeleton | `syn-skeleton syn-skeleton--shimmer` | Content placeholders |
| Pulse skeleton | `syn-skeleton syn-skeleton--pulse` | Low-distraction placeholders |
| Avatar / media | `syn-skeleton--avatar` / `syn-skeleton--media` | Preserve content geometry |

Open the [loading preview in the animation gallery](../examples/animation-gallery.html#loading-gallery-title).
Copy any of these original, dependency-free indicator snippets into a
`syn-root`. Hide decorative shapes from assistive technology and expose a
single meaningful status message. Do not rely on motion to communicate state.

```html
<p role="status">
  <span class="syn-loader syn-loader--ring" aria-hidden="true"></span>
  Loading results…
</p>
<span class="syn-loader syn-loader--dashed" aria-hidden="true"></span>
<span class="syn-loader syn-loader--dots" aria-hidden="true"><span></span><span></span><span></span></span>
<span class="syn-loader syn-loader--bars" aria-hidden="true"><span></span><span></span><span></span></span>
<svg class="syn-loader syn-loader--icon" aria-hidden="true" focusable="false"
     viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round">
  <path d="M12 3a9 9 0 1 1-9 9"/>
</svg>
<!-- Refresh arrows -->
<svg class="syn-loader syn-loader--icon" aria-hidden="true" focusable="false"
     viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round">
  <path d="M20 8a8 8 0 0 0-14-2L3 9m0-5v5h5M4 16a8 8 0 0 0 14 2l3-3m0 5v-5h-5"/>
</svg>
<!-- Radial ticks -->
<svg class="syn-loader syn-loader--icon" aria-hidden="true" focusable="false"
     viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round">
  <path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/>
</svg>
```

For data cards, tables and lists, reserve the same space as the final content.
Keep the status outside the busy region so announcements are not deferred.

```html
<p role="status">Loading profiles…</p>
<section aria-busy="true" aria-label="Profiles">
  <div class="syn-stack" aria-hidden="true">
    <span class="syn-skeleton syn-skeleton--avatar syn-skeleton--pulse"></span>
    <span class="syn-skeleton syn-skeleton--shimmer"></span>
    <span class="syn-skeleton syn-skeleton--short syn-skeleton--shimmer"></span>
    <span class="syn-skeleton syn-skeleton--media syn-skeleton--pulse"></span>
  </div>
</section>
```

For buttons, preserve an accessible label and manage disabled/retry state
in the host application. Use native progress for known percentages. Adjust
`--syn-loader-size`, `--syn-loader-color`, `--syn-loader-duration`,
`--syn-skeleton-duration`, `--syn-skeleton-highlight`,
`--syn-skeleton-size` and `--syn-skeleton-ratio` on the relevant element.
For long-lived decorative animations, provide a pause or stop mechanism
and remove the animation classes when work ends.

### Extended loading catalog

The [loading catalog](../examples/animation-gallery.html#loading-catalog)
contains 23 copyable examples, including orbital, dual-ring, ripple,
hourglass and indeterminate linear progress indicators. Use the
`syn-loader--orbital`, `syn-loader--dual-ring`, `syn-loader--ripple`,
`syn-loader--hourglass` and `syn-loader--progress` classes with
`syn-loader`. The progress variant reserves full width by default, and does
not imply a percentage. The gallery also provides page, dashboard, table
and search-result skeleton kits, filtered by category and search. Change
size and speed, preview one example at a time, and copy its HTML.
The copy requires core and motion stylesheets, not the gallery's JavaScript.

For HTMX, keep request-state styling in the optional HTMX adapter.
Place a decorative `syn-loader` inside `syn-htmx-indicator` and use
`hx-indicator` to identify the request indicator; keep accessible status
announcements and `aria-busy` lifecycle owned by your application.

### Advanced loading customization and state transitions

The loading catalog also supports theme-accent or custom hex colors, bounded
easing choices, and ring/SVG stroke thickness. Use
`--syn-loader-easing`, `--syn-loader-stroke` (a numeric multiplier),
and `--syn-skeleton-easing` for CSS variants. SVG stroke thickness is an
SVG attribute; the hourglass intentionally keeps stepped motion. Custom
skeleton colors affect the shimmer highlight, not the static placeholder.
The catalog provides product, CRM-record and map-result placeholders, plus
AI thinking and generating-response status patterns. These are indicators
only; applications own the actual generation lifecycle. For streaming
responses, announce generation start/end separately from token updates;
do not announce each token through a live status region.

For skeleton-to-content transitions, remove the decorative skeleton after
the actual result arrives, clear `aria-busy`, and insert content with
`data-syn-animate="fade-in"` when desired. Keep status outside the busy
region, preserve layout geometry, and never animate or hide an error
instead of presenting it. The gallery has an explicit local transition demo
that uses the existing fade-in primitive and reduced-motion policy.

Copy visible snippets for a batch of examples, or copy the original MIT
SVG symbol sprite. The sprite contains arc, refresh and radial-tick
symbols (IDs `syn-loading-arc`, `syn-loading-refresh` and
`syn-loading-ticks`). Save it as an SVG file and use a same-origin
`<use href="loading.svg#syn-loading-arc">` inside an accessible
decorative SVG; apply the existing `syn-loader syn-loader--icon` classes
to animate it. Copying a batch does not start all animations or imply
that all snippets should be inserted in a single live region.


### Glyph animation editor

The [glyph editor](../examples/animation-editor.html#glyph-editor) uses the optional ASCII module for 54 literal-frame Braille, ASCII and Unicode presets, custom four- or eight-frame sequences, multiline frames, fifteen deterministic procedural field generators, visual Braille dot and draft-frame editing, pixel transformations, flattened field composition and independent versioned layers, timeline inspection and HTML/CSS/JSX/TSX/animated SVG/static SVG sheet/Braille GIF/JSON export. See [ASCII effects](ascii-effects.md) for accessibility and duration constraints.
