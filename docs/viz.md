# Syntyr Viz: optional, renderer-neutral charts

`syntyr.viz.css` is an **optional CSS-only presentation module**. It styles
charts and small, server-renderable data visualizations in all seven Syntyr
themes. It does not compute chart geometry, ingest data, perform interactions,
supply a JavaScript runtime, or require a frontend framework.

```html
<link rel="stylesheet" href="/css/syntyr.core.css">
<link rel="stylesheet" href="/css/syntyr.viz.css">
```

Alternatively load `syntyr.all.css` by itself. Do **not** load the all-in-one
bundle together with component modules: it already includes Viz. Core, the
convenience `syntyr.css` bundle, and the optional recipes stylesheet do not
contain Viz.

## Chart token API

All visualization colors are CSS variables. Their defaults recompute on
`.syn-root` and nested `[data-syn-theme]` containers.

| Token | Purpose |
| --- | --- |
| `--syn-chart-1` through `--syn-chart-4` | Data series colors, derived from theme accent, secondary accent, success, warning |
| `--syn-chart-grid` | Grid and chart cell border color |
| `--syn-chart-axis` | Axis labels and marks |
| `--syn-chart-tooltip-bg` | Noninteractive tooltip/popup surface |

Override the tokens on a specific themed chart or a nested dashboard area.
Always check contrast and series distinguishability after palette changes.
Color is not an adequate standalone representation of categories or status.
Use text, patterns, line types, legends and accessible values.

```html
<section class="syn-root" data-syn-theme="studio">
  <figure class="syn-chart" style="--syn-chart-1: #2458c6;">
    <figcaption class="syn-chart-title">Weekly signups</figcaption>
    <!-- Supply SVG, a server-side renderer, or a client chart here. -->
  </figure>
</section>
```

## Four microvisualizations

### 1. SVG sparkline

`syn-viz-sparkline` styles a precomputed inline SVG. Syntyr does not calculate
points. For a time series, the HTML generator computes the polyline/area and
includes an accessible name. Use SVG `<title>` or `aria-label` and make the
numerical values inspectable in a nearby table or list.

```html
<figure class="syn-chart">
  <figcaption class="syn-chart-title">Revenue, Jan–Jun</figcaption>
  <svg class="syn-viz-sparkline" viewBox="0 0 240 60" role="img"
       aria-label="Revenue increased from 20 to 54 thousand dollars">
    <polyline class="syn-viz-sparkline-path"
              points="2,54 49,44 96,46 143,24 190,20 238,5"/>
  </svg>
  <table class="syn-table">
    <caption>Revenue by month, thousands of dollars</caption>
    <thead><tr><th scope="col">Month</th><th scope="col">Revenue</th></tr></thead>
    <tbody><tr><th scope="row">Jan</th><td>20</td></tr>
           <tr><th scope="row">Jun</th><td>54</td></tr></tbody>
  </table>
</figure>
```

### 2. Ranked bar list

Use real text for values; the bar widths are visual duplicates of the
values. `--syn-viz-value` is a number on a 0–100 scale, not a percentage
string. The CSS clamps it into that interval. **Validate and escape values
at the rendering boundary.** This is presentation only, not a semantic
`progress` or `meter` control.

```html
<ol class="syn-viz-bars" aria-label="Revenue mix">
  <li class="syn-viz-bar">
    <div class="syn-viz-bar-label">
      <span>Direct</span><data value="72">72%</data>
    </div>
    <div class="syn-viz-bar-track" aria-hidden="true">
      <span class="syn-viz-bar-fill" style="--syn-viz-value: 72"></span>
    </div>
  </li>
</ol>
```

### 3. Status tracker

This represents a series of discrete periods, not a live network monitor.
Each segment needs **real semantic text** even when a screen reader reads
its visual color differently.

