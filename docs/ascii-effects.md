# ASCII effects (optional)

Source candidate only (alpha.5); not available in published alpha.4. Load core, symbols, then ASCII effects. For an npm package built from this candidate:

```html
<link rel="stylesheet" href="dist/syntyr.core.css">
<link rel="stylesheet" href="dist/syntyr.symbols.css">
<link rel="stylesheet" href="dist/syntyr.ascii.css">
```

For a plain HTML site, copy the installed CSS files from the package’s `node_modules/@syntyr/css/dist/` directory into the served `dist/` directory (or adjust the URLs to your public asset path). npm installation does not serve files automatically. In a bundler, import the package CSS instead. Or import `@syntyr/css/ascii.css` alongside core and symbols. The selective build accepts `--modules symbols,ascii`. The all bundle includes both; core and cinematic preset remain unchanged.

[Open the interactive generator and image converter](../tools/ascii-playground.html) (optional site-only JavaScript; exports are static). The generator supports ordered Bayer and Floyd–Steinberg dithering, custom glyph ramps and a five-row original text logo alphabet. [Copy three CSS-only hero sections](../examples/ascii-heroes.html). [Open the ASCII effects lab](../examples/ascii.html) for original, copyable character art. CSS only styles literal DOM text; it does not generate random characters, calculate a chart, perform real typing, decode text, or convert media. Use existing symbols for geometry and native progress or textual equivalents for status.

```html
<div class="syn-root" data-syn-theme="grid">
  <p>System online</p>
  <pre class="syn-ascii syn-ascii--compact syn-ascii--phosphor syn-ascii--scan"
       aria-hidden="true" tabindex="-1">[#####.....] 50%</pre>
  <p>Example completion: 50%</p>
</div>
```

| Modifier | Purpose |
| --- | --- |
| `syn-ascii--compact` | Compact character-cell typography |
| `syn-ascii--phosphor` | Theme-aware text and glow; respects intensity's glow token |
| `syn-ascii--gradient` | Decorative diagonal fade |
| `syn-ascii--dither` | Decorative opacity for literal character-density textures |
| `syn-ascii--scan` | Decorative horizontal scanline mask |
| `syn-ascii--banner` | Accent-colored, bold text art |
| `syn-ascii--cursor` | Static terminal block cursor |
| `syn-ascii--typewriter` | One-shot stepped visual reveal |
| `syn-ascii--wave` | One-shot vertical movement of a field |
| `syn-ascii--rain` | One-shot entrance of a precomputed character stream |
| `syn-ascii--decode` | One-shot stepped letter-spacing reveal; not character substitution |
| `syn-ascii--loader` | One-shot rotation of a supplied symbol; not an application loading state |

Use `--syn-ascii-color`, `--syn-ascii-font-size`, `--syn-ascii-line-height`, `--syn-ascii-spacing`, `--syn-ascii-opacity`, `--syn-ascii-duration` and `--syn-ascii-steps` on the root or artwork as appropriate. Use positive durations and step counts. Effects are static unless a motion modifier is explicitly attached to an element marked `aria-hidden="true"`; motion lasts no longer than five seconds and does not repeat. Reduced motion, forced colors, increased contrast and print disable motion, masks, and glow.

Keep meaningful text visible outside decorative art. Avoid focusable children inside hidden art. Keep scrollable meaningful code outside these decorative patterns; never replace actual progress, errors or status with a character image. Quiet intensity turns off the phosphor glow via the existing token; omit decorative motion classes for quiet application surfaces. Do not stack multiple motion or masking modifiers; each owns a single CSS property.

For new designs, compose existing `syn-ascii`, geometric frames, theme tokens and semantic HTML before adding a modifier. This module adds only treatments not supplied by the existing alignment and panel utilities. Procedural animation, real text scrambling and media conversion are deferred to optional tooling.

## Lightweight glyph sequences

