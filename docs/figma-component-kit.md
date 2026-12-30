# Syntyr Figma Design Kit — alpha.5 pilot

[Open the editable Syntyr kit](https://www.figma.com/design/Lj8uKUtgJfXMyzVb96x5Q1)

This is **an editable design pilot**, not a Figma Community publication, a
complete accessible component library, or a pixel-perfect mirror of CSS.

## Updating an existing palette

The current offline export contains 23 variables per theme. The pilot counts
below describe the earlier Figma file. The add-only plugin stops when a
same-named variable points to a different alias. Before importing into an
existing kit, work in a duplicate and check each theme’s
`semantic/border-hover`. If it still points to `color/frame-strong`, review the
change with the collection owner and retarget it to `color/muted` in the same
collection. Keep the existing variable ID. Run the import again to add
`semantic/border-control` and verify it points to `color/frame-strong`.
Review custom overrides separately before applying changes to the shared file.

## Created in Figma

- Fifteen independent **single-mode** theme collections: Studio, Grid, Noir,
  Industrial, Terminal, Corporate, Minimal, Paper, Graphite, Sage, Carbon,
  Midnight, Dim, Obsidian and Amethyst; 13 literal palette colors,
  two literal palette dimensions and seven direct semantic color aliases
  per collection (**330 variables**). Code syntax maps to `var(--syn-*)`.
  The original 91 and 104 additional palette colors were checked against the source candidate, including
  opacity and CSS syntax; all existing color variable identities were preserved.
- Three independent density collections (compact/comfortable/spacious) contain
  47 additional literal typography/spacing/control values and dimension aliases
  (16/15/16), all read back from the editable kit. Total: **377 variables**.
  Control heights are 36/44/52px with a 16px root assumption.
- Existing four Studio components: primary and outline button, panel, and
  success status, plus their original review.
- New **Syntyr / Button Variants v1** component set: Style=Primary/Outline
  × State=Default/Focus/Disabled (**six variants**). Each has a label
  property linked to the text node.
- New **Syntyr / Input States v1** component set: Default, Focus,
  Invalid and Disabled (**four variants**) with editable placeholder text.
- New standalone **Syntyr / Navigation v1** and **Syntyr / Table v1**
  components; review frames contain instances rather than copies.
- Independent **Syntyr / Palette specimen** set `18:156` with fifteen
  native `Theme` variants and fifteen linked preview instances in sheet
  [`18:157`](https://www.figma.com/design/Lj8uKUtgJfXMyzVb96x5Q1?node-id=18-157).
  Readback verified 315 palette-specific paint and radius bindings with
  zero discrepancies; a temporary instance switched through all fifteen
  theme choices successfully. All 377 original variables and existing
  component identities were preserved. This is a specimen family, not
  an application-wide variable mode or a replacement component library.
- Additive **Theme-bound Button** set [`25:664`](https://www.figma.com/design/Lj8uKUtgJfXMyzVb96x5Q1?node-id=25-664): fifteen themes × two styles × three states (90 variants), with editable Label.
- Additive **Theme-bound Input** set [`25:981`](https://www.figma.com/design/Lj8uKUtgJfXMyzVb96x5Q1?node-id=25-981): fifteen themes × four states (60 variants), with editable Placeholder.
  Both have 44px comfortable-density geometry, bound font-size and palette radius roles. All 150 variant switches and text overrides passed; 1,305 component bindings verified, zero discrepancies. Preview sheets `25:665` and `25:982` have 150 linked instances and palette-bound row backgrounds. Original 377 variables, 18 collections, prior specimen and original component identities remain intact. These are visual states, not runtime accessibility or responsive-type parity.
- Additive **Theme-density Card** set [`30:1049`](https://www.figma.com/design/Lj8uKUtgJfXMyzVb96x5Q1?node-id=30-1049), **Navigation** set [`30:1621`](https://www.figma.com/design/Lj8uKUtgJfXMyzVb96x5Q1?node-id=30-1621), and **Table** set [`30:2463`](https://www.figma.com/design/Lj8uKUtgJfXMyzVb96x5Q1?node-id=30-2463). Each has fifteen palettes × three density choices (45 variants), editable text and a linked 45-instance preview (`30:1050`, `30:1622`, `30:2464`). All 135 switches passed, 4,230 palette/density bindings verified, and auto-sized content fits the roots. Navigation control heights 36/44/52px, card padding 12/18/28px and table row padding 6.4/11.2/16px follow the existing literal foundations at the 16px root assumption. Original sets and all 377 variables preserved. These are design specimens, not runtime semantics or responsive typography certification.

Both new review frames were inspected visually. The invalid input preview instance `5:45` was repaired and rechecked at
280 × 44 px, with original component `5:17` preserved. The primary focus
ring remains an approximation. Do not publish until relevant contrast and
rendered-state checks are resolved.

## What Figma does not guarantee

The Figma Starter workspace only permits **one variable mode per collection**.
Theme switching is not implemented as fifteen modes in a single collection.
The source JSON includes 13 literal colors and 2 dimensions per theme;
the native kit now includes all 13 color roles and both palette dimensions
per theme. Dimensions use a 16px root assumption; seven source-derived
semantic color aliases per theme refer to the existing palette variables.
This is not full responsive or component parity.

Studio references from `src/tokens.css`: background #F5F7FB, surface
#FFFFFF, text #15233A, accent #2458C6, accent foreground #FFFFFF,
frame #B8C6D8 and success #17694B. Default button min-height 44px,
14px semibold text, 16px horizontal padding, 4px radius at 16px root.

The design uses Inter as a practical font substitute for CSS's system stack;
native focus outline positioning, disabled behavior, ARIA semantics, layout
reflow, responsive rules and hover states **must be verified in a browser**.
Component instances are visual examples only; they are not interactive UI.

Live inspection confirmed the palette values, variable IDs and repaired
input instance. Literal typography and density foundations are present; fluid typography,
component bindings require further verification. The eight newer palettes
were added and all 176 new variables read back without discrepancies.

## Source-derived design handoff (code-side)

The candidate now generates [a versioned Figma handoff contract](../metadata/figma/syntyr-handoff.v1.json)
from the **actual Syntyr CSS source**, alongside fifteen source palette
token files (all fifteen palettes now represented in the native Figma pilot). Its foundation entries include the original CSS expression,
a 16px-root pixel value **only for literal rem/px sizes**, and a
`requires_browser_validation` flag for expressions such as `clamp()` and
`var()`. Density-mode control heights are derived independently. Component
entries reference the CSS selectors and source files rather than inventing
Figma component state values.

```sh
python3 scripts/export_figma_handoff.py
python3 scripts/export_figma_handoff.py --check
python3 -m unittest discover -s tests -p test_figma_handoff.py -v
```

**Designer reconciliation path:** compare each mode's 13 exported palette
colors with the variables currently present in Figma; import missing roles
without duplicating existing variables. Confirm spacing, typography, native
controls, and the compact invalid-input instance against rendered CSS at
real browser zoom. Check that button and input variants use variable bindings,
reusable component instances and correct focus/disabled states.

This generated contract is **not** live Figma synchronization or a parity
certificate. Its pilot-status fields describe a historical source-only
handoff, not a new Figma inspection. The live kit reconciliation above is
separate evidence.

## Remaining designer release gates

1. Preserve the repaired invalid input width and qualify accurate focus-visible rings.
2. Qualify fluid typography, component-level semantic bindings.
3. Validate color and layout against browser screenshots at all fifteen themes,
   both default and high contrast / disabled states.
4. Add form label/error/description relationships, responsive tables and
   navigation variants; audit accessibility semantics during handoff.
5. Review editability, variant properties and component descriptions; only then
   consider Figma library/community publication or Code Connect upload.

Source of truth: `src/tokens.css`, `src/components/buttons.css`,
`src/components/forms.css`, `src/components/data.css`, and
`src/components/layout.css`. Token exchange:
`metadata/figma/syntyr-<theme>.tokens.json`.

## Portable design-token snapshots (source candidate)

For design tools and token pipelines that accept DTCG token documents, export
an explicit theme and density from the canonical CSS without installing Node
or contacting Figma:

```sh
python3 scripts/export_design_tokens.py --theme studio --density compact > studio-compact.tokens.json
python3 scripts/export_design_tokens.py --theme noir --density spacious > noir-spacious.tokens.json
```

The exporter supports all seven source-candidate palettes and three density
modes. It preserves literal rem dimensions and sRGB colors, and expresses
supported CSS references as typed token aliases (for example,
`{palette.accent}`). Each document is a standalone snapshot, not a native
Figma variable collection or a full CSS cascade model.

Responsive expressions, fluid spacing, derived color mixes, typography
stacks and other browser-dependent values are intentionally excluded. The
existing flat Figma palette exports and reconciliation handoff remain
unchanged. Import compatibility with particular versions of Figma, Penpot,
and Tokens Studio requires separate tool-specific verification. This is
source tooling for the unreleased alpha.5 candidate, not an alpha.4 API.

### Reconcile a returned snapshot

After editing or transferring a snapshot, compare the returned JSON to the
same source theme and density:

```sh
python3 scripts/reconcile_design_tokens.py studio-compact.tokens.json --theme studio --density compact
```

This read-only check reports structural token drift by path, including alias
changes. Exit status 0 means identical, 1 means valid with changes, and 2 means
invalid or unreadable. Missing/unknown token names, changed types, unresolved
or cyclic aliases, duplicate JSON keys and invalid literal values are rejected.

The validator deliberately accepts only the exported Syntyr subset of the
[2025.10 DTCG format](https://www.designtokens.org/TR/2025.10/format/):
flat named groups, explicitly typed dimensions and sRGB colors, and
whole-token aliases. It is not a general DTCG validator, importer, or
automatic CSS patcher. Structural drift may include equivalent representations
(e.g. px versus rem or omitted optional color fields). No CSS or input file is
modified; review changes manually and run browser accessibility checks before
adopting them.

Local development tooling and Code Connect candidates: see [Figma integration guide](../integrations/figma/README.md).

### Optional motion and image-bento candidate review

The editable pilot now includes [motion treatment variants](https://www.figma.com/design/Lj8uKUtgJfXMyzVb96x5Q1?node-id=14-29), an [image card](https://www.figma.com/design/Lj8uKUtgJfXMyzVb96x5Q1?node-id=14-41) and a [review frame](https://www.figma.com/design/Lj8uKUtgJfXMyzVb96x5Q1?node-id=14-55). Five static button treatments use existing Studio color and radius variables; the featured card uses the original MIT gallery architecture artwork, an opaque caption and an existing outline button instance. Existing components and input instance 5:45 remain intact.

These are editable source-candidate references, not a Figma library publication or a prototype of actual CSS animations. Gradient border is represented by an outline; browser motion, native busy state and responsive bento spanning are qualified in code. The optional motion and recipes stylesheets remain separate from core CSS.


### Native overlay and advanced control theme specimens

The [editable fifteen-theme review](https://www.figma.com/design/Lj8uKUtgJfXMyzVb96x5Q1?node-id=31-1853)
uses the existing compact/wide dropdown, drawer and bottom-sheet masters, plus
new static calendar, dual range and radio rating masters. 105 instances were
checked for 5,610 theme-specific aliases and 780 unchanged shared foundation
bindings. The Studio and Noir specimens were visually inspected; the calendar
uses Friday, December 4, 2026, and the range/rating preserve the native demo
values (20–80 and 3 of 5). Existing masters, palettes and review frames are
unchanged. These editable design specimens are not browser interaction,
screen-reader conformance or publication claims.

### Additive density and surface specimens

- Default primary buttons `35:4204` and inputs `35:4401` each provide 45 variants (15 themes × 3 densities), editable text, and 45 linked instances in previews `35:4205` and `35:4402`. The 90 switches passed, with 810 verified bindings and exact 36/44/52px heights. Existing visual state families remain unchanged; this is not full state × density parity.
- Dialog `35:4675`, drawer `35:4907`, and form `35:5184` each provide 15 theme variants and linked previews `35:4676`, `35:4908`, `35:5185`. All 45 theme switches and text overrides passed; 1,410 bindings and 75 linked nested controls verified with no overflow. These are editable visual specimens, not modal, drawer or form runtime semantics.
- All 377 variable identities, 18 collections and previous component sets are preserved.
