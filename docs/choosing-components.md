# Choosing a component

Start from the job, not the class name. The first table goes from what you want to do to a component. The sections after it name a better fit when that component is close but wrong.

Native HTML comes first. If an element such as `<a>`, `<select>` or `<details>` already does the job, use it and add Syntyr classes only for appearance.

This guide covers the curated components in the unreleased alpha.5 source candidate, not every class. See the [component reference](components.md) for markup, and the [checker guide](editor-integration.md) for `--contracts`, which reports a component used on the wrong element.

## Start from the job

| You want to… | Use | Main classes |
| --- | --- | --- |
| Trigger an action, such as saving or deleting | Button | `syn-button` |
| Group related content on one visible surface | Panel | `syn-panel` |
| List short items as running content | Content list | `syn-list` |
| Ask for one value per labelled row | Form fields | `syn-form`, `syn-label`, `syn-input` |
| Add help text, an attached unit or button, or side-by-side rows to a field | Form compositions | `syn-field`, `syn-field-row`, `syn-field-body` |
| Compare the same fields across many records | Tables | `syn-table-wrap`, `syn-table` |
| Show a few headline numbers | Stats | `syn-region`, `syn-stats`, `syn-stat` |
| Show where a page sits, or move between pages of results | Navigation | `syn-breadcrumbs`, `syn-pagination`, `syn-page-link` |
| Frame a signed-in application with persistent navigation | Application shell | `syn-app-shell`, `syn-app-rail`, `syn-app-nav` |
| Open a public page with one main message | Marketing hero | `syn-site-hero`, `syn-site-heading` |
| Show a trend, distribution or comparison visually | Charts | `syn-chart`, `syn-chart-title` |
| Show intensity across two dimensions, such as day and hour | Heatmap | `syn-viz-heatmap`, `syn-viz-cell` |
| Present a map where location drives the task | Geospatial workspace | `syn-geo-shell`, `syn-geo-workspace`, `syn-geo-sidebar` |
| Give one surface a deliberate, decorative edge | Advanced geometry frames | `syn-frame` |
| Add atmosphere that carries no meaning | Decorative effects | `syn-glow`, `syn-grid-effect`, `syn-gradient-wash` |
| Filter records, show stages, or list one record's fields | CRM compositions | `syn-filter-bar`, `syn-filter-field`, `syn-filter-actions` |
| Report the state of one operation next to where it happened | Operation feedback | `syn-operation-feedback` |
| Show one field's value before and after a change | Record change pair | `syn-record-fields`, `syn-change-pair`, `syn-change-before` |
| Show the state of each file in an upload queue | File lifecycle | `syn-file-queue`, `syn-file-item`, `syn-file-item-header` |
| Offer a short set of actions or links from one trigger | Native dropdowns and menus | `syn-popover`, `syn-dropdown` |
| Open navigation or a short task from the edge of a small screen | Native navigation drawer and bottom sheet | `syn-drawer`, `syn-bottom-sheet` |
| Let people browse optional cards in one row | Scrollable card rail | `syn-scroll-rail` |
| Present a few features where some deserve more space | Bento feature grid | `syn-bento-grid` |
| Turn one setting on or off | Native switch | `syn-switch-control` |
| Pick one of two to five short options that are all visible | Segmented choice | `syn-filter-choices`, `syn-chip` |
| Ask for a short code sent to the person | One-time code | `syn-otp-input` |
| Ask for a start and an end date | Date range | `syn-date-range` |

## Check for a better fit

### Button

Use it to: trigger an action, such as saving or deleting.

| If you want to… | Use instead |
| --- | --- |
| Go to another page or section | `<a>` |
| Turn a setting on or off | Native switch |
| Pick one of a few visible options | Segmented choice |

### Panel

Use it to: group related content on one visible surface.

| If you want to… | Use instead |
| --- | --- |
| Make clipped or bracketed edges a deliberate feature | Advanced geometry frames |
| Group form controls under one question | `<fieldset>` |
| Separate content with spacing alone | `syn-stack` |

### Content list

Use it to: list short items as running content.

| If you want to… | Use instead |
| --- | --- |
| Show rows with a title, details and actions | `syn-list-row` |
| Compare the same fields across many items | Tables |
| Pair each term with its value | `<dl>` |

### Form fields

Use it to: ask for one value per labelled row.

| If you want to… | Use instead |
| --- | --- |
| Add help text, icons, units or a horizontal layout | Form compositions |
| Ask for a verification code | One-time code |
| Ask for a start and an end date | Date range |

### Form compositions

Use it to: add help text, an attached unit or button, or side-by-side rows to a field.

| If you want to… | Use instead |
| --- | --- |
| Ask for one plain labelled value | Form fields |
| Filter a list of records | CRM compositions |

### Tables

Use it to: compare the same fields across many records.

| If you want to… | Use instead |
| --- | --- |
| Edit or navigate cell by cell like a spreadsheet | `syn-data-grid` |
| Show the details of one record | CRM compositions |
| Show a trend rather than exact values | Charts |

### Stats

Use it to: show a few headline numbers.

| If you want to… | Use instead |
| --- | --- |
| Show how a number changes over time | Charts |
| Compare many numbers across records | Tables |
| Show a measurement within a known range | `<meter>` |

