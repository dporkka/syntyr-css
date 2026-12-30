# Dropdowns and selects

Syntyr supplies styling; native HTML owns ordinary behavior. Use the **native** primitive that matches the task rather than treating every popup as a menu.

## Choose the right primitive

| Need | Use | Keyboard | Runtime |
| --- | --- | --- | --- |
| Select one value in a form | `<select class="syn-select">` | Native select keys | None |
| Open a set of ordinary links/buttons | `[popover].syn-popover.syn-dropdown` | Tab and Escape | None |
| Show expandable information | `<details class="syn-details">` | Native disclosure keys | None |
| Desktop-style application menu | Optional `enhanceMenu()` adapter | ArrowDown, ArrowUp, Home, End, typeahead | Explicit opt-in module |
| Select several values in a form | `<select class="syn-select" multiple name="regions">` | Native multi-select keys | None |
| Autocomplete or hierarchical menu | Use an accessible, tested application widget | Full ARIA pattern | App-owned |

The no-JS example is [examples/dropdowns.html](https://syntyr-css.pages.dev/examples/dropdowns.html). The native Popover API provides light dismissal and Escape behavior in supporting browsers. Older browsers need an alternative if the actions are essential.

## Scriptless action panel

```html
<button type="button" class="syn-button" popovertarget="record-actions">Actions</button>
<div id="record-actions" popover class="syn-popover syn-popover--anchored syn-dropdown">
  <p class="syn-dropdown__group-label">Record</p>
  <a class="syn-dropdown__item" href="/records/123">View record</a>
  <button type="button" class="syn-dropdown__item" popovertarget="record-actions"
          popovertargetaction="hide">Close</button>
</div>
```

**Do not add `role="menu"` to this pattern.** The browser's normal Tab navigation is intentional. Use buttons for actions and links for navigation. `aria-disabled="true"` alone does not suppress navigation or handlers; use real `disabled` buttons or enforce the disabled condition in the application.

The dropdown CSS supplies compact rows, dividers, group headings, optional keyboard shortcut labels, selected and danger visual treatments, max-block-size scrolling, and a viewport-positioned fallback when anchor positioning is unsupported. Show shortcut hints only for real, implemented keybindings; use `aria-hidden="true"` for redundant decorative key glyphs.

## Customizable native select (experimental)

```html
<label class="syn-label" for="region">Region
  <select id="region" name="region" class="syn-select syn-select--enhanced">
    <option value="north">North</option><option value="south">South</option>
  </select>
</label>
```

The opt-in `base-select` appearance and `::picker(select)` styles are wrapped in `@supports (appearance: base-select)`. They do not replace the element or its value/submission semantics. Test the actual browser/OS/version you support; custom picker rendering is not uniform across engines. Do not expect arbitrary option markup to work everywhere.

## Optional application menu adapter

Only enable this if an application needs WAI-ARIA menu keyboard interactions. This module is **not loaded by the CSS**, and importing it does not auto-initialize menus.

```html
<button type="button" class="syn-button" popovertarget="editor-menu">Editor actions</button>
<div id="editor-menu" popover data-syn-menu aria-label="Editor actions"
     class="syn-popover syn-popover--anchored syn-dropdown">
  <button type="button" class="syn-dropdown__item" data-syn-menu-item>Rename</button>
  <button type="button" class="syn-dropdown__item" data-syn-menu-item>Duplicate</button>
  <button type="button" class="syn-dropdown__item" data-syn-menu-item disabled>Archive</button>
</div>
<script type="module">
  // Copy the exported menu.mjs to your public/assets directory.
  import { enhanceMenu } from '/assets/syntyr-menu.mjs';
  const dispose = enhanceMenu(document.getElementById('editor-menu'));
  // Call dispose() if the host framework unmounts this menu.
</script>
```

The browser-resolvable URL above assumes you have copied the exported
integrations/dropdown/menu.mjs to /assets/syntyr-menu.mjs in your application.
When using a bundler instead, import from the package subpath
@syntyr/css/menu.mjs. Neither path is automatically installed as a public
URL by the CSS framework. The adapter rejects popover="manual" because
manual popovers do not natively dismiss on Escape.

The adapter sets and restores each opening invoker's `aria-haspopup`, `aria-controls`, and `aria-expanded` attributes. It enables `role="menu"`, menuitem semantics, ArrowDown/ArrowUp navigation, Home/End, typeahead, and initial focus only after it starts. Without JavaScript, the same markup remains a normal set of tabbable controls. Escape uses native popover dismissal. While mounted, the adapter observes added and removed marked items and restores their previous attributes when they leave the menu. Repeated initialization returns the same disposer; dispose once when the host unmounts the menu, then initialize any replacement menu explicitly. Checkbox and radio menuitems and searchable combobox behavior are not provided by this adapter; use native form controls or the separate opt-in application control recipes.

### Nested submenus (unreleased alpha.5)

For a nested menu, place a named auto popover inside its parent menu and give its ordinary button invoker both `data-syn-menu-item` and `popovertarget`. Mount each menu explicitly using `enhanceMenu`; dispose children before their parent. The nested adapter handles logical forward/backward arrows (reversed for RTL), independent child arrow navigation, Escape to return to the parent invoker, and leaf action dismissal of the mounted hierarchy. Native pointer and keyboard button activation still work. Do not use manual popovers or unrelated external targets as submenus. Each submenu needs a unique ID and an accessible name. Multiple opening invokers in the same document or shadow root are supported, including dynamically inserted, removed and retargeted buttons. A shared invoker index, mutation observer and capture listener serve each mounted root; unrelated content mutations do not trigger root-wide invoker rescans, and the last disposal releases the shared observation. Focus is restored to the opening invoker when it is still available; otherwise the adapter uses an available invoker. Dispose every mounted adapter before removing its host, children before parents. Three-level menus are regression-tested; prefer shallow navigation and avoid hover-only menus. A separate ordinary disclosure or navigation link remains available without popover support or enhancement. The [scriptless example](https://syntyr-css.pages.dev/examples/dropdowns.html) includes nested workspace actions and a native GET filter form. Host authorization, routing, and real account or workspace switching remain application-owned.

```html
<button type="button" popovertarget="workspace-menu">Workspace actions</button>
<div id="workspace-menu" popover data-syn-menu role="group" aria-label="Workspace actions" class="syn-popover syn-dropdown">
  <button type="button" data-syn-menu-item popovertarget="manage-menu" class="syn-dropdown__item">Manage</button>
  <div id="manage-menu" popover data-syn-menu role="group" aria-label="Manage workspace" class="syn-popover syn-dropdown syn-popover--anchored">
    <a href="/settings" data-syn-menu-item class="syn-dropdown__item">Settings</a>
  </div>
  <a href="/help" data-syn-menu-item class="syn-dropdown__item">Help</a>
</div>
<details><summary>Workspace links</summary><a href="/settings">Settings</a> <a href="/help">Help</a></details>
```

```js
const disposeParent = enhanceMenu(document.getElementById('workspace-menu'));
const disposeChild = enhanceMenu(document.getElementById('manage-menu'));
// On unmount:
disposeChild();
disposeParent();
```

Browser keyboard and pointer tests are not a screen reader certification.

## Size, content and mobile overlay recipes (unreleased alpha.5)

Use `syn-dropdown--compact` for short action labels, `syn-dropdown--wide` for richer workspace or account navigation, and `syn-dropdown--comfortable` for taller targets. Use `syn-dropdown--align-start` or `syn-dropdown--align-end` for logical corner placement and corresponding native anchor alignment where supported; short anchored panels retain the centered fallback. Native anchor positioning tries block, inline and combined block/inline flips. Explicit wide and compact sizing survives anchoring; a short viewport uses a centered scrollable panel. When enlarged text leaves no room on either side of the trigger, the panel is pinned inside the viewport so every action stays reachable. They preserve ordinary native Tab navigation. Inside an item, compose `syn-dropdown__icon`, `syn-dropdown__content`, `syn-dropdown__description` and `syn-dropdown__indicator`; keep text labels visible and mark purely decorative icons with `aria-hidden="true"`.

Load core and the optional `syntyr.native-recipes.css` for `<dialog class="syn-dialog syn-drawer">` (inline-end drawer) or `<dialog class="syn-dialog syn-bottom-sheet">` (bottom sheet). These are layout recipes, not a new modal controller. Use a named native dialog with a visible close action in a `<form method="dialog">`. Native `commandfor` / `command="show-modal"` can open the dialog where supported; always offer a working ordinary link or disclosure fallback. The host can alternatively use the native showModal API. Modal focus containment and Escape remain browser-owned. Safe-area padding and scrolling bound the panel. The layouts target horizontal writing modes; test RTL, short viewports and zoom. Do not use a drawer to replace the only access to essential navigation.

## QA checklist

Test at 320px and 400% zoom, with long translated labels, RTL direction, touch, keyboard-only Tab / Shift+Tab / Escape, and screen reader announcements (NVDA/Firefox, VoiceOver/Safari, or Orca/Firefox). Check selected/disabled items, forced colors, reduced motion, multiple simultaneous menus, and near-viewport-edge anchor placement. Automated assertions are necessary but not a substitute for manual screen reader review.
