# Optional Syntyr Figma development integration (source candidate)

This folder is not part of the CSS package or public static deployment. All
sources are MIT. Do not publish or register a marketplace plugin automatically.

## Local Code Connect

`primitives.figma.tsx` maps the inspected live button set `4:19` and input set
`5:21` to the optional copy-owned React wrappers. It uses the real `Style`,
`State`, `Label`, and `Placeholder` properties; browser focus stays native.
The input example is a minimal named control; real forms need associated
visible labels and error descriptions. No mapping claims other Figma objects.
Use Figma's official Code Connect CLI in a separate development environment;
include `integrations/figma/**/*.figma.tsx` in its config. Run a local parse and
preview before any owner-approved publish. The current mapping is a code-side
candidate; it has not been uploaded, CLI-parsed or linked in Dev Mode.

## Offline add-only variable synchronization

Use Figma's development plugin creation workflow to obtain your own plugin ID;
then export the pinned public source bundle:

```sh
python3 scripts/export_figma_sync.py --plugin-id YOUR_FIGMA_ASSIGNED_ID --output /path/to/new-syntyr-figma.zip
```

Extract the archive and import the development manifest locally. It includes
all named source palettes and three independent single-mode density collections,
using source-derived DTCG literals and same-collection aliases. The preview is
per collection, and requires a separate user confirmation to create missing
variables. Existing value/type/alias/WEB syntax drift blocks the entire write;
there is no overwrite or deletion of existing variables. Any new variables
created during a failed attempt are rolled back on a best-effort basis.
The manifest denies network access. Source-derived dimensions assume a 16px
root and do not approximate fluid typography or browser computed CSS.

## Tokens Studio and Penpot exchange

The portable DTCG snapshot remains the interchange authority. For one explicit
palette/density, export via `scripts/export_design_tokens.py`; import the JSON
as a token set using the target tool's DTCG format option. Export the same set
and compare it with `scripts/reconcile_design_tokens.py` before applying changes.
Do not import the Figma-specific flat export as a native Penpot file. Actual
Tokens Studio/Penpot imports and component library bindings need installed
client qualification; the DTCG snapshot alone is not a native library or plugin.