```html
<ol class="syn-viz-tracker" aria-label="Past three days">
  <li data-syn-state="healthy"><span class="syn-viz-sr-only">Mon: Healthy</span></li>
  <li data-syn-state="degraded"><span class="syn-viz-sr-only">Tue: Degraded</span></li>
  <li data-syn-state="down"><span class="syn-viz-sr-only">Wed: Down</span></li>
</ol>
<p>Healthy, degraded and down states appear in chronological order.</p>
```

Supported state values are `healthy`, `degraded`, `down`, and `unknown`.
Do not depend on color alone to convey a critical state.

### 4. Activity heatmap

The heatmap is a compact grid. Set `--syn-viz-columns` to the number of
columns; each cell uses one of five levels, `0` through `4`.
The default is twelve columns. For small screens, the grid scrolls rather
than reducing each cell below its minimum width.

```html
<div class="syn-viz-heatmap" style="--syn-viz-columns: 3;"
     role="group" aria-label="Three days of activity">
  <span class="syn-viz-cell" data-syn-level="0">
    <span class="syn-viz-sr-only">Mon: no activity</span>
  </span>
  <span class="syn-viz-cell" data-syn-level="2">
    <span class="syn-viz-sr-only">Tue: medium activity</span>
  </span>
  <span class="syn-viz-cell" data-syn-level="4">
    <span class="syn-viz-sr-only">Wed: very high activity</span>
  </span>
</div>
```

## Generic chart styling and integrations

`syn-chart`, `syn-chart-title`, `syn-chart-grid`, `syn-chart-axis`,
`syn-chart-legend`, `syn-chart-legend-item`, `syn-chart-key` and
`syn-chart-tooltip` are **styling hooks only**. They never calculate axes,
create a legend, open a tooltip, or attach event handlers.

- **SVG/server-side:** generate SVG paths and visible, textual value tables
  with Go, Rust, HTMX, Python or any HTML renderer. All functionality remains
  available with no JavaScript.
- **Recharts:** set `className="syn-chart"` on your container and pass
  `var(--syn-chart-1)` etc. into the renderer's stroke/fill props. Use
  native Recharts tooltips/accessibility rather than expecting CSS to
  provide interactions.
- **ECharts:** ECharts needs resolved color strings in its JavaScript
  options, not literal CSS `var()` strings (Canvas cannot interpret them).
  Resolve scoped computed custom properties **inside an optional application
  adapter** and update them if the theme changes. Syntyr does not ship that
  adapter or make it a dependency.

## Accessibility and performance

Keep a visible title, visible value labels where possible, and a navigable
HTML table, list, or accessible summary for the underlying values. Verify
screen reader announcements, high-contrast/forced-colors mode, keyboard
navigation, and 200–400% zoom. Decorative SVG should be `aria-hidden` only
when equivalent numerical information exists elsewhere; meaningful SVG must
have a readable accessible name. Labels and patterns must distinguish status
independently of hue. The CSS includes forced-colors distinctions; test them
on the target browser rather than assuming automatic compliance.

All CSS is scoped under `.syn-root` and deliberately has no network assets,
fonts, animations, script tags or client-side data transforms. Syntyr Viz does
not impose arbitrary CSS size budgets. Use the library's existing deterministic
build and performance tests and measure real browser behavior.

Try the [seven-theme static Viz gallery](../examples/viz.html).

## Optional chart and Mermaid adapter (unreleased)

For applications that want a renderer rather than CSS hooks alone, the
candidate adds the separately imported `@syntyr/css/charts` ESM module.
It does not change core or Viz CSS and has no mandatory dependencies.

```js
import { renderChart, diagramExamples, renderMermaid } from '@syntyr/css/charts';

const svg = renderChart({
  type: 'bar',
  title: 'Monthly revenue',
  data: [{ label: 'Jan', value: 12 }, { label: 'Feb', value: 30 }]
});
// Server-render into a themed figure, or save as an SVG file.
```