### Navigation

Use it to: show where a page sits, or move between pages of results.

| If you want to… | Use instead |
| --- | --- |
| Move between the main areas of an application | Application shell |
| Switch between sibling views of one page | `syn-nav-tabs` |
| Show progress through a fixed sequence | `syn-steps` |

### Application shell

Use it to: frame a signed-in application with persistent navigation.

| If you want to… | Use instead |
| --- | --- |
| Lay out a public landing page | Marketing hero |
| Offer the same navigation on a small screen | Native navigation drawer and bottom sheet |

### Marketing hero

Use it to: open a public page with one main message.

| If you want to… | Use instead |
| --- | --- |
| Title a page inside an application | `syn-page-header` |
| Prompt for one action further down the page | `syn-cta-band` |

### Charts

Use it to: show a trend, distribution or comparison visually.

| If you want to… | Use instead |
| --- | --- |
| Let people read or copy exact values | Tables |
| Show one headline number | Stats |
| Show intensity across two dimensions | Heatmap |

### Heatmap

Use it to: show intensity across two dimensions, such as day and hour.

| If you want to… | Use instead |
| --- | --- |
| Show change over time for one series | Charts |
| Let people read or copy exact values | Tables |

### Geospatial workspace

Use it to: present a map where location drives the task.

| If you want to… | Use instead |
| --- | --- |
| List places without needing a map | `syn-list-group` |
| Compare regions by value alone | Tables |

### Advanced geometry frames

Use it to: give one surface a deliberate, decorative edge.

| If you want to… | Use instead |
| --- | --- |
| Group ordinary content | Panel |
| Add light or texture without changing the shape | Decorative effects |

### Decorative effects

Use it to: add atmosphere that carries no meaning.

| If you want to… | Use instead |
| --- | --- |
| Show success, warning or error | `syn-status` |
| Change the shape of a surface | Advanced geometry frames |

### CRM compositions

Use it to: filter records, show stages, or list one record's fields.

| If you want to… | Use instead |
| --- | --- |
| Compare many records field by field | Tables |
| Show what changed on a record | Record change pair |
| Choose between a few filter options | Segmented choice |

### Operation feedback

Use it to: report the state of one operation next to where it happened.

| If you want to… | Use instead |
| --- | --- |
| Show a message about the whole page | `syn-alert` |
| Show progress for several uploads | File lifecycle |
| Fill a page or region that has no content yet | `syn-empty` |

### Record change pair

Use it to: show one field's value before and after a change.

| If you want to… | Use instead |
| --- | --- |
| Show current values only | CRM compositions |
| Show a sequence of events | `syn-activity-timeline` |

### File lifecycle

Use it to: show the state of each file in an upload queue.

| If you want to… | Use instead |
| --- | --- |
| Let people choose the files | `syn-upload-field` |
| Report the state of a single operation | Operation feedback |

### Native dropdowns and menus

Use it to: offer a short set of actions or links from one trigger.

| If you want to… | Use instead |
| --- | --- |
| Submit one choice from a list with a form | `<select>` |
| Show two to five options at once | Segmented choice |
| Ask for confirmation or a longer task | `syn-dialog` |

### Native navigation drawer and bottom sheet

Use it to: open navigation or a short task from the edge of a small screen.

| If you want to… | Use instead |
| --- | --- |
| Ask for a decision before continuing | `syn-dialog` |
| Offer a short set of actions beside their trigger | Native dropdowns and menus |
| Keep navigation visible on a wide screen | Application shell |

### Scrollable card rail

Use it to: let people browse optional cards in one row.

| If you want to… | Use instead |
| --- | --- |
| Show every card without scrolling sideways | `syn-feature-grid` |
| Compare the same fields across items | Tables |

### Bento feature grid

Use it to: present a few features where some deserve more space.

| If you want to… | Use instead |
| --- | --- |
| Give every feature equal weight | `syn-feature-grid` |
| Let people browse a long set in one row | Scrollable card rail |
| Show headline numbers | Stats |

### Native switch

Use it to: turn one setting on or off.

| If you want to… | Use instead |
| --- | --- |
| Agree to terms or select items in a list | `<input type="checkbox">` |
| Pick one of several options | Segmented choice |
| Run an action once | Button |

### Segmented choice

Use it to: pick one of two to five short options that are all visible.

| If you want to… | Use instead |
| --- | --- |
| Pick from a longer list | `<select>` |
| Explain each option | `syn-choice-card` |
| Turn one setting on or off | Native switch |

### One-time code

Use it to: ask for a short code sent to the person.

| If you want to… | Use instead |
| --- | --- |
| Ask for a password | Form fields |
| Ask for a quantity | `<input type="number">` |

### Date range

Use it to: ask for a start and an end date.

| If you want to… | Use instead |
| --- | --- |
| Ask for one date | `<input type="date">` |
| Offer presets such as the last 7 days | Segmented choice |

## For agents and scripts

The same guidance is in `metadata/syntyr-contract.json`, as `choose` on each entry in `components`. The MCP `search_components` and `get_component` tools return it for the alpha.5 candidate, and the CLI prints it for a component name.
