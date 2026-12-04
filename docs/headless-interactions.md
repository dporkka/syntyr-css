# Optional accessible menus, comboboxes, data grids and notifications

Syntyr is a CSS presentation layer with **no runtime JavaScript**. Interactive
menu and combobox ARIA patterns require keyboard, focus, filtering and
selection logic; CSS cannot implement those.

The [opt-in headless adapter](../integrations/headless/interactions.css)
provides token-driven styling for explicit menu, combobox and toast classes.
It does NOT ship in the Syntyr core CSS, all.css or presets.

- Menus: `.syn-menu-surface`, `.syn-menu-item`, `.syn-menu-separator`.
  [Radix DropdownMenu](https://www.radix-ui.com/primitives/docs/components/dropdown-menu)
  owns ARIA roles, arrow navigation, typeahead, dismissal and focus.
- Comboboxes: `.syn-combobox`, `.syn-combobox-field`,
  `.syn-combobox-popover`, `.syn-combobox-listbox`,
  `.syn-combobox-option`. [React Aria ComboBox](https://react-aria.adobe.com/ComboBox)
  owns the filtered options, selection and accessible active focus.
- Sortable data grids: existing `.syn-table` and `.syn-table-sort` classes
  style a real [React Aria Table](https://react-aria.adobe.com/Table). React Aria
  owns the grid keyboard model, focus and sort announcements; the host
  actually sorts the rows and supplies accurate data. No extra CSS module
  or Syntyr JavaScript is required.
- Toasts: `.syn-toast-region`, `.syn-toast`, `.syn-toast-title`,
  `.syn-toast-description`. [Radix Toast](https://www.radix-ui.com/primitives/docs/components/toast)
  owns notification timing, focus, hover pauses, dismissals and live regions.

No styles target generic ARIA roles or library internals. The adapter only
matches Syntyr-named classes and documented state hooks such as
`[data-highlighted]`, `[data-focused]`, `[aria-selected="true"]`, and
`[data-disabled]`. Application semantics remain authoritative.

## Run the isolated React example

[Source](https://github.com/dporkka/syntyr-css/tree/main/examples/headless-react) provides actual React, Radix and React
Aria controls, not inert HTML copies. Its npm dependencies are optional
**application dependencies**. They are not dependencies of Syntyr itself.

~~~sh
cd examples/headless-react
npm ci
npm run build
npx playwright install chromium  # optional browser-test setup
npm test                      # eight Chromium keyboard/state smoke tests
npm run dev
~~~

The example imports both CSS files directly from the repository.
In your own application, include the core stylesheet before the optional
integration stylesheet:

~~~html
<link rel="stylesheet" href="/css/syntyr.core.css">
<link rel="stylesheet" href="/css/headless/interactions.css">
~~~

Or import `@syntyr/css/core.css` followed by
`@syntyr/css/headless.css` if the installed release includes this new export.
The example is *not* hosted as an executable React app in Syntyr's
static documentation site. The existing source branch may be newer than
the published release; always check your installed version.

**Portal scoping:** Radix and React Aria often portal menu/listbox/toast
content to `document.body`. The example uses `body.syn-root` so its portal
content inherits theme tokens and CSS rules. In other apps mount portals
within a stable styled `.syn-root`. Without this, unscoped portal content
will look unstyled. Keep root scope stable across updates.

## Choosing the behavior owner

| Need | Lowest-maintenance baseline | When to add headless behavior |
| --- | --- | --- |
| Choose from a short list | Labeled native `<select>` with built-in keyboard typeahead | Searchable, async, multi-select or rich-options combobox |
| Find an item by text | GET search form; `<datalist>` only when its browser limits are acceptable | Filtered suggestions with controlled selection, async results or IME support |
| Show optional actions | Native `popover` with links and buttons | ARIA menu with roving focus, typeahead and menu-item keyboard semantics |
| Sort a normal data table | Server-sorted HTML table with GET links and truthful `aria-sort` | Keyboard-navigable grid with selection, editing, resizing or complex sorting |
| Confirm destructive action | Native modal `<dialog>` (and a navigable fallback where needed) | An application-owned dialog abstraction with audited focus behavior |

**Contract:** Syntyr never infers behavior from a `syn-*` class and never
sets ARIA state on your behalf. A behavior owner must provide accessible
names, state transitions, focus/keyboard handling, IME, disabled/selection
rules, and asynchronous status announcements as required by its widget.
The host owns data fetching, permissions, persistence, server validation
and actual sort order. A visually styled grid is not a functioning grid.

The React Aria example includes an accessible sortable table with
`sortDescriptor` and `onSortChange`. Unlike a static table, it
intentionally opts into the grid keyboard model. For noninteractive tables,
prefer [native server-sortable tables](data-tables.md), and **do not**
apply `role="grid"` merely to activate visual styling.

## React Aria enterprise resource workflow (optional)

The [runnable React integration](https://github.com/dporkka/syntyr-css/blob/main/examples/headless-react/src/App.tsx) also
illustrates a small, real in-memory resource workspace: search by name,
keyboard- and pointer-operated multi-selection, an explicit **Select matching**
action, a non-mutating selection preview, and a read-only record-details panel.
It composes React Aria Table with existing Syntyr core and **optional recipes**
stylesheets; it is **not** a Syntyr CSS runtime dependency.

This fixture loads all three sample records locally. **Matching** means exactly
the currently loaded, filtered records, not every record in a server database.
Changing the filter clears the selection and detail view so hidden rows cannot
be acted on inadvertently. React Aria can emit an `all` selection key; the
fixture converts it to explicit local IDs instead of carrying a broad token.

For a real paginated/remote inventory, decide whether bulk selection means
visible page, filtered query, or explicitly selected IDs. Keep the scope and
count visible, require confirmation for destructive changes, authorize every
ID/scope server-side, and handle stale filters and result-set changes. Do not
reuse the local selection logic as a server-wide bulk action. The preview
button deliberately makes **no** persistent change.

## Native alternatives that need no headless dependencies

For a short list of links/actions, use HTML `popover` with regular
`<a>` and `<button>` controls. This is a *popover*, not an ARIA
application menu: Tab/Shift+Tab are expected rather than Arrow-key
menu interactions. For small suggestion lists, native `input[list]` and
`datalist` may be sufficient, though their presentation and accessibility
differ by browser and are not completely themeable.

A true ARIA menu needs Arrow navigation, typeahead, Escape, disabled state
and focus restoration. A rich combobox needs correct ARIA relations,
keyboard navigation and IME composition support. Do not recreate these
with hand-written CSS-only role attributes.

## Toast boundaries and accessibility

Toasts are for temporary, noncritical notifications. A confirmation or
irreversible decision must not auto-dismiss: use inline feedback or a dialog.
Do not indiscriminately apply `role="alert"` to every toast. The
host implementation owns announcements, queue limits, timing and
dismissal. The example deliberately labels its actions as demos rather
than claiming any backend persistence.

Test focus and announcements in real browsers and with a screen reader,
plus reduced-motion, forced-colors, high zoom and narrow viewports.
Syntyr's CSS contract tests are **not** accessibility certification.

See [Radix state adapter](radix-integration.md),
[framework integrations](framework-integrations.md) and
[native browser API guidance](native-browser-apis.md).

## Optional local application controllers

The unreleased candidate also provides a dependency-free, opt-in DOM module
`integrations/headless/controls.mjs` (npm subpath `@syntyr/css/controls.mjs`).
Importing it does not attach listeners, alter markup or load JavaScript from CSS.
Mount each controller explicitly on a Syntyr-scoped element; retain the returned
object and call `destroy()` before removing or replacing its root. Call
`refresh()` on selection controllers after host-driven property updates.

See the [local application controls example](https://syntyr-css.pages.dev/examples/application-controls.html).
Load core and headless CSS. The original select remains the submitted state:
the single-select adapter supports labeled, enabled, fixed choices, including
required selects. The proxy retains the native accessible name, descriptions,
and validation state; only the original select contributes its named value to
FormData. An unmatched query remains invalid until a choice is committed or
Escape restores the previous choice. Blur closes suggestions without committing
or silently discarding the query. Required invalid controls focus the proxy;
native reset and destroy restore the original form semantics. Call refresh()
after programmatic value or custom validity changes. Optional asynchronous search is provided by the same controller:
`enhanceCombobox(select, {search, minChars: 1, debounceMs: 150})`.
The host callback receives `(query, {signal})` and returns a promise of
at most 100 unique nonempty string `{value, label}` pairs. The controller
debounces queries, aborts superseded requests, rejects late responses even
when the provider ignores cancellation, invalidates pending work on IME composition or disabled-fieldset changes, and announces loading, result count
and generic errors. Only an explicit selection creates a native option;
the selected option remains available after disposal; superseded controller-created options are removed. Existing disabled
options cannot be selected remotely. Native reset restores the initial
selection. The host must authorize requests, validate IDs at submission,
handle privacy and network policy, and provide a useful server-rendered
native select when JavaScript is disabled. No transport is built in.
Virtualized lists remain a host responsibility.
The multiple-select adapter adds a filter and add/remove buttons while keeping
the native multiple select visible and focusable. Free-form values use the separate native tag field described below. The host must validate submitted IDs.

`enhanceTabs(root)` enhances same-page links and labeled panels; without it all
panels remain visible. `enhanceTooltip(trigger, description)` requires adjacent,
noninteractive descriptive text and an existing aria-describedby relationship.
`enhancePassword(input)` and `enhanceNumber(input)` use native fields, never
store passwords and do not implement application validation.
`createToastRegion(root).notify(message, {tone, duration})` accepts text only;
notifications are persistent by default, errors never expire, and optional
durations below five seconds are treated as persistent. Focus, pointer hover and
document visibility suspend timing. Critical messages must also remain in
application content. The new stack is in-flow by default to avoid covering
controls; no release-wide accessibility certification is implied.


### Free-form tags and command navigation

`enhanceTagInput(input, {maxTags, maxTagLength})` enhances a labeled named
native text field. Enter comma-separated tags; the visible text field remains
the sole submitted control. The adapter renders removable buttons, rejects
empty interior tokens, duplicates (case-sensitive after trimming), and excess
count or length, and supports native reset and explicit destroy. It does not
normalize the submitted value, invent tag IDs, accept literal commas in tags,
or validate against server data. The host must parse and validate the same
comma-separated format, including when scripts are disabled. Call refresh()
after host property changes. Use ordinary labels and describe the separator
and limits in visible help. The adapter owns its custom validity error only;
mount on a field without an existing custom error.

The [copy-owned command launcher](../examples/command-launcher.html) uses
native modal dialog, real anchors, search status and a separate no-script
navigation list. Arrow Down or Up from the search field focuses a result;
arrows, Home and End move among visible links; Enter activates a focused
link, Escape closes and returns focus. Tab remains available. Filtering is
local text matching only; the example does not authorize or execute
application mutations.

### Optional tree selection and reusable workspaces

`enhanceTreeview(root)` mounts a single-selection tree on a labeled static
nested list. Each list item must contain a plain text span and optionally
one nested list. Load headless CSS and use `syn-treeview` on the root. Arrow
keys navigate visible items and expand/collapse branches; Home, End and
typeahead move focus. Enter/Space select; clicking a branch also toggles it.
Listen for the bubbling `syntyr:tree-select` event (detail.item is the label
element) to implement application behavior. Destroy restores plain list
semantics and visible nested content. The separate native resource outline
remains preferable for ordinary navigation. No dynamic tree mutation, lazy
loading, multi-selection or application persistence is implemented.

`enhanceCommandPalette(dialog,{trigger,shortcut:false})` explicitly mounts
the existing native dialog/link pattern; opt into the document-level shortcut
only for one palette. `enhanceResizableWorkspace(workspace)` mounts the
existing keyboard/pointer separator pattern with bounded numeric values.
Both are exported from `@syntyr/css/controls.mjs` and expose idempotent
destroy(). Load recipes CSS for the workspace and command palette.
The demos call these same controllers; importing the module is inert.

### Calendar, ordered range and rating

`enhanceCalendar(input)` adds a local month browser to a labeled named date
input. Native min/max/step constraints determine available days. The date
input remains visible, owns validity and is the only submitted date value.
Date buttons use roving focus, logical arrows, Home/End and PageUp/PageDown (Shift for years). Enter/Space selects. No custom ARIA grid or booking logic is included.
The grid uses Sunday as its first column and ISO date labels.

`enhanceDualRange(fieldset)` enhances two named labeled native sliders
with identical bounds and steps. The changed endpoint is clamped at the
other endpoint rather than crossing it. Two values are submitted, with
a live numeric summary. The no-script fallback exposes both sliders;
the server must enforce ordering and bounds for every submission.

`enhanceRating(fieldset)` uses labeled native radio choices numbered from
one, with one shared field name and a live numeric summary. Native radio
keyboard behavior, required validation, and form submission are preserved.
All three controllers support reset, refresh after host value changes, and
destroy without deleting the native controls. The host owns persistence.

### File queues, inline edits and bulk selection

`enhanceFileQueue(input,{maxFiles,maxFileBytes})` enhances a labeled named
multiple file field. The picker replaces the FileList; addFiles appends
local File objects, and removal rebuilds the native FileList. Count,
per-file size and accept matching are client-side checks, not a security
boundary. The adapter initiates no network requests. The host owns all
transport, content validation and storage. snapshot returns a generation
and files; reportProgress(generation,index,percent) rejects stale epochs.
Queue changes, reset and refresh invalidate old progress.

`enhanceInlineEdit(input)` adds local Save and Cancel to a named visible
text field. Save checks native validity and emits syntyr:inline-commit;
Escape restores the last local commitment. Ordinary form submission uses
the current native value, even if not locally committed. The host owns
persistence; refresh adopts the current value as a new baseline.

`enhanceBulkSelection(fieldset)` adds an unnamed select-all checkbox,
mixed state and count for mounted enabled checkboxes sharing one name
and unique values. It does not select remote records. Remount when the
membership changes; refresh after host value changes. All three
controllers have explicit destruction and native fallback.