The [glyph gallery](../examples/ascii.html#glyph-animations) includes 18 Braille, 18 ASCII and 18 Unicode sequences (open a preview to play or close and reopen to replay): orbits, sweeps, waves, density and terminal activity. The reusable primitive displays literal DOM frames with a single stepped CSS transform. It introduces no runtime, external fonts, images, or pseudo-element text.

```html
<span class="syn-glyph-cycle" aria-hidden="true" tabindex="-1" data-syn-glyph-frames="4">
  <span class="syn-glyph-cycle__strip">
    <span class="syn-glyph-cycle__frame">|</span>
    <span class="syn-glyph-cycle__frame">/</span>
    <span class="syn-glyph-cycle__frame">-</span>
    <span class="syn-glyph-cycle__frame">&#92;</span>
  </span>
</span>
```

Supply exactly four or eight frames, each with the same number of rows (1–4) and at most 12 printable characters per row, with a visible first frame. Multiline frames use literal line breaks; set `--syn-glyph-rows` to the common row count. Set `data-syn-glyph-frames` to the matching count; unsupported counts do not animate. The optional `--syn-glyph-duration` token is clamped to 2–5 seconds (four frames) or 4–5 seconds (eight frames). The animation changes at most twice per second, runs once and returns to the first frame. The first frame is also the static fallback for reduced motion, increased contrast, forced colors and print. Use plain ASCII when glyph coverage is uncertain; Braille patterns are visual decoration, not Braille-language content.

Use only with `aria-hidden="true"` on the entire noninteractive glyph strip. Actual loading state, status text, progress and completion must be supplied by the application separately. Do not replay automatically, flash high-contrast colors, or use these sequences as the only status indicator. The optional ASCII bundle contains all styles; core remains unchanged.

The [glyph animation editor](../examples/animation-editor.html#glyph-editor) searches all 54 presets by family, edits literal single-line or multiline frame text and duration, inspects individual frames, and exports standalone HTML/CSS, Syntyr markup, JSX, typed TSX, animated SVG, static SVG sprite sheets or versioned composition JSON. Twelve status recipes pair a decorative glyph with real, visible status text; the application owns when to announce, update or remove the status. The editor requires JavaScript but exports do not. The CSS export is the existing optional ASCII stylesheet; no new consumer module is required.

### Procedural glyph fields

The editor generates waves, ripples, scanners, network traces, equalizers, starfields, plasma, matrix rain, particles, circuits, terrain, orbital fields, gradients, noise and fractals in Braille, ASCII or Unicode. Choose 4–12 columns, 2–4 rows, four or eight frames and a 32-bit integer seed. Braille generation samples an actual 2×4 dot lattice per cell. Separate multiline frames with a blank line in the editor; one-line presets remain compatible. Generated frames are decorative illustrations, not measured signals. All patterns export literal text, and no generator ships in consumer CSS.

### Visual Braille editing

Select a frame and cell, then toggle its eight dots by pointer or keyboard; erase or fill the cell with dedicated controls. Duplicate, insert blank, delete or reorder draft frames. One to eight draft frames are allowed while editing; only four or eight valid frames can export. Transform rectangular Braille fields with pixel-level mirroring, inversion, shifting or 90-degree rotation (only if the result fits whole Braille cells). Combine matching generated fields by bitwise dot union; this is a flattened composition, not independent runtime layers. Static SVG sprite sheets use local monospace text, so glyph coverage depends on the viewer. The TSX export includes a React CSSProperties type assertion for CSS custom properties.

### Full-field drawing and independent layers

The full-field Braille editor supports drag drawing and erasing, keyboard arrow navigation and Space toggles. Undo/redo retains up to 50 history entries; a drag is one entry. Save up to four independent decorative layers with their own frames, duration and nonnegative column/row offsets. Version 2 JSON retains the original layers; standalone HTML exports independent literal CSS strips, with no runtime JavaScript. Version 1 single-sequence exports remain unchanged. Loading a saved layer into a draft does not mutate the saved layer until explicitly replaced. Use normal application text for status.

### Optional glyph animation CLI

From the source checkout or extracted release, run:

```sh
node scripts/glyph.mjs --family braille --pattern orbit --seed 42 --format json
node scripts/glyph.mjs --family ascii --pattern rain --count 4 --format embed
```

Formats: json, html, embed, css, jsx, tsx, svg (one-shot animation), sheet (static SVG) and gif (binary Braille raster). Use `--format gif > animation.gif` for a matching rectangular Braille field. Browser GIF exports also rasterize ASCII and Unicode using the local monospace font (glyph coverage varies). GIF plays once and rests on the first frame but cannot respect reduced motion; prefer CSS or SVG with static alternatives for web use. SVG uses local monospace fonts and includes reduced-motion/contrast/print fallbacks. SVG/GIF are decorative assets; application status semantics belong outside them. Optional flags: columns, rows, count, seed, duration and label. Output goes to stdout; the generator is local and needs no network. The bounded local MCP generate_glyph tool requires an explicit alpha.5 candidate, optional Node, and fixed family/pattern/dimension/seed arguments. It returns JSON, HTML, SVG, sheet or TSX only (no writes or binary output). MCP candidate animation search exposes the 54 original public glyph presets without embedding frame payloads or accessing private assets.

## Optional build-time ASCII CLI

From a checkout of this source candidate, with Node.js 22 or later, run the dependency-free CLI. It reuses the playground's deterministic renderer and export logic. It is a source-checkout tool, not part of the published npm CSS package or browser runtime.

```sh
node scripts/ascii.mjs --help
node scripts/ascii.mjs pattern torus --columns 80 --rows 24 --ramp blocks --time 1 > torus.txt
node scripts/ascii.mjs logo SYNTYR --style hash --format svg > wordmark.svg
node scripts/ascii.mjs image photo.ppm --columns 80 --dither floyd --format html > photo.html
```

The image command reads local 8-bit Netpbm PGM/PPM files (P2, P3, P5, P6), up to 16 MiB and four million source pixels. For PNG, JPEG and WebP, use the browser playground or convert locally to PGM/PPM with an existing image editor. The CLI does not install a decoder or fetch URLs. It writes artwork to stdout and diagnostics to stderr; invalid input exits nonzero. HTML output starts with a UTF-8 BOM for saved documents. SVG and HTML are escaped, use a validated solid hex color, and need no JavaScript. As with the browser tool, glyph-cell aspect and intensity are approximations.

Use these commands for static sites, README banners and reproducible build steps. Keep ordinary text alternatives for meaningful artwork. The CSS package has no CLI or Node dependency.
