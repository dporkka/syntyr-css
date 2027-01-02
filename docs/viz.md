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

The native renderer supports twenty-one chart types. Existing numeric chart
specifications remain unchanged. The additional typed specifications are
available in the `RenderChartSpec` union; `ChartSpec` remains the numeric
point interface.

| Type | Input | Use |
| --- | --- | --- |
| `bar`, `horizontal-bar`, `line`, `area` | `data: [{label, value}]` | Comparisons and category-spaced trends |
| `scatter` | `data: [{label, value, x?}]` | Correlations; if supplied, numeric `x` is required on every point |
| `donut`, `pie` | `data: [{label, value}]` | Parts of a positive total |
| `waterfall` | `data: [{label, value}]` | Signed changes from an initial zero balance |
| `gantt` | `data: [{label, start, end, progress?, id?, dependsOn?}]` | Task intervals, milestones and dependency links |
| `histogram` | `samples: number[]`, optional `bins` | Distribution of numeric observations |
| `grouped-bar`, `stacked-bar`, `multi-line`, `multi-area` | `series: string[]`, `data: [{label, values}]` | Comparisons across 2–4 series |
| `box-plot` | `data: [{label, min, q1, median, q3, max}]` | Precomputed five-number summaries |
| `treemap`, `funnel` | `data: [{label, value}]` | Proportions and stage conversion |
| `bubble` | `data: [{label, x, y, size}]` | Numeric correlation with area encoding |
| `radar` | `series: string[]`, `data: [{label, values}]`, `max` | Comparison on a common scale |
| `candlestick` | `data: [{label, open, high, low, close}]` | OHLC observations |
| `sankey` | `nodes: [{id, label}]`, `links: [{source, target, value}]` | Acyclic flow relationships |

Numeric ticks use compact notation when needed (approximate ticks are marked
with ≈); exact values are retained in SVG descriptions or tick titles. Very
small marks may be below the display resolution.

### Native Gantt chart

```js
const svg = renderChart({
  type: 'gantt',
  title: 'Release plan',
  data: [
    { id: 'design', label: 'Design', start: '2027-01-04', end: '2027-01-08', progress: 100 },
    { id: 'build', label: 'Build', start: '2027-01-08', end: '2027-01-16', progress: 45, dependsOn: ['design'] },
    { label: 'Launch', start: '2027-01-18', end: '2027-01-18', dependsOn: ['build'] }
  ]
});
```

Dates are strict UTC calendar dates (`YYYY-MM-DD`). Intervals are start
inclusive and end exclusive; equal start and end represents a milestone
(diamond). Progress is optional, in the range 0–100, and is only allowed
on non-milestone tasks. The chart uses the earliest start and latest end
as its date domain. Optional dependency links identify predecessor task IDs
(1–64 ASCII letters, digits, hyphens or underscores). IDs must be unique,
and each task may reference up to ten distinct predecessors. Unknown IDs
and cycles are rejected. Links visualize declared predecessors, not schedule
validity; dates are never modified or calculated. There is no dependency
scheduling, drag-to-reschedule, critical-path calculation, or project state
management. A host application owns all changes and can re-render its data.

### Distributions and multi-series charts

```js
const distribution = renderChart({
  type: 'histogram', title: 'Response time (ms)',
  samples: [5, 12, 12, 20, 32, 42], bins: 4
});

const comparison = renderChart({
  type: 'stacked-bar', title: 'Revenue by channel',
  series: ['Direct', 'Partner'],
  data: [{ label: 'Jan', values: [12, 8] }, { label: 'Feb', values: [20, 10] }]
});
```

Histograms use equally spaced bins between the sample minimum and maximum;
the final bin includes the maximum, while all preceding bins exclude their
upper edge. Constant samples collapse to one bin. The default is 10 bins
(1–100 allowed), with 1–10,000 samples. Series charts accept 2–4 distinct
series and 1–20 categories, each with one value per series in declared order.
Stacked bars place negative and positive values on separate sides of zero.
Multi-line and multi-area share the same series contract; areas overlay
from zero rather than stacking. Series strokes use different dash patterns.
Waterfall values are deltas; the accessible description includes running
totals (do not supply subtotal rows as deltas).

### Statistical, proportional and financial charts

- Box plots accept 1–40 already-computed, ordered summaries
  (`min ≤ q1 ≤ median ≤ q3 ≤ max`). Whiskers show supplied min and max,
  not Tukey fences; the renderer does not estimate quantiles or outliers.
- Treemaps accept 1–40 nonnegative values with a positive total. A
  deterministic balanced partition preserves relative area; it is a flat
  chart, not a hierarchical or optimized squarified layout. Zero values are
  described but have no area.
- Funnels accept 1–20 nonnegative, nonincreasing stage counts with a
  positive first stage; widths and displayed percentages are relative to
  that first stage.
- Bubble charts accept 1–100 numeric coordinate/size records. Sizes must
  be nonnegative, with a positive maximum. Bubble **area** is proportional
  to size; overlapping points are drawn largest first.
- Radar charts accept 2–4 series and 3–12 categories, with values from zero
  to the explicitly supplied positive common `max`. Normalize differently
  scaled metrics in the application before rendering a comparison.
- Candlesticks accept 1–40 OHLC points; low must not exceed open or close,
  and high must not fall below either. Falling marks have dashed outlines;
  equal open and close renders a horizontal mark.

### Sankey flows

```js
const flow = renderChart({
  type: 'sankey',
  title: 'Lead routing',
  nodes: [{ id: 'web', label: 'Website' }, { id: 'qualified', label: 'Qualified' },
          { id: 'nurture', label: 'Nurture' }],
  links: [{ source: 'web', target: 'qualified', value: 40 },
          { source: 'web', target: 'nurture', value: 20 }]
});
```

Use 2–24 unique nodes, 1–60 distinct directed links with positive weights,
and no isolated nodes or cycles. IDs follow the same syntax as Gantt IDs.
The layout assigns topological stages (at most eight) and draws link
widths on a common proportional scale. A node's height represents the
larger of incoming or outgoing flow, so input/output need not balance.
The automatic layout is deterministic rather than optimized for crossing
minimization. Supply full link values in a visible list for color-independent
interpretation.

Unless otherwise specified, data arrays are bounded to 1–100 points or
tasks. Values must be finite numbers with absolute magnitude at most 1e12;
pie and donut require nonnegative values and positive totals. SVG labels are escaped and
the SVG includes a title and complete textual data description. Use the
existing chart tokens and provide a visible table or list with exact full
labels and series values, especially for dense charts, mobile and forced
colors. The renderer is static; tooltips, zoom and editing are application
concerns. See the [native chart gallery](../examples/viz.html#native-charts).
Maintainers regenerate the static renderer examples with
`node scripts/build_native_chart_examples.mjs` (optional Node, no dependency
installation); verify drift with `--check`.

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