Supported numeric charts: vertical and horizontal bars, line, area,
scatter (optional numeric x coordinates for every point), and donut.
The bounded input is 1–100 points; values must be finite numbers, and
donuts require nonnegative values with a positive total. The SVG contains
a title and complete textual data description. For dense charts, provide
a visible table or legend with full labels. The renderer has no tooltip,
zoom, or multi-series interaction; use an optional application engine
such as ECharts for those needs.

Mermaid is installed and pinned by the consuming application, not Syntyr.
Supply an isolated Mermaid engine instance and six-digit hexadecimal colors
resolved from your Syntyr theme. The adapter serializes calls to that
instance, disables click bindings, rejects source configuration blocks, and
returns SVG without mounting it.

```js
import mermaid from 'mermaid';
const svg = await renderMermaid(mermaid, 'release-plan', diagramExamples.gantt,
  { surface: '#ffffff', text: '#171717', accent: '#3261b8', border: '#767676' });
```

Ten examples are included: flowchart, sequence, state, class, ER, Gantt,
journey, mindmap, pie and timeline. This API is for trusted, application-owned
diagram source only. Strict Mermaid configuration is not a complete security
boundary for arbitrary untrusted input. Do not inject returned SVG from
untrusted source into the parent document. An untrusted editor needs an
isolated origin, restrictive CSP, resource limits and audited sanitization.
Use the same adapter exclusively for the supplied Mermaid instance; other
direct calls can change its global configuration.

The adapter is opt-in and is not part of the currently published immutable
alpha.4 release.

### Free browser workbench (unreleased)

The [chart and diagram workbench](../tools/viz-workbench.html) imports bounded CSV or JSON locally, previews the six SVG types in a system/light/dark palette, and copies or downloads portable SVG or HTML with a data table. Mermaid source templates are editable and copyable; arbitrary Mermaid source is not executed in this public tool. No paid entitlement, backend or remote chart data is required.

### Isolated Mermaid preview adapter (experimental source candidate)

An opt-in `@syntyr/css/mermaid-preview` module renders a **restricted plain
flowchart subset** (direction and bounded ASCII node labels with arrows).
Supply a verified local classic Mermaid bundle to
`mountMermaidPreview(container, bundle, source, {dark: false})`.
It creates an opaque-origin iframe with only `allow-scripts`, a hash-pinned
script CSP and denied network, forms, nested frames and external images.
It sends source via a frame-bound message and receives only status, never
diagram HTML or SVG. Unrecognized syntax, directives, links and large input
are rejected. The browser acceptance uses Mermaid 12.4.1.

This is an application-owned integration, not yet wired into the public
workbench. A host CSP that forbids inline scripts can block inherited
srcdoc execution; the adapter fails closed rather than changing that policy.
Do not use this adapter for unrestricted diagram types or claim complete
isolation against renderer resource-exhaustion attacks. The host must
verify the bundle's origin and integrity and independently assess its CSP.

### Optional ECharts adapter (experimental source candidate)

The separately imported `@syntyr/css/echarts` adapter produces bounded,
theme-aware options for grouped bars, funnels, flat treemaps and acyclic
Sankey flows. It does not import ECharts or accept arbitrary option objects,
formatters, URLs or executable callbacks.

```js
import { buildEChartsOption } from '@syntyr/css/echarts';
import * as echarts from 'echarts'; // independently pinned by the host
const chart = echarts.init(container, null, { renderer: 'svg' });
chart.setOption(buildEChartsOption({
  type: 'grouped-bar', title: 'Revenue', categories: ['Jan', 'Feb'],
  series: [{ name: 'Prior', values: [2, 3] }, { name: 'Current', values: [4, 5] }]
}, 'light'));
```

The application owns engine versioning, lifecycle/disposal, responsive resize,
accessible visible data tables, keyboard alternatives and user permissions.
The browser qualification uses ECharts 6.1.0, with local assets only.
The adapter is free and does not change the MIT CSS core.
