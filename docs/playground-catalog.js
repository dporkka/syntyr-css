window.SYNTYR_PLAYGROUND_CATALOG = [
  {
    "id": "catalog-switch-title",
    "title": "Native switch",
    "module": "syntyr.core.css + syntyr.native-recipes.css",
    "description": "A real checkbox controls state and can be submitted by a host form.",
    "html": "\u003cdiv class=\"syn-switch-control\">\n  \u003cinput id=\"catalog-notifications-switch\" type=\"checkbox\" role=\"switch\" name=\"notifications\" value=\"on\" checked>\n  \u003clabel for=\"catalog-notifications-switch\">Email notifications\u003c/label>\n\u003c/div>",
    "keywords": "switch checkbox toggle preferences settings",
    "source_files": [
      "src/native-recipes.css"
    ],
    "guidance": "Real checkbox with role switch; browser owns checked state and form submission.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-switch-title\n// Load local stylesheets in order: syntyr.core.css, syntyr.native-recipes.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-switch-control\"}>{\"\\n  \"}\u003cinput id={\"catalog-notifications-switch\"} type={\"checkbox\"} role={\"switch\"} name={\"notifications\"} defaultValue={\"on\"} defaultChecked={true} />{\"\\n  \"}\u003clabel htmlFor={\"catalog-notifications-switch\"}>{\"Email notifications\"}\u003c/label>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-otp-title",
    "title": "One-time code",
    "module": "syntyr.core.css + syntyr.native-recipes.css",
    "description": "One native text field supports paste and leading zeros. Verification belongs to the host.",
    "html": "\u003clabel class=\"syn-label\" for=\"catalog-code-field\">Example six-digit code\u003c/label>\n\u003cinput class=\"syn-input syn-otp-input\" id=\"catalog-code-field\" type=\"text\" name=\"code\" inputmode=\"numeric\" autocomplete=\"one-time-code\" maxlength=\"6\" pattern=\"[0-9]{6}\" dir=\"ltr\">",
    "keywords": "otp one time code verification input authentication",
    "source_files": [
      "src/components/forms.css",
      "src/native-recipes.css"
    ],
    "guidance": "Real handlers and field validation belong to the application.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-otp-title\n// Load local stylesheets in order: syntyr.core.css, syntyr.native-recipes.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003clabel className={\"syn-label\"} htmlFor={\"catalog-code-field\"}>{\"Example six-digit code\"}\u003c/label>{\"\\n\"}\u003cinput className={\"syn-input syn-otp-input\"} id={\"catalog-code-field\"} type={\"text\"} name={\"code\"} inputMode={\"numeric\"} autoComplete={\"one-time-code\"} maxLength={6} pattern={\"[0-9]{6}\"} dir={\"ltr\"} />\u003c/>;\n}\n"
  },
  {
    "id": "catalog-date-range-title",
    "title": "Native date range",
    "module": "syntyr.core.css + syntyr.native-recipes.css",
    "description": "Two native date fields; chronological order is validated by the host.",
    "html": "\u003cfieldset class=\"syn-fieldset\">\u003clegend>Schedule\u003c/legend>\n  \u003cdiv class=\"syn-date-range\">\n    \u003clabel class=\"syn-label\">Start date\u003cinput class=\"syn-input\" type=\"date\" name=\"start\">\u003c/label>\n    \u003clabel class=\"syn-label\">End date\u003cinput class=\"syn-input\" type=\"date\" name=\"end\">\u003c/label>\n  \u003c/div>\n\u003c/fieldset>",
    "keywords": "date range scheduling calendar input time",
    "source_files": [
      "src/components/forms.css",
      "src/native-recipes.css"
    ],
    "guidance": "Real handlers and field validation belong to the application.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-date-range-title\n// Load local stylesheets in order: syntyr.core.css, syntyr.native-recipes.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cfieldset className={\"syn-fieldset\"}>\u003clegend>{\"Schedule\"}\u003c/legend>{\"\\n  \"}\u003cdiv className={\"syn-date-range\"}>{\"\\n    \"}\u003clabel className={\"syn-label\"}>{\"Start date\"}\u003cinput className={\"syn-input\"} type={\"date\"} name={\"start\"} />\u003c/label>{\"\\n    \"}\u003clabel className={\"syn-label\"}>{\"End date\"}\u003cinput className={\"syn-input\"} type={\"date\"} name={\"end\"} />\u003c/label>{\"\\n  \"}\u003c/div>{\"\\n\"}\u003c/fieldset>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-button-motion-title",
    "title": "Optional button motion",
    "module": "syntyr.core.css + syntyr.motion.css",
    "description": "Opt-in motion for native buttons and links: lift, scale, press, underline, and optional directional icons. The busy example uses the existing ring loader; host code owns the request.",
    "html": "\u003cdiv class=\"syn-stack\">\n  \u003cdiv class=\"syn-inline\">\n    \u003cbutton type=\"button\" class=\"syn-button syn-button--primary syn-button--shimmer\">Shimmer\u003c/button>\n    \u003cbutton type=\"button\" class=\"syn-button syn-button--ripple\">Press effect\u003c/button>\n    \u003cbutton type=\"button\" class=\"syn-button syn-button--gradient-border\">Gradient border\u003c/button>\n    \u003cbutton type=\"button\" class=\"syn-button syn-button--arrow\">Continue \u003cspan aria-hidden=\"true\">\u2192\u003c/span>\u003c/button>\n    \u003cbutton type=\"button\" class=\"syn-button syn-button--primary syn-button--lift\">\u003cspan class=\"syn-action-content\">Get started\u003c/span> \u003cspan class=\"syn-action-icon\" data-syn-icon-motion=\"end\" aria-hidden=\"true\">\u2192\u003c/span>\u003c/button>\n    \u003cbutton type=\"button\" class=\"syn-button syn-button--outline syn-button--scale\">\u003cspan class=\"syn-action-icon\" data-syn-icon-motion=\"rotate\" aria-hidden=\"true\">+\u003c/span> \u003cspan class=\"syn-action-content\">Add item\u003c/span>\u003c/button>\n    \u003cbutton type=\"button\" class=\"syn-button syn-button--press\">\u003cspan class=\"syn-action-content\">Press to confirm\u003c/span>\u003c/button>\n    \u003cbutton type=\"button\" class=\"syn-button\">\u003cspan class=\"syn-action-icon\" data-syn-icon-motion=\"start\" aria-hidden=\"true\">\u2190\u003c/span> Back\u003c/button>\n    \u003ca class=\"syn-link--underline\" href=\"#catalog-button-motion-title\">Read more \u003cspan class=\"syn-action-icon\" data-syn-icon-motion=\"end\" aria-hidden=\"true\">\u2192\u003c/span>\u003c/a>\n  \u003c/div>\n  \u003cdiv class=\"syn-inline\">\n    \u003cbutton type=\"button\" class=\"syn-button syn-button--primary\" aria-busy=\"true\" disabled>\u003cspan class=\"syn-loader syn-loader--ring\" style=\"--syn-loader-size:1em\" aria-hidden=\"true\">\u003c/span>Saving\u2026\u003c/button>\n    \u003cspan role=\"status\">Request pending (example)\u003c/span>\n  \u003c/div>\n\u003c/div>",
    "keywords": "shimmer ripple gradient border sliding arrow busy spinner loading button hover lift scale press underline icon microinteraction link",
    "source_files": [
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/motion.css"
    ],
    "guidance": "Use button for actions and a for navigation. ARIA states describe real application state.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-button-motion-title\n// Load local stylesheets in order: syntyr.core.css, syntyr.motion.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nimport type { CSSProperties } from 'react';\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-stack\"}>{\"\\n  \"}\u003cdiv className={\"syn-inline\"}>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--primary syn-button--shimmer\"}>{\"Shimmer\"}\u003c/button>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--ripple\"}>{\"Press effect\"}\u003c/button>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--gradient-border\"}>{\"Gradient border\"}\u003c/button>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--arrow\"}>{\"Continue \"}\u003cspan aria-hidden={\"true\"}>{\"\\u2192\"}\u003c/span>\u003c/button>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--primary syn-button--lift\"}>\u003cspan className={\"syn-action-content\"}>{\"Get started\"}\u003c/span>{\" \"}\u003cspan className={\"syn-action-icon\"} data-syn-icon-motion={\"end\"} aria-hidden={\"true\"}>{\"\\u2192\"}\u003c/span>\u003c/button>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--outline syn-button--scale\"}>\u003cspan className={\"syn-action-icon\"} data-syn-icon-motion={\"rotate\"} aria-hidden={\"true\"}>{\"+\"}\u003c/span>{\" \"}\u003cspan className={\"syn-action-content\"}>{\"Add item\"}\u003c/span>\u003c/button>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--press\"}>\u003cspan className={\"syn-action-content\"}>{\"Press to confirm\"}\u003c/span>\u003c/button>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button\"}>\u003cspan className={\"syn-action-icon\"} data-syn-icon-motion={\"start\"} aria-hidden={\"true\"}>{\"\\u2190\"}\u003c/span>{\" Back\"}\u003c/button>{\"\\n    \"}\u003ca className={\"syn-link--underline\"} href={\"#catalog-button-motion-title\"}>{\"Read more \"}\u003cspan className={\"syn-action-icon\"} data-syn-icon-motion={\"end\"} aria-hidden={\"true\"}>{\"\\u2192\"}\u003c/span>\u003c/a>{\"\\n  \"}\u003c/div>{\"\\n  \"}\u003cdiv className={\"syn-inline\"}>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--primary\"} aria-busy={\"true\"} disabled={true}>\u003cspan className={\"syn-loader syn-loader--ring\"} style={{\"--syn-loader-size\": \"1em\"} as CSSProperties} aria-hidden={\"true\"}>\u003c/span>{\"Saving\\u2026\"}\u003c/button>{\"\\n    \"}\u003cspan role={\"status\"}>{\"Request pending (example)\"}\u003c/span>{\"\\n  \"}\u003c/div>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-image-bento-title",
    "title": "Responsive image bento cards",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "A wide image card uses an opaque caption surface for legible text. Replace the included MIT gallery image with your own media when exporting.",
    "html": "\u003cdiv class=\"syn-bento-grid\">\n  \u003carticle class=\"syn-panel syn-bento-card--wide\" style=\"display:grid;grid-template-columns:minmax(0,1fr);--syn-panel-padding:0;overflow:hidden\">\n    \u003cimg src=\"../assets/gallery-architecture.svg\" alt=\"\" width=\"480\" height=\"270\" style=\"grid-area:1/1;width:100%;height:100%;min-height:12rem;object-fit:cover\">\n    \u003cdiv class=\"syn-stack\" style=\"grid-area:1/1;align-self:end;z-index:1;padding:1rem;background:var(--syn-surface);color:var(--syn-text)\">\n      \u003ch3>Featured workspace\u003c/h3>\u003cp>Explore the layout and design.\u003c/p>\n      \u003cbutton type=\"button\" class=\"syn-button syn-button--outline\">View project\u003c/button>\n    \u003c/div>\n  \u003c/article>\n  \u003carticle class=\"syn-panel syn-stack\">\u003ch3>Built for teams\u003c/h3>\u003cp>Flexible composition across different screen widths.\u003c/p>\u003c/article>\n\u003c/div>",
    "keywords": "bento image overlay portfolio responsive card feature",
    "source_files": [
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/recipes.css"
    ],
    "guidance": "Use button for actions and a for navigation. ARIA states describe real application state.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-image-bento-title\n// Load local stylesheets in order: syntyr.core.css, syntyr.recipes.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nimport type { CSSProperties } from 'react';\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-bento-grid\"}>{\"\\n  \"}\u003carticle className={\"syn-panel syn-bento-card--wide\"} style={{\"display\": \"grid\", \"gridTemplateColumns\": \"minmax(0,1fr)\", \"--syn-panel-padding\": \"0\", \"overflow\": \"hidden\"} as CSSProperties}>{\"\\n    \"}\u003cimg src={\"../assets/gallery-architecture.svg\"} alt={\"\"} width={\"480\"} height={\"270\"} style={{\"gridArea\": \"1/1\", \"width\": \"100%\", \"height\": \"100%\", \"minHeight\": \"12rem\", \"objectFit\": \"cover\"} as CSSProperties} />{\"\\n    \"}\u003cdiv className={\"syn-stack\"} style={{\"gridArea\": \"1/1\", \"alignSelf\": \"end\", \"zIndex\": \"1\", \"padding\": \"1rem\", \"background\": \"var(--syn-surface)\", \"color\": \"var(--syn-text)\"} as CSSProperties}>{\"\\n      \"}\u003ch3>{\"Featured workspace\"}\u003c/h3>\u003cp>{\"Explore the layout and design.\"}\u003c/p>{\"\\n      \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--outline\"}>{\"View project\"}\u003c/button>{\"\\n    \"}\u003c/div>{\"\\n  \"}\u003c/article>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"}>\u003ch3>{\"Built for teams\"}\u003c/h3>\u003cp>{\"Flexible composition across different screen widths.\"}\u003c/p>\u003c/article>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-business-cards-title",
    "title": "Business cards",
    "module": "syntyr.core.css",
    "description": "Four practical business cards with native headings, status labels and application-owned actions.",
    "html": "\u003cdiv class=\"syn-grid\" style=\"--syn-grid-min:14rem\">\n  \u003carticle class=\"syn-panel syn-stack\">\u003ch3>Calendar integration\u003c/h3>\u003cp class=\"syn-status syn-status--success\">Connected\u003c/p>\u003cp class=\"syn-muted\">Last synced 5 minutes ago.\u003c/p>\u003cbutton type=\"button\" class=\"syn-button syn-button--outline\">Manage connection\u003c/button>\u003c/article>\n  \u003carticle class=\"syn-panel syn-stack\">\u003ch3>New notification\u003c/h3>\u003cp class=\"syn-status syn-status--warning\">Unread\u003c/p>\u003cp>Review the latest account activity.\u003c/p>\u003cbutton type=\"button\" class=\"syn-button syn-button--ghost\">Mark as read\u003c/button>\u003c/article>\n  \u003carticle class=\"syn-panel syn-stack\">\u003cdiv class=\"syn-inline\">\u003cspan class=\"syn-avatar\" aria-hidden=\"true\">AM\u003c/span>\u003ch3>Alex Morgan\u003c/h3>\u003c/div>\u003cp class=\"syn-muted\">Account administrator\u003c/p>\u003cbutton type=\"button\" class=\"syn-button\">View profile\u003c/button>\u003c/article>\n  \u003carticle class=\"syn-panel syn-stack\">\u003ch3>Inventory item\u003c/h3>\u003cp class=\"syn-stat-value\">24\u003c/p>\u003cp class=\"syn-status syn-status--success\">In stock\u003c/p>\u003cbutton type=\"button\" class=\"syn-button syn-button--outline\">View details\u003c/button>\u003c/article>\n\u003c/div>",
    "keywords": "integration notification profile inventory cards status avatar",
    "source_files": [
      "src/components/buttons.css",
      "src/components/data.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Use button for actions and a for navigation. ARIA states describe real application state.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-business-cards-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nimport type { CSSProperties } from 'react';\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-grid\"} style={{\"--syn-grid-min\": \"14rem\"} as CSSProperties}>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"}>\u003ch3>{\"Calendar integration\"}\u003c/h3>\u003cp className={\"syn-status syn-status--success\"}>{\"Connected\"}\u003c/p>\u003cp className={\"syn-muted\"}>{\"Last synced 5 minutes ago.\"}\u003c/p>\u003cbutton type={\"button\"} className={\"syn-button syn-button--outline\"}>{\"Manage connection\"}\u003c/button>\u003c/article>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"}>\u003ch3>{\"New notification\"}\u003c/h3>\u003cp className={\"syn-status syn-status--warning\"}>{\"Unread\"}\u003c/p>\u003cp>{\"Review the latest account activity.\"}\u003c/p>\u003cbutton type={\"button\"} className={\"syn-button syn-button--ghost\"}>{\"Mark as read\"}\u003c/button>\u003c/article>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"}>\u003cdiv className={\"syn-inline\"}>\u003cspan className={\"syn-avatar\"} aria-hidden={\"true\"}>{\"AM\"}\u003c/span>\u003ch3>{\"Alex Morgan\"}\u003c/h3>\u003c/div>\u003cp className={\"syn-muted\"}>{\"Account administrator\"}\u003c/p>\u003cbutton type={\"button\"} className={\"syn-button\"}>{\"View profile\"}\u003c/button>\u003c/article>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"}>\u003ch3>{\"Inventory item\"}\u003c/h3>\u003cp className={\"syn-stat-value\"}>{\"24\"}\u003c/p>\u003cp className={\"syn-status syn-status--success\"}>{\"In stock\"}\u003c/p>\u003cbutton type={\"button\"} className={\"syn-button syn-button--outline\"}>{\"View details\"}\u003c/button>\u003c/article>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-segmented-controls-title",
    "title": "Segmented and busy controls",
    "module": "syntyr.core.css",
    "description": "Native radio and checkbox controls maintain real selection state; the disabled busy button illustrates an application-owned pending request.",
    "html": "\u003cdiv class=\"syn-stack\">\n  \u003cform class=\"syn-stack\">\n    \u003cfieldset class=\"syn-fieldset\">\u003clegend>Display density\u003c/legend>\u003cdiv class=\"syn-filter-choices\">\n      \u003clabel class=\"syn-chip\">\u003cinput type=\"radio\" name=\"density\" value=\"comfortable\" checked>Comfortable\u003c/label>\n      \u003clabel class=\"syn-chip\">\u003cinput type=\"radio\" name=\"density\" value=\"compact\">Compact\u003c/label>\n    \u003c/div>\u003c/fieldset>\n    \u003cfieldset class=\"syn-fieldset\">\u003clegend>Preferences\u003c/legend>\u003cdiv class=\"syn-filter-choices\">\u003clabel class=\"syn-chip\">\u003cinput type=\"checkbox\" name=\"include-archived\">Include archived\u003c/label>\u003c/div>\u003c/fieldset>\n  \u003c/form>\n  \u003cdiv class=\"syn-inline\">\u003cbutton type=\"button\" class=\"syn-button syn-button--primary\" aria-busy=\"true\" disabled>Saving\u2026\u003c/button>\u003cspan role=\"status\">Request pending (example)\u003c/span>\u003c/div>\n\u003c/div>",
    "keywords": "radio segmented toggle checkbox busy loading disabled button",
    "source_files": [
      "src/components/buttons.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css"
    ],
    "guidance": "Use button for actions and a for navigation. ARIA states describe real application state.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-segmented-controls-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-stack\"}>{\"\\n  \"}\u003cform className={\"syn-stack\"}>{\"\\n    \"}\u003cfieldset className={\"syn-fieldset\"}>\u003clegend>{\"Display density\"}\u003c/legend>\u003cdiv className={\"syn-filter-choices\"}>{\"\\n      \"}\u003clabel className={\"syn-chip\"}>\u003cinput type={\"radio\"} name={\"density\"} defaultValue={\"comfortable\"} defaultChecked={true} />{\"Comfortable\"}\u003c/label>{\"\\n      \"}\u003clabel className={\"syn-chip\"}>\u003cinput type={\"radio\"} name={\"density\"} defaultValue={\"compact\"} />{\"Compact\"}\u003c/label>{\"\\n    \"}\u003c/div>\u003c/fieldset>{\"\\n    \"}\u003cfieldset className={\"syn-fieldset\"}>\u003clegend>{\"Preferences\"}\u003c/legend>\u003cdiv className={\"syn-filter-choices\"}>\u003clabel className={\"syn-chip\"}>\u003cinput type={\"checkbox\"} name={\"include-archived\"} />{\"Include archived\"}\u003c/label>\u003c/div>\u003c/fieldset>{\"\\n  \"}\u003c/form>{\"\\n  \"}\u003cdiv className={\"syn-inline\"}>\u003cbutton type={\"button\"} className={\"syn-button syn-button--primary\"} aria-busy={\"true\"} disabled={true}>{\"Saving\\u2026\"}\u003c/button>\u003cspan role={\"status\"}>{\"Request pending (example)\"}\u003c/span>\u003c/div>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-expandable-card-title",
    "title": "Expandable card",
    "module": "syntyr.core.css",
    "description": "Use native details and summary for an expandable card that works without JavaScript.",
    "html": "\u003carticle class=\"syn-panel syn-stack\">\n  \u003ch3>Account activity\u003c/h3>\n  \u003cp>Recent changes are ready to review.\u003c/p>\n  \u003cdetails>\u003csummary>View activity details\u003c/summary>\u003cul class=\"syn-list\">\u003cli>Account preferences updated\u003c/li>\u003cli>Weekly report generated\u003c/li>\u003c/ul>\u003c/details>\n\u003c/article>",
    "keywords": "card expandable native details disclosure progressive",
    "source_files": [
      "src/components/layout.css",
      "src/components/typography.css"
    ],
    "guidance": "Choose native headings and accessible labels.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-expandable-card-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003carticle className={\"syn-panel syn-stack\"}>{\"\\n  \"}\u003ch3>{\"Account activity\"}\u003c/h3>{\"\\n  \"}\u003cp>{\"Recent changes are ready to review.\"}\u003c/p>{\"\\n  \"}\u003cdetails>\u003csummary>{\"View activity details\"}\u003c/summary>\u003cul className={\"syn-list\"}>\u003cli>{\"Account preferences updated\"}\u003c/li>\u003cli>{\"Weekly report generated\"}\u003c/li>\u003c/ul>\u003c/details>{\"\\n\"}\u003c/article>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-expressive-surfaces-title",
    "title": "Expressive card surfaces",
    "module": "syntyr.core.css",
    "description": "Token-based decorative surfaces keep text on theme-relative backgrounds. Translucency is optional; the frosted treatment is not a contrast guarantee over arbitrary media.",
    "html": "\u003cdiv class=\"syn-grid\" style=\"--syn-grid-min:12rem\">\n  \u003carticle class=\"syn-panel syn-stack\" style=\"--syn-panel-bg:color-mix(in srgb,var(--syn-surface) 92%,transparent); --syn-panel-radius:1rem; backdrop-filter:blur(8px)\">\u003ch3>Frosted\u003c/h3>\u003cp>Subtle translucent surface.\u003c/p>\u003c/article>\n  \u003carticle class=\"syn-panel syn-stack\" style=\"--syn-panel-border-width:3px; --syn-panel-border-color:var(--syn-text); box-shadow:4px 4px 0 var(--syn-text)\">\u003ch3>Brutalist\u003c/h3>\u003cp>Strong graphic outline.\u003c/p>\u003c/article>\n  \u003carticle class=\"syn-panel syn-stack\" style=\"--syn-panel-bg:radial-gradient(circle at top left,var(--syn-accent-soft),transparent 75%) var(--syn-surface); --syn-panel-radius:.75rem\">\u003ch3>Spotlight\u003c/h3>\u003cp>Soft thematic emphasis.\u003c/p>\u003c/article>\n\u003c/div>",
    "keywords": "card glass frosted translucent brutalist spotlight gradient surface",
    "source_files": [
      "src/components/layout.css"
    ],
    "guidance": "Choose native headings and accessible labels.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-expressive-surfaces-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nimport type { CSSProperties } from 'react';\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-grid\"} style={{\"--syn-grid-min\": \"12rem\"} as CSSProperties}>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"} style={{\"--syn-panel-bg\": \"color-mix(in srgb,var(--syn-surface) 92%,transparent)\", \"--syn-panel-radius\": \"1rem\", \"backdropFilter\": \"blur(8px)\"} as CSSProperties}>\u003ch3>{\"Frosted\"}\u003c/h3>\u003cp>{\"Subtle translucent surface.\"}\u003c/p>\u003c/article>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"} style={{\"--syn-panel-border-width\": \"3px\", \"--syn-panel-border-color\": \"var(--syn-text)\", \"boxShadow\": \"4px 4px 0 var(--syn-text)\"} as CSSProperties}>\u003ch3>{\"Brutalist\"}\u003c/h3>\u003cp>{\"Strong graphic outline.\"}\u003c/p>\u003c/article>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"} style={{\"--syn-panel-bg\": \"radial-gradient(circle at top left,var(--syn-accent-soft),transparent 75%) var(--syn-surface)\", \"--syn-panel-radius\": \".75rem\"} as CSSProperties}>\u003ch3>{\"Spotlight\"}\u003c/h3>\u003cp>{\"Soft thematic emphasis.\"}\u003c/p>\u003c/article>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-editorial-cards-title",
    "title": "Editorial card compositions",
    "module": "syntyr.core.css",
    "description": "Combine semantic editorial panels into a flexible bento-style collection. The example quote is fictional.",
    "html": "\u003cdiv class=\"syn-grid\" style=\"--syn-grid-min:14rem\">\n  \u003carticle class=\"syn-panel syn-stack\" style=\"--syn-panel-radius:1rem; --syn-panel-bg:var(--syn-surface-hi)\">\u003ch3>Featured project\u003c/h3>\u003cp>Explore the design system behind a new workspace.\u003c/p>\u003cbutton type=\"button\" class=\"syn-button syn-button--outline\">View project\u003c/button>\u003c/article>\n  \u003carticle class=\"syn-panel syn-stack\" style=\"--syn-panel-radius:1rem\">\u003ch3>Example testimonial\u003c/h3>\u003cblockquote>\u201cThe consistent interface made onboarding simpler.\u201d\u003c/blockquote>\u003cp class=\"syn-caption\">Illustrative quote, not customer evidence.\u003c/p>\u003c/article>\n  \u003carticle class=\"syn-panel syn-stack\" style=\"--syn-panel-radius:1rem\">\u003ch3>Built for teams\u003c/h3>\u003cp>Reusable layouts and straightforward theme controls.\u003c/p>\u003c/article>\n\u003c/div>",
    "keywords": "bento portfolio testimonial feature editorial card",
    "source_files": [
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/typography.css"
    ],
    "guidance": "Use button for actions and a for navigation. ARIA states describe real application state.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-editorial-cards-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nimport type { CSSProperties } from 'react';\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-grid\"} style={{\"--syn-grid-min\": \"14rem\"} as CSSProperties}>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"} style={{\"--syn-panel-radius\": \"1rem\", \"--syn-panel-bg\": \"var(--syn-surface-hi)\"} as CSSProperties}>\u003ch3>{\"Featured project\"}\u003c/h3>\u003cp>{\"Explore the design system behind a new workspace.\"}\u003c/p>\u003cbutton type={\"button\"} className={\"syn-button syn-button--outline\"}>{\"View project\"}\u003c/button>\u003c/article>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"} style={{\"--syn-panel-radius\": \"1rem\"} as CSSProperties}>\u003ch3>{\"Example testimonial\"}\u003c/h3>\u003cblockquote>{\"\\u201cThe consistent interface made onboarding simpler.\\u201d\"}\u003c/blockquote>\u003cp className={\"syn-caption\"}>{\"Illustrative quote, not customer evidence.\"}\u003c/p>\u003c/article>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"} style={{\"--syn-panel-radius\": \"1rem\"} as CSSProperties}>\u003ch3>{\"Built for teams\"}\u003c/h3>\u003cp>{\"Reusable layouts and straightforward theme controls.\"}\u003c/p>\u003c/article>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-selectable-cards-title",
    "title": "Selectable cards",
    "module": "syntyr.core.css",
    "description": "Native choice cards support exclusive and multiple selection. Disabled options are not interactive.",
    "html": "\u003cform class=\"syn-stack\">\n  \u003cfieldset class=\"syn-fieldset\">\n    \u003clegend>Choose a plan\u003c/legend>\n    \u003cdiv class=\"syn-grid\" style=\"--syn-grid-min:12rem\">\n      \u003clabel class=\"syn-choice-card\">\u003cinput class=\"syn-input\" type=\"radio\" name=\"catalog-plan\" value=\"starter\" checked>\u003cspan>\u003cstrong>Starter\u003c/strong>\u003csmall>For small teams\u003c/small>\u003c/span>\u003c/label>\n      \u003clabel class=\"syn-choice-card\">\u003cinput class=\"syn-input\" type=\"radio\" name=\"catalog-plan\" value=\"growth\">\u003cspan>\u003cstrong>Growth\u003c/strong>\u003csmall>For larger teams\u003c/small>\u003c/span>\u003c/label>\n      \u003clabel class=\"syn-choice-card\">\u003cinput class=\"syn-input\" type=\"radio\" name=\"catalog-plan\" value=\"enterprise\" disabled>\u003cspan>\u003cstrong>Enterprise\u003c/strong>\u003csmall>Not available\u003c/small>\u003c/span>\u003c/label>\n    \u003c/div>\n  \u003c/fieldset>\n  \u003cfieldset class=\"syn-fieldset\">\n    \u003clegend>Optional features\u003c/legend>\n    \u003cdiv class=\"syn-grid\" style=\"--syn-grid-min:12rem\">\n      \u003clabel class=\"syn-choice-card\">\u003cinput class=\"syn-input\" type=\"checkbox\" name=\"catalog-features\" value=\"reports\">\u003cspan>\u003cstrong>Reports\u003c/strong>\u003csmall>Weekly summaries\u003c/small>\u003c/span>\u003c/label>\n      \u003clabel class=\"syn-choice-card\">\u003cinput class=\"syn-input\" type=\"checkbox\" name=\"catalog-features\" value=\"alerts\">\u003cspan>\u003cstrong>Alerts\u003c/strong>\u003csmall>Activity updates\u003c/small>\u003c/span>\u003c/label>\n    \u003c/div>\n  \u003c/fieldset>\n\u003c/form>",
    "keywords": "card radio checkbox selectable plan settings choices",
    "source_files": [
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css"
    ],
    "guidance": "Real handlers and field validation belong to the application.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-selectable-cards-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nimport type { CSSProperties } from 'react';\nexport default function CatalogExample() {\n  return \u003c>\u003cform className={\"syn-stack\"}>{\"\\n  \"}\u003cfieldset className={\"syn-fieldset\"}>{\"\\n    \"}\u003clegend>{\"Choose a plan\"}\u003c/legend>{\"\\n    \"}\u003cdiv className={\"syn-grid\"} style={{\"--syn-grid-min\": \"12rem\"} as CSSProperties}>{\"\\n      \"}\u003clabel className={\"syn-choice-card\"}>\u003cinput className={\"syn-input\"} type={\"radio\"} name={\"catalog-plan\"} defaultValue={\"starter\"} defaultChecked={true} />\u003cspan>\u003cstrong>{\"Starter\"}\u003c/strong>\u003csmall>{\"For small teams\"}\u003c/small>\u003c/span>\u003c/label>{\"\\n      \"}\u003clabel className={\"syn-choice-card\"}>\u003cinput className={\"syn-input\"} type={\"radio\"} name={\"catalog-plan\"} defaultValue={\"growth\"} />\u003cspan>\u003cstrong>{\"Growth\"}\u003c/strong>\u003csmall>{\"For larger teams\"}\u003c/small>\u003c/span>\u003c/label>{\"\\n      \"}\u003clabel className={\"syn-choice-card\"}>\u003cinput className={\"syn-input\"} type={\"radio\"} name={\"catalog-plan\"} defaultValue={\"enterprise\"} disabled={true} />\u003cspan>\u003cstrong>{\"Enterprise\"}\u003c/strong>\u003csmall>{\"Not available\"}\u003c/small>\u003c/span>\u003c/label>{\"\\n    \"}\u003c/div>{\"\\n  \"}\u003c/fieldset>{\"\\n  \"}\u003cfieldset className={\"syn-fieldset\"}>{\"\\n    \"}\u003clegend>{\"Optional features\"}\u003c/legend>{\"\\n    \"}\u003cdiv className={\"syn-grid\"} style={{\"--syn-grid-min\": \"12rem\"} as CSSProperties}>{\"\\n      \"}\u003clabel className={\"syn-choice-card\"}>\u003cinput className={\"syn-input\"} type={\"checkbox\"} name={\"catalog-features\"} defaultValue={\"reports\"} />\u003cspan>\u003cstrong>{\"Reports\"}\u003c/strong>\u003csmall>{\"Weekly summaries\"}\u003c/small>\u003c/span>\u003c/label>{\"\\n      \"}\u003clabel className={\"syn-choice-card\"}>\u003cinput className={\"syn-input\"} type={\"checkbox\"} name={\"catalog-features\"} defaultValue={\"alerts\"} />\u003cspan>\u003cstrong>{\"Alerts\"}\u003c/strong>\u003csmall>{\"Activity updates\"}\u003c/small>\u003c/span>\u003c/label>{\"\\n    \"}\u003c/div>{\"\\n  \"}\u003c/fieldset>{\"\\n\"}\u003c/form>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-split-actions-title",
    "title": "Split actions",
    "module": "syntyr.core.css",
    "description": "A primary action and separate native popover trigger. The browser owns disclosure; application code owns the export actions.",
    "html": "\u003cdiv class=\"syn-button-group\" role=\"group\" aria-label=\"Export actions\">\n  \u003cbutton class=\"syn-button syn-button--primary\" type=\"button\">Export CSV\u003c/button>\n  \u003cbutton class=\"syn-button syn-button--icon\" type=\"button\" popovertarget=\"catalog-split-options\" aria-label=\"More export options\">\u003cspan aria-hidden=\"true\">\u25be\u003c/span>\u003c/button>\n  \u003cdiv id=\"catalog-split-options\" popover class=\"syn-popover\">\n    \u003cdiv class=\"syn-stack\">\n      \u003cbutton class=\"syn-button\" type=\"button\">Export JSON\u003c/button>\n      \u003cbutton class=\"syn-button\" type=\"button\">Export PDF\u003c/button>\n      \u003cbutton class=\"syn-button syn-button--ghost\" type=\"button\" popovertarget=\"catalog-split-options\" popovertargetaction=\"hide\">Close options\u003c/button>\n    \u003c/div>\n  \u003c/div>\n\u003c/div>",
    "keywords": "button split actions popover dropdown export disclosure",
    "source_files": [
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/overlays.css",
      "src/components/patterns.css"
    ],
    "guidance": "Use button for actions and a for navigation. ARIA states describe real application state.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-split-actions-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-button-group\"} role={\"group\"} aria-label={\"Export actions\"}>{\"\\n  \"}\u003cbutton className={\"syn-button syn-button--primary\"} type={\"button\"}>{\"Export CSV\"}\u003c/button>{\"\\n  \"}\u003cbutton className={\"syn-button syn-button--icon\"} type={\"button\"} popoverTarget={\"catalog-split-options\"} aria-label={\"More export options\"}>\u003cspan aria-hidden={\"true\"}>{\"\\u25be\"}\u003c/span>\u003c/button>{\"\\n  \"}\u003cdiv id={\"catalog-split-options\"} popover={\"\"} className={\"syn-popover\"}>{\"\\n    \"}\u003cdiv className={\"syn-stack\"}>{\"\\n      \"}\u003cbutton className={\"syn-button\"} type={\"button\"}>{\"Export JSON\"}\u003c/button>{\"\\n      \"}\u003cbutton className={\"syn-button\"} type={\"button\"}>{\"Export PDF\"}\u003c/button>{\"\\n      \"}\u003cbutton className={\"syn-button syn-button--ghost\"} type={\"button\"} popoverTarget={\"catalog-split-options\"} popoverTargetAction={\"hide\"}>{\"Close options\"}\u003c/button>{\"\\n    \"}\u003c/div>{\"\\n  \"}\u003c/div>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-button-styles-title",
    "title": "Button styles",
    "module": "syntyr.core.css",
    "description": "Theme-aware button styles composed from existing variants and local tokens. Native disabled and icon-only controls retain their semantics.",
    "html": "\u003cdiv class=\"syn-stack\">\n  \u003cdiv class=\"syn-inline\">\n    \u003cbutton type=\"button\" class=\"syn-button syn-button--primary\" style=\"--syn-button-radius:999px\">Pill\u003c/button>\n    \u003cbutton type=\"button\" class=\"syn-button\" style=\"--syn-button-radius:.75rem; --syn-button-border-width:2px\">Bold border\u003c/button>\n    \u003cbutton type=\"button\" class=\"syn-button\" style=\"--syn-button-bg:var(--syn-accent-soft); --syn-button-hover-bg:var(--syn-surface-hover)\">Soft tint\u003c/button>\n    \u003cbutton type=\"button\" class=\"syn-button syn-button--ghost\">Ghost\u003c/button>\n    \u003cbutton type=\"button\" class=\"syn-button syn-button--danger\">Remove\u003c/button>\n  \u003c/div>\n  \u003cdiv class=\"syn-inline\">\n    \u003cbutton type=\"button\" class=\"syn-button syn-button--small\">Compact\u003c/button>\n    \u003cbutton type=\"button\" class=\"syn-button\" style=\"--syn-button-padding-inline:1.75rem; min-block-size:3.25rem\">Large\u003c/button>\n    \u003cbutton type=\"button\" class=\"syn-button syn-button--icon\" aria-label=\"Add item\">\u003cspan aria-hidden=\"true\">+\u003c/span>\u003c/button>\n    \u003cbutton type=\"button\" class=\"syn-button syn-button--primary\" disabled>Unavailable\u003c/button>\n  \u003c/div>\n  \u003cdiv class=\"syn-button-group\" role=\"group\" aria-label=\"Example actions\">\n    \u003cbutton type=\"button\" class=\"syn-button syn-button--primary\">Save\u003c/button>\n    \u003cbutton type=\"button\" class=\"syn-button syn-button--outline\">Preview\u003c/button>\n  \u003c/div>\n\u003c/div>",
    "keywords": "pill rounded soft ghost outline danger compact icon button group actions",
    "source_files": [
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css"
    ],
    "guidance": "Use button for actions and a for navigation. ARIA states describe real application state.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-button-styles-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nimport type { CSSProperties } from 'react';\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-stack\"}>{\"\\n  \"}\u003cdiv className={\"syn-inline\"}>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--primary\"} style={{\"--syn-button-radius\": \"999px\"} as CSSProperties}>{\"Pill\"}\u003c/button>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button\"} style={{\"--syn-button-radius\": \".75rem\", \"--syn-button-border-width\": \"2px\"} as CSSProperties}>{\"Bold border\"}\u003c/button>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button\"} style={{\"--syn-button-bg\": \"var(--syn-accent-soft)\", \"--syn-button-hover-bg\": \"var(--syn-surface-hover)\"} as CSSProperties}>{\"Soft tint\"}\u003c/button>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--ghost\"}>{\"Ghost\"}\u003c/button>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--danger\"}>{\"Remove\"}\u003c/button>{\"\\n  \"}\u003c/div>{\"\\n  \"}\u003cdiv className={\"syn-inline\"}>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--small\"}>{\"Compact\"}\u003c/button>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button\"} style={{\"--syn-button-padding-inline\": \"1.75rem\", \"minBlockSize\": \"3.25rem\"} as CSSProperties}>{\"Large\"}\u003c/button>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--icon\"} aria-label={\"Add item\"}>\u003cspan aria-hidden={\"true\"}>{\"+\"}\u003c/span>\u003c/button>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--primary\"} disabled={true}>{\"Unavailable\"}\u003c/button>{\"\\n  \"}\u003c/div>{\"\\n  \"}\u003cdiv className={\"syn-button-group\"} role={\"group\"} aria-label={\"Example actions\"}>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--primary\"}>{\"Save\"}\u003c/button>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--outline\"}>{\"Preview\"}\u003c/button>{\"\\n  \"}\u003c/div>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-card-styles-title",
    "title": "Card styles",
    "module": "syntyr.core.css",
    "description": "Six surface treatments use existing panel tokens; no new card class or optional stylesheet is required.",
    "html": "\u003cdiv class=\"syn-grid\" style=\"--syn-grid-min:12rem\">\n  \u003carticle class=\"syn-panel syn-stack\">\u003ch3>Flat\u003c/h3>\u003cp>Neutral content surface.\u003c/p>\u003c/article>\n  \u003carticle class=\"syn-panel syn-stack\" style=\"--syn-panel-radius:1rem\">\u003ch3>Rounded\u003c/h3>\u003cp>Soft editorial surface.\u003c/p>\u003c/article>\n  \u003carticle class=\"syn-panel syn-panel--raised syn-stack\" style=\"--syn-panel-radius:.75rem\">\u003ch3>Elevated\u003c/h3>\u003cp>Emphasized content.\u003c/p>\u003c/article>\n  \u003carticle class=\"syn-panel syn-stack\" style=\"--syn-panel-border-width:2px; --syn-panel-border-color:var(--syn-accent)\">\u003ch3>Outlined\u003c/h3>\u003cp>Strong visual boundary.\u003c/p>\u003c/article>\n  \u003carticle class=\"syn-panel syn-stack\" style=\"--syn-panel-bg:var(--syn-surface-recessed)\">\u003ch3>Recessed\u003c/h3>\u003cp>Secondary information.\u003c/p>\u003c/article>\n  \u003carticle class=\"syn-panel syn-stack\" style=\"--syn-panel-bg:var(--syn-surface-hi); --syn-panel-radius:.5rem\">\u003ch3>Tinted\u003c/h3>\u003cp>Theme-relative color.\u003c/p>\u003c/article>\n\u003c/div>",
    "keywords": "card panel flat rounded elevated raised outlined tinted recessed cut surface",
    "source_files": [
      "src/components/layout.css"
    ],
    "guidance": "Choose native headings and accessible labels.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-card-styles-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nimport type { CSSProperties } from 'react';\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-grid\"} style={{\"--syn-grid-min\": \"12rem\"} as CSSProperties}>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"}>\u003ch3>{\"Flat\"}\u003c/h3>\u003cp>{\"Neutral content surface.\"}\u003c/p>\u003c/article>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"} style={{\"--syn-panel-radius\": \"1rem\"} as CSSProperties}>\u003ch3>{\"Rounded\"}\u003c/h3>\u003cp>{\"Soft editorial surface.\"}\u003c/p>\u003c/article>{\"\\n  \"}\u003carticle className={\"syn-panel syn-panel--raised syn-stack\"} style={{\"--syn-panel-radius\": \".75rem\"} as CSSProperties}>\u003ch3>{\"Elevated\"}\u003c/h3>\u003cp>{\"Emphasized content.\"}\u003c/p>\u003c/article>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"} style={{\"--syn-panel-border-width\": \"2px\", \"--syn-panel-border-color\": \"var(--syn-accent)\"} as CSSProperties}>\u003ch3>{\"Outlined\"}\u003c/h3>\u003cp>{\"Strong visual boundary.\"}\u003c/p>\u003c/article>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"} style={{\"--syn-panel-bg\": \"var(--syn-surface-recessed)\"} as CSSProperties}>\u003ch3>{\"Recessed\"}\u003c/h3>\u003cp>{\"Secondary information.\"}\u003c/p>\u003c/article>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"} style={{\"--syn-panel-bg\": \"var(--syn-surface-hi)\", \"--syn-panel-radius\": \".5rem\"} as CSSProperties}>\u003ch3>{\"Tinted\"}\u003c/h3>\u003cp>{\"Theme-relative color.\"}\u003c/p>\u003c/article>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-application-cards-title",
    "title": "Application cards",
    "module": "syntyr.core.css",
    "description": "Reusable metric, product, and task cards with real headings, readable status text, and native actions. Example data is illustrative.",
    "html": "\u003cdiv class=\"syn-grid\" style=\"--syn-grid-min:14rem\">\n  \u003carticle class=\"syn-panel syn-stack\" style=\"--syn-panel-radius:.75rem\">\n    \u003ch3 class=\"syn-stat-label\">Active projects\u003c/h3>\n    \u003cp class=\"syn-stat-value\">24\u003c/p>\n    \u003cp class=\"syn-status syn-status--success\">4 more this month\u003c/p>\n  \u003c/article>\n  \u003carticle class=\"syn-panel syn-stack\" style=\"--syn-panel-radius:.75rem\">\n    \u003ch3>Team workspace\u003c/h3>\n    \u003cp class=\"syn-muted\">Organize projects and collaborate.\u003c/p>\n    \u003cp class=\"syn-stat-value\">$19\u003c/p>\n    \u003cp class=\"syn-caption\">Per month, example plan\u003c/p>\n    \u003cbutton type=\"button\" class=\"syn-button syn-button--primary\">Choose plan\u003c/button>\n  \u003c/article>\n  \u003carticle class=\"syn-panel syn-stack\" style=\"--syn-panel-radius:.75rem\">\n    \u003cp class=\"syn-status syn-status--warning\">Needs review\u003c/p>\n    \u003ch3>Quarterly report\u003c/h3>\n    \u003cp class=\"syn-muted\">Review the draft before sharing.\u003c/p>\n    \u003cdiv class=\"syn-inline\">\n      \u003cbutton type=\"button\" class=\"syn-button syn-button--outline\">Review\u003c/button>\n      \u003cbutton type=\"button\" class=\"syn-button syn-button--ghost\">Defer\u003c/button>\n    \u003c/div>\n  \u003c/article>\n\u003c/div>",
    "keywords": "dashboard metric KPI status product feature task action pricing card grid",
    "source_files": [
      "src/components/buttons.css",
      "src/components/data.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Use button for actions and a for navigation. ARIA states describe real application state.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-application-cards-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nimport type { CSSProperties } from 'react';\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-grid\"} style={{\"--syn-grid-min\": \"14rem\"} as CSSProperties}>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"} style={{\"--syn-panel-radius\": \".75rem\"} as CSSProperties}>{\"\\n    \"}\u003ch3 className={\"syn-stat-label\"}>{\"Active projects\"}\u003c/h3>{\"\\n    \"}\u003cp className={\"syn-stat-value\"}>{\"24\"}\u003c/p>{\"\\n    \"}\u003cp className={\"syn-status syn-status--success\"}>{\"4 more this month\"}\u003c/p>{\"\\n  \"}\u003c/article>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"} style={{\"--syn-panel-radius\": \".75rem\"} as CSSProperties}>{\"\\n    \"}\u003ch3>{\"Team workspace\"}\u003c/h3>{\"\\n    \"}\u003cp className={\"syn-muted\"}>{\"Organize projects and collaborate.\"}\u003c/p>{\"\\n    \"}\u003cp className={\"syn-stat-value\"}>{\"$19\"}\u003c/p>{\"\\n    \"}\u003cp className={\"syn-caption\"}>{\"Per month, example plan\"}\u003c/p>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--primary\"}>{\"Choose plan\"}\u003c/button>{\"\\n  \"}\u003c/article>{\"\\n  \"}\u003carticle className={\"syn-panel syn-stack\"} style={{\"--syn-panel-radius\": \".75rem\"} as CSSProperties}>{\"\\n    \"}\u003cp className={\"syn-status syn-status--warning\"}>{\"Needs review\"}\u003c/p>{\"\\n    \"}\u003ch3>{\"Quarterly report\"}\u003c/h3>{\"\\n    \"}\u003cp className={\"syn-muted\"}>{\"Review the draft before sharing.\"}\u003c/p>{\"\\n    \"}\u003cdiv className={\"syn-inline\"}>{\"\\n      \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--outline\"}>{\"Review\"}\u003c/button>{\"\\n      \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--ghost\"}>{\"Defer\"}\u003c/button>{\"\\n    \"}\u003c/div>{\"\\n  \"}\u003c/article>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-buttons-title",
    "title": "Buttons",
    "module": "syntyr.core.css",
    "description": "Use native buttons for actions; variants change appearance only.",
    "html": "\u003cdiv class=\"syn-inline\">\n  \u003cbutton type=\"button\" class=\"syn-button syn-button--primary\">Save changes\u003c/button>\n  \u003cbutton type=\"button\" class=\"syn-button syn-button--outline\">Preview\u003c/button>\n  \u003cbutton type=\"button\" class=\"syn-button syn-button--danger\">Remove draft\u003c/button>\n  \u003cbutton type=\"button\" class=\"syn-button syn-button--ghost\">Cancel\u003c/button>\n  \u003cbutton type=\"button\" class=\"syn-button\" disabled>Disabled\u003c/button>\n\u003c/div>",
    "keywords": "actions controls primary outline",
    "source_files": [
      "src/components/buttons.css",
      "src/components/layout.css"
    ],
    "guidance": "Use button for actions and a for navigation. ARIA states describe real application state.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-buttons-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-inline\"}>{\"\\n  \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--primary\"}>{\"Save changes\"}\u003c/button>{\"\\n  \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--outline\"}>{\"Preview\"}\u003c/button>{\"\\n  \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--danger\"}>{\"Remove draft\"}\u003c/button>{\"\\n  \"}\u003cbutton type={\"button\"} className={\"syn-button syn-button--ghost\"}>{\"Cancel\"}\u003c/button>{\"\\n  \"}\u003cbutton type={\"button\"} className={\"syn-button\"} disabled={true}>{\"Disabled\"}\u003c/button>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-forms-title",
    "title": "Labeled fields",
    "module": "syntyr.core.css",
    "description": "Use real labels and native validation; form submission belongs to your app.",
    "html": "\u003cdiv class=\"syn-form\">\n  \u003clabel class=\"syn-label\" for=\"catalog-email\">Email address\u003c/label>\n  \u003cinput class=\"syn-input\" id=\"catalog-email\" type=\"email\" placeholder=\"you@example.com\" required>\n  \u003cp class=\"syn-help\">Use your work email.\u003c/p>\n\u003c/div>",
    "keywords": "input text validation form accessibility",
    "source_files": [
      "src/components/forms.css"
    ],
    "guidance": "Real handlers and field validation belong to the application.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-forms-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-form\"}>{\"\\n  \"}\u003clabel className={\"syn-label\"} htmlFor={\"catalog-email\"}>{\"Email address\"}\u003c/label>{\"\\n  \"}\u003cinput className={\"syn-input\"} id={\"catalog-email\"} type={\"email\"} placeholder={\"you@example.com\"} required={true} />{\"\\n  \"}\u003cp className={\"syn-help\"}>{\"Use your work email.\"}\u003c/p>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-native-controls-title",
    "title": "Native range, file and color",
    "module": "syntyr.core.css",
    "description": "One existing input class; native keyboard, picker and file selection behavior.",
    "html": "\u003cdiv class=\"syn-form\" id=\"catalog-native-controls\">\n  \u003clabel class=\"syn-label\" for=\"catalog-range\">Threshold\u003c/label>\n  \u003cinput id=\"catalog-range\" type=\"range\" class=\"syn-input\" min=\"0\" max=\"100\" value=\"60\">\n  \u003clabel class=\"syn-label\" for=\"catalog-file\">Attach artwork\u003c/label>\n  \u003cinput id=\"catalog-file\" type=\"file\" class=\"syn-input\">\n  \u003clabel class=\"syn-label\" for=\"catalog-color\">Accent color\u003c/label>\n  \u003cinput id=\"catalog-color\" type=\"color\" class=\"syn-input\" value=\"#3355aa\">\n\u003c/div>",
    "keywords": "native range file color slider upload chooser form",
    "source_files": [
      "src/components/forms.css"
    ],
    "guidance": "Real handlers and field validation belong to the application.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-native-controls-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-form\"} id={\"catalog-native-controls\"}>{\"\\n  \"}\u003clabel className={\"syn-label\"} htmlFor={\"catalog-range\"}>{\"Threshold\"}\u003c/label>{\"\\n  \"}\u003cinput id={\"catalog-range\"} type={\"range\"} className={\"syn-input\"} min={\"0\"} max={\"100\"} defaultValue={\"60\"} />{\"\\n  \"}\u003clabel className={\"syn-label\"} htmlFor={\"catalog-file\"}>{\"Attach artwork\"}\u003c/label>{\"\\n  \"}\u003cinput id={\"catalog-file\"} type={\"file\"} className={\"syn-input\"} />{\"\\n  \"}\u003clabel className={\"syn-label\"} htmlFor={\"catalog-color\"}>{\"Accent color\"}\u003c/label>{\"\\n  \"}\u003cinput id={\"catalog-color\"} type={\"color\"} className={\"syn-input\"} defaultValue={\"#3355aa\"} />{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-interaction-card-0",
    "title": "Exclusive accordion",
    "module": "syntyr.core.css",
    "description": "Related disclosures use native details name; no script or custom roles.",
    "html": "\u003csection aria-labelledby=\"catalog-faq-heading\">\n  \u003ch3 id=\"catalog-faq-heading\">Common questions\u003c/h3>\n  \u003cdetails class=\"syn-details\" name=\"catalog-interaction-faq\" open>\n    \u003csummary>Can I use standard HTML?\u003c/summary>\n    \u003cp>Yes, Syntyr styles browser-native elements.\u003c/p>\n  \u003c/details>\n  \u003cdetails class=\"syn-details\" name=\"catalog-interaction-faq\">\n    \u003csummary>Do I need a JavaScript runtime?\u003c/summary>\n    \u003cp>No. Native disclosures handle their own open state.\u003c/p>\n  \u003c/details>\n\u003c/section>",
    "keywords": "native accordion FAQ details summary exclusive disclosure",
    "source_files": [
      "src/components/overlays.css"
    ],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-interaction-card-0\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003csection aria-labelledby={\"catalog-faq-heading\"}>{\"\\n  \"}\u003ch3 id={\"catalog-faq-heading\"}>{\"Common questions\"}\u003c/h3>{\"\\n  \"}\u003cdetails className={\"syn-details\"} name={\"catalog-interaction-faq\"} open={true}>{\"\\n    \"}\u003csummary>{\"Can I use standard HTML?\"}\u003c/summary>{\"\\n    \"}\u003cp>{\"Yes, Syntyr styles browser-native elements.\"}\u003c/p>{\"\\n  \"}\u003c/details>{\"\\n  \"}\u003cdetails className={\"syn-details\"} name={\"catalog-interaction-faq\"}>{\"\\n    \"}\u003csummary>{\"Do I need a JavaScript runtime?\"}\u003c/summary>{\"\\n    \"}\u003cp>{\"No. Native disclosures handle their own open state.\"}\u003c/p>{\"\\n  \"}\u003c/details>{\"\\n\"}\u003c/section>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-interaction-card-1",
    "title": "GET search form",
    "module": "syntyr.core.css",
    "description": "Real search landmark and GET submission; the static destination does not filter results.",
    "html": "\u003csearch aria-label=\"Search example inventory\">\n  \u003cform class=\"syn-form\" action=\"../examples/native-interactions.html\" method=\"get\">\n    \u003clabel class=\"syn-label\" for=\"catalog-inventory-query\">Inventory search\u003c/label>\n    \u003cinput class=\"syn-input\" id=\"catalog-inventory-query\" type=\"search\"\n           name=\"q\" required placeholder=\"Enter a keyword\">\n    \u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Search\u003c/button>\n  \u003c/form>\n\u003c/search>",
    "keywords": "native search get landmark searchform filtering server",
    "source_files": [
      "src/components/buttons.css",
      "src/components/forms.css"
    ],
    "guidance": "Real handlers and field validation belong to the application.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-interaction-card-1\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003csearch aria-label={\"Search example inventory\"}>{\"\\n  \"}\u003cform className={\"syn-form\"} action={\"../examples/native-interactions.html\"} method={\"get\"}>{\"\\n    \"}\u003clabel className={\"syn-label\"} htmlFor={\"catalog-inventory-query\"}>{\"Inventory search\"}\u003c/label>{\"\\n    \"}\u003cinput className={\"syn-input\"} id={\"catalog-inventory-query\"} type={\"search\"} name={\"q\"} required={true} placeholder={\"Enter a keyword\"} />{\"\\n    \"}\u003cbutton className={\"syn-button syn-button--primary\"} type={\"submit\"}>{\"Search\"}\u003c/button>{\"\\n  \"}\u003c/form>{\"\\n\"}\u003c/search>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-interaction-card-2",
    "title": "Confirmation dialog",
    "module": "syntyr.core.css",
    "description": "Native modal command and dialog-only choices; confirming this preview does not persist changes.",
    "html": "\u003cdiv class=\"syn-inline\">\n  \u003cbutton type=\"button\" class=\"syn-button\" commandfor=\"catalog-interaction-dialog\"\n          command=\"show-modal\">Open confirmation\u003c/button>\n  \u003cdialog class=\"syn-dialog\" id=\"catalog-interaction-dialog\"\n          aria-labelledby=\"catalog-interaction-dialog-title\">\n    \u003ch3 id=\"catalog-interaction-dialog-title\">Confirm preview?\u003c/h3>\n    \u003cp>This static example changes no data.\u003c/p>\n    \u003cform method=\"dialog\" class=\"syn-inline\">\n      \u003cbutton class=\"syn-button syn-button--outline\" type=\"submit\"\n              value=\"cancel\" autofocus>Cancel\u003c/button>\n      \u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\"\n              value=\"confirm\">Confirm preview\u003c/button>\n    \u003c/form>\n  \u003c/dialog>\n\u003c/div>",
    "keywords": "native dialog modal confirmation commandfor method dialog",
    "source_files": [
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/overlays.css"
    ],
    "guidance": "Use button for actions and a for navigation. ARIA states describe real application state.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-interaction-card-2\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-inline\"}>{\"\\n  \"}\u003cbutton type={\"button\"} className={\"syn-button\"} {...{commandFor:\"catalog-interaction-dialog\"}} {...{command:\"show-modal\"}}>{\"Open confirmation\"}\u003c/button>{\"\\n  \"}\u003cdialog className={\"syn-dialog\"} id={\"catalog-interaction-dialog\"} aria-labelledby={\"catalog-interaction-dialog-title\"}>{\"\\n    \"}\u003ch3 id={\"catalog-interaction-dialog-title\"}>{\"Confirm preview?\"}\u003c/h3>{\"\\n    \"}\u003cp>{\"This static example changes no data.\"}\u003c/p>{\"\\n    \"}\u003cform method={\"dialog\"} className={\"syn-inline\"}>{\"\\n      \"}\u003cbutton className={\"syn-button syn-button--outline\"} type={\"submit\"} value={\"cancel\"} autoFocus={true}>{\"Cancel\"}\u003c/button>{\"\\n      \"}\u003cbutton className={\"syn-button syn-button--primary\"} type={\"submit\"} value={\"confirm\"}>{\"Confirm preview\"}\u003c/button>{\"\\n    \"}\u003c/form>{\"\\n  \"}\u003c/dialog>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-interaction-card-3",
    "title": "Datalist suggestions",
    "module": "syntyr.core.css",
    "description": "Browser suggestions for a free-text input; not a searchable select or combobox implementation.",
    "html": "\u003cdiv class=\"syn-form\">\n  \u003clabel class=\"syn-label\" for=\"catalog-suggested-city\">City\u003c/label>\n  \u003cinput class=\"syn-input\" id=\"catalog-suggested-city\" name=\"city\"\n         list=\"catalog-city-options\" placeholder=\"Start typing a city\">\n  \u003cdatalist id=\"catalog-city-options\">\n    \u003coption value=\"Bras\u00edlia\">\u003c/option>\n    \u003coption value=\"Chicago\">\u003c/option>\n    \u003coption value=\"New York\">\u003c/option>\n  \u003c/datalist>\n\u003c/div>",
    "keywords": "native datalist suggestions autocomplete input optgroup",
    "source_files": [
      "src/components/forms.css"
    ],
    "guidance": "Real handlers and field validation belong to the application.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-interaction-card-3\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-form\"}>{\"\\n  \"}\u003clabel className={\"syn-label\"} htmlFor={\"catalog-suggested-city\"}>{\"City\"}\u003c/label>{\"\\n  \"}\u003cinput className={\"syn-input\"} id={\"catalog-suggested-city\"} name={\"city\"} list={\"catalog-city-options\"} placeholder={\"Start typing a city\"} />{\"\\n  \"}\u003cdatalist id={\"catalog-city-options\"}>{\"\\n    \"}\u003coption value={\"Bras\\u00edlia\"}>\u003c/option>{\"\\n    \"}\u003coption value={\"Chicago\"}>\u003c/option>{\"\\n    \"}\u003coption value={\"New York\"}>\u003c/option>{\"\\n  \"}\u003c/datalist>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-interaction-card-4",
    "title": "Meter and output",
    "module": "syntyr.core.css + syntyr.semantic.css",
    "description": "Native bounded measurements and static server result; calculations belong to the host.",
    "html": "\u003cdiv class=\"syn-semantic syn-stack\">\n  \u003clabel for=\"catalog-capacity-meter\">Utilization\u003c/label>\n  \u003cmeter id=\"catalog-capacity-meter\" min=\"0\" max=\"100\" low=\"20\"\n         high=\"85\" optimum=\"40\" value=\"68\">68%\u003c/meter>\n  \u003clabel for=\"catalog-inventory-output\">Matching inventory\u003c/label>\n  \u003coutput id=\"catalog-inventory-output\" name=\"results\">42 available locations\u003c/output>\n\u003c/div>",
    "keywords": "native meter output capacity calculation progress gauge",
    "source_files": [
      "src/components/layout.css",
      "src/semantic.css"
    ],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-interaction-card-4\n// Load local stylesheets in order: syntyr.core.css, syntyr.semantic.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-semantic syn-stack\"}>{\"\\n  \"}\u003clabel htmlFor={\"catalog-capacity-meter\"}>{\"Utilization\"}\u003c/label>{\"\\n  \"}\u003cmeter id={\"catalog-capacity-meter\"} min={\"0\"} max={\"100\"} low={20} high={85} optimum={40} value={\"68\"}>{\"68%\"}\u003c/meter>{\"\\n  \"}\u003clabel htmlFor={\"catalog-inventory-output\"}>{\"Matching inventory\"}\u003c/label>{\"\\n  \"}\u003coutput id={\"catalog-inventory-output\"} name={\"results\"}>{\"42 available locations\"}\u003c/output>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-panels-title",
    "title": "Panels and token overrides",
    "module": "syntyr.core.css",
    "description": "Override component tokens locally without rebuilding the stylesheet.",
    "html": "\u003carticle class=\"syn-panel syn-panel--cut\" style=\"--syn-surface: var(--syn-surface-hi)\">\n  \u003ch3 class=\"syn-heading\">Workspace settings\u003c/h3>\n  \u003cp>Use scoped CSS properties to customize an individual panel.\u003c/p>\n\u003c/article>",
    "keywords": "surface card border padding radius CSS variables",
    "source_files": [
      "src/components/layout.css",
      "src/components/typography.css"
    ],
    "guidance": "Choose native headings and accessible labels.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-panels-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nimport type { CSSProperties } from 'react';\nexport default function CatalogExample() {\n  return \u003c>\u003carticle className={\"syn-panel syn-panel--cut\"} style={{\"--syn-surface\": \"var(--syn-surface-hi)\"} as CSSProperties}>{\"\\n  \"}\u003ch3 className={\"syn-heading\"}>{\"Workspace settings\"}\u003c/h3>{\"\\n  \"}\u003cp>{\"Use scoped CSS properties to customize an individual panel.\"}\u003c/p>{\"\\n\"}\u003c/article>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-metrics-title",
    "title": "Responsive metrics",
    "module": "syntyr.core.css",
    "description": "A named container lets metrics respond to their parent, not the viewport.",
    "html": "\u003csection class=\"syn-region\" aria-label=\"Service metrics\">\n  \u003cdiv class=\"syn-stats\">\n    \u003carticle class=\"syn-stat\">\u003cspan class=\"syn-stat-label\">UPTIME\u003c/span>\u003cstrong class=\"syn-stat-value\">99.9%\u003c/strong>\u003c/article>\n    \u003carticle class=\"syn-stat\">\u003cspan class=\"syn-stat-label\">USERS\u003c/span>\u003cstrong class=\"syn-stat-value\">2,840\u003c/strong>\u003c/article>\n  \u003c/div>\n\u003c/section>",
    "keywords": "stats grid telemetry container query region",
    "source_files": [
      "src/components/patterns.css"
    ],
    "guidance": "Named container must be an ancestor of responsive children.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-metrics-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003csection className={\"syn-region\"} aria-label={\"Service metrics\"}>{\"\\n  \"}\u003cdiv className={\"syn-stats\"}>{\"\\n    \"}\u003carticle className={\"syn-stat\"}>\u003cspan className={\"syn-stat-label\"}>{\"UPTIME\"}\u003c/span>\u003cstrong className={\"syn-stat-value\"}>{\"99.9%\"}\u003c/strong>\u003c/article>{\"\\n    \"}\u003carticle className={\"syn-stat\"}>\u003cspan className={\"syn-stat-label\"}>{\"USERS\"}\u003c/span>\u003cstrong className={\"syn-stat-value\"}>{\"2,840\"}\u003c/strong>\u003c/article>{\"\\n  \"}\u003c/div>{\"\\n\"}\u003c/section>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-tables-title",
    "title": "Accessible data tables",
    "module": "syntyr.core.css",
    "description": "Keep semantic table markup and provide scrolling on narrow screens.",
    "html": "\u003cdiv class=\"syn-table-wrap\">\n  \u003ctable class=\"syn-table\">\n    \u003ccaption>Recent deployments\u003c/caption>\n    \u003cthead>\u003ctr>\u003cth scope=\"col\">Build\u003c/th>\u003cth scope=\"col\">Status\u003c/th>\u003c/tr>\u003c/thead>\n    \u003ctbody>\u003ctr>\u003ctd>v1.2\u003c/td>\u003ctd>Passed\u003c/td>\u003c/tr>\u003ctr>\u003ctd>v1.1\u003c/td>\u003ctd>Passed\u003c/td>\u003c/tr>\u003c/tbody>\n  \u003c/table>\n\u003c/div>",
    "keywords": "table tabular records scroll responsive data",
    "source_files": [
      "src/components/data.css"
    ],
    "guidance": "Use proper headers, captions and scroll containers.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-tables-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-table-wrap\"}>{\"\\n  \"}\u003ctable className={\"syn-table\"}>{\"\\n    \"}\u003ccaption>{\"Recent deployments\"}\u003c/caption>{\"\\n    \"}\u003cthead>\u003ctr>\u003cth scope={\"col\"}>{\"Build\"}\u003c/th>\u003cth scope={\"col\"}>{\"Status\"}\u003c/th>\u003c/tr>\u003c/thead>{\"\\n    \"}\u003ctbody>\u003ctr>\u003ctd>{\"v1.2\"}\u003c/td>\u003ctd>{\"Passed\"}\u003c/td>\u003c/tr>\u003ctr>\u003ctd>{\"v1.1\"}\u003c/td>\u003ctd>{\"Passed\"}\u003c/td>\u003c/tr>\u003c/tbody>{\"\\n  \"}\u003c/table>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-alerts-title",
    "title": "Alerts",
    "module": "syntyr.core.css",
    "description": "Use visible text and semantic status only for real application updates.",
    "html": "\u003cdiv class=\"syn-alert\">Your changes have been saved.\u003c/div>\n\u003cdiv class=\"syn-alert syn-alert--danger\">Could not connect. Try again.\u003c/div>",
    "keywords": "error warning info status important notification",
    "source_files": [
      "src/components/typography.css"
    ],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-alerts-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-alert\"}>{\"Your changes have been saved.\"}\u003c/div>{\"\\n\"}\u003cdiv className={\"syn-alert syn-alert--danger\"}>{\"Could not connect. Try again.\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-disclosures-title",
    "title": "Native disclosure",
    "module": "syntyr.core.css",
    "description": "Browser-native disclosure works without custom JavaScript.",
    "html": "\u003cdetails class=\"syn-details\">\n  \u003csummary>What does Syntyr require?\u003c/summary>\n  \u003cp>Just CSS and semantic HTML. JavaScript is optional.\u003c/p>\n\u003c/details>",
    "keywords": "details accordion faq expandable summary",
    "source_files": [
      "src/components/overlays.css"
    ],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-disclosures-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdetails className={\"syn-details\"}>{\"\\n  \"}\u003csummary>{\"What does Syntyr require?\"}\u003c/summary>{\"\\n  \"}\u003cp>{\"Just CSS and semantic HTML. JavaScript is optional.\"}\u003c/p>{\"\\n\"}\u003c/details>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-breadcrumbs-title",
    "title": "Breadcrumb navigation",
    "module": "syntyr.core.css",
    "description": "Use a real navigation landmark and mark the current page.",
    "html": "\u003cnav class=\"syn-breadcrumbs\" aria-label=\"Breadcrumb\">\n  \u003col>\n    \u003cli>\u003ca href=\"/\">Home\u003c/a>\u003c/li>\n    \u003cli>\u003cspan aria-current=\"page\">Settings\u003c/span>\u003c/li>\n  \u003c/ol>\n\u003c/nav>",
    "keywords": "nav pages route links aria current",
    "source_files": [
      "src/components/patterns.css"
    ],
    "guidance": "Real links and aria-current only for the actual current page.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-breadcrumbs-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cnav className={\"syn-breadcrumbs\"} aria-label={\"Breadcrumb\"}>{\"\\n  \"}\u003col>{\"\\n    \"}\u003cli>\u003ca href={\"/\"}>{\"Home\"}\u003c/a>\u003c/li>{\"\\n    \"}\u003cli>\u003cspan aria-current={\"page\"}>{\"Settings\"}\u003c/span>\u003c/li>{\"\\n  \"}\u003c/ol>{\"\\n\"}\u003c/nav>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-progress-title",
    "title": "Progress indicator",
    "module": "syntyr.core.css",
    "description": "Native progress exposes a meaningful value to assistive technology. For indeterminate loading, browse loading icons and animated skeletons.",
    "html": "\u003clabel class=\"syn-label\" for=\"catalog-progress\">Uploading files\u003c/label>\n\u003cprogress id=\"catalog-progress\" class=\"syn-meter\" value=\"65\" max=\"100\">65%\u003c/progress>",
    "keywords": "meter native progress loading",
    "source_files": [
      "src/components/data.css",
      "src/components/forms.css"
    ],
    "guidance": "Real handlers and field validation belong to the application.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-progress-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003clabel className={\"syn-label\"} htmlFor={\"catalog-progress\"}>{\"Uploading files\"}\u003c/label>{\"\\n\"}\u003cprogress id={\"catalog-progress\"} className={\"syn-meter\"} value={\"65\"} max={\"100\"}>{\"65%\"}\u003c/progress>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-pricing-title",
    "title": "Pricing cards",
    "module": "syntyr.core.css",
    "description": "Container-responsive pricing, with no client-side layout logic.",
    "html": "\u003csection class=\"syn-region\" aria-label=\"Example plans\">\n  \u003cdiv class=\"syn-pricing\">\n    \u003carticle class=\"syn-price-card\">\u003ch3>Starter\u003c/h3>\u003cp class=\"syn-price-value\">$19\u003c/p>\u003ca href=\"#catalog-top\" class=\"syn-button\">Explore\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-price-card\" data-syn-featured>\u003ch3>Pro\u003c/h3>\u003cp class=\"syn-price-value\">$49\u003c/p>\u003ca href=\"#catalog-top\" class=\"syn-button syn-button--primary\">Explore\u003c/a>\u003c/article>\n  \u003c/div>\n\u003c/section>",
    "keywords": "plan subscriptions marketing grid featured",
    "source_files": [
      "src/components/buttons.css",
      "src/components/patterns.css"
    ],
    "guidance": "Use button for actions and a for navigation. ARIA states describe real application state.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-pricing-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003csection className={\"syn-region\"} aria-label={\"Example plans\"}>{\"\\n  \"}\u003cdiv className={\"syn-pricing\"}>{\"\\n    \"}\u003carticle className={\"syn-price-card\"}>\u003ch3>{\"Starter\"}\u003c/h3>\u003cp className={\"syn-price-value\"}>{\"$19\"}\u003c/p>\u003ca href={\"#catalog-top\"} className={\"syn-button\"}>{\"Explore\"}\u003c/a>\u003c/article>{\"\\n    \"}\u003carticle className={\"syn-price-card\"} data-syn-featured={\"\"}>\u003ch3>{\"Pro\"}\u003c/h3>\u003cp className={\"syn-price-value\"}>{\"$49\"}\u003c/p>\u003ca href={\"#catalog-top\"} className={\"syn-button syn-button--primary\"}>{\"Explore\"}\u003c/a>\u003c/article>{\"\\n  \"}\u003c/div>{\"\\n\"}\u003c/section>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-typography-and-inline-text-title",
    "title": "Typography and inline text",
    "module": "syntyr.core.css",
    "description": "Use heading hierarchy for meaning, not visual size; mark highlights relevance.",
    "html": "\u003csection aria-label=\"Typography sample\">\n  \u003ch2 class=\"syn-heading\">Design with native text\u003c/h2>\n  \u003cp>Combine \u003cstrong>importance\u003c/strong>, \u003cem>emphasis\u003c/em>, and \u003cmark>relevance\u003c/mark>.\u003c/p>\n  \u003cp>\u003csmall>Small print belongs in meaningful supporting text.\u003c/small>\u003c/p>\n\u003c/section>",
    "keywords": "headings heading paragraph emphasis strong mark small",
    "source_files": [
      "src/components/typography.css"
    ],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-typography-and-inline-text-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003csection aria-label={\"Typography sample\"}>{\"\\n  \"}\u003ch2 className={\"syn-heading\"}>{\"Design with native text\"}\u003c/h2>{\"\\n  \"}\u003cp>{\"Combine \"}\u003cstrong>{\"importance\"}\u003c/strong>{\", \"}\u003cem>{\"emphasis\"}\u003c/em>{\", and \"}\u003cmark>{\"relevance\"}\u003c/mark>{\".\"}\u003c/p>{\"\\n  \"}\u003cp>\u003csmall>{\"Small print belongs in meaningful supporting text.\"}\u003c/small>\u003c/p>{\"\\n\"}\u003c/section>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-code-and-keyboard-input-title",
    "title": "Code and keyboard input",
    "module": "syntyr.core.css",
    "description": "Use code for tokens, pre for blocks, and kbd for user input.",
    "html": "\u003csection aria-label=\"Code sample\">\n  \u003cp>Press \u003ckbd>Ctrl\u003c/kbd> + \u003ckbd>K\u003c/kbd> to search.\u003c/p>\n  \u003cpre tabindex=\"0\">\u003ccode>&lt;button type=\"button\"&gt;Save&lt;/button&gt;\u003c/code>\u003c/pre>\n\u003c/section>",
    "keywords": "code pre kbd developer shortcut snippet monospace",
    "source_files": [],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-code-and-keyboard-input-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003csection aria-label={\"Code sample\"}>{\"\\n  \"}\u003cp>{\"Press \"}\u003ckbd>{\"Ctrl\"}\u003c/kbd>{\" + \"}\u003ckbd>{\"K\"}\u003c/kbd>{\" to search.\"}\u003c/p>{\"\\n  \"}\u003cpre tabIndex={0}>\u003ccode>{\"\u003cbutton type=\\\"button\\\">Save\u003c/button>\"}\u003c/code>\u003c/pre>{\"\\n\"}\u003c/section>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-ordered-and-unordered-lists-title",
    "title": "Ordered and unordered lists",
    "module": "syntyr.core.css",
    "description": "Use ordered steps for sequences and unordered lists for collections.",
    "html": "\u003cdiv class=\"syn-grid\">\n  \u003cul class=\"syn-list syn-list--accent\">\u003cli>Accessible markup\u003c/li>\u003cli>Scoped styling\u003c/li>\u003c/ul>\n  \u003col class=\"syn-list syn-list--compact\">\u003cli>Add the stylesheet\u003c/li>\u003cli>Choose a theme\u003c/li>\u003c/ol>\n\u003c/div>",
    "keywords": "bullets list ol ul li content steps",
    "source_files": [
      "src/components/layout.css",
      "src/components/typography.css"
    ],
    "guidance": "Native list markers and order preserved. Use in core-only scopes; semantic mode handles unclassed lists.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-ordered-and-unordered-lists-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-grid\"}>{\"\\n  \"}\u003cul className={\"syn-list syn-list--accent\"}>\u003cli>{\"Accessible markup\"}\u003c/li>\u003cli>{\"Scoped styling\"}\u003c/li>\u003c/ul>{\"\\n  \"}\u003col className={\"syn-list syn-list--compact\"}>\u003cli>{\"Add the stylesheet\"}\u003c/li>\u003cli>{\"Choose a theme\"}\u003c/li>\u003c/ol>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-definition-list-title",
    "title": "Definition list",
    "module": "syntyr.core.css",
    "description": "A definition list preserves the association between terms and values.",
    "html": "\u003cdl>\n  \u003cdt>Deployment\u003c/dt>\u003cdd>Production\u003c/dd>\n  \u003cdt>Region\u003c/dt>\u003cdd>Americas\u003c/dd>\n\u003c/dl>",
    "keywords": "description terms dl dt dd metadata key value",
    "source_files": [],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-definition-list-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdl>{\"\\n  \"}\u003cdt>{\"Deployment\"}\u003c/dt>\u003cdd>{\"Production\"}\u003c/dd>{\"\\n  \"}\u003cdt>{\"Region\"}\u003c/dt>\u003cdd>{\"Americas\"}\u003c/dd>{\"\\n\"}\u003c/dl>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-article-with-header-and-footer-title",
    "title": "Article with header and footer",
    "module": "syntyr.core.css",
    "description": "Use a self-contained article for independently meaningful content.",
    "html": "\u003carticle class=\"syn-panel\">\n  \u003cheader>\u003ch3>Release notes\u003c/h3>\u003c/header>\n  \u003cp>Native-first components reduce upkeep.\u003c/p>\n  \u003cfooter>\u003csmall>Updated November 2026\u003c/small>\u003c/footer>\n\u003c/article>",
    "keywords": "section article header footer landmark semantic blog",
    "source_files": [
      "src/components/layout.css"
    ],
    "guidance": "Choose native headings and accessible labels.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-article-with-header-and-footer-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003carticle className={\"syn-panel\"}>{\"\\n  \"}\u003cheader>\u003ch3>{\"Release notes\"}\u003c/h3>\u003c/header>{\"\\n  \"}\u003cp>{\"Native-first components reduce upkeep.\"}\u003c/p>{\"\\n  \"}\u003cfooter>\u003csmall>{\"Updated November 2026\"}\u003c/small>\u003c/footer>{\"\\n\"}\u003c/article>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-fieldset-and-choice-inputs-title",
    "title": "Fieldset and choice inputs",
    "module": "syntyr.core.css",
    "description": "A fieldset and legend give related inputs an accessible group name.",
    "html": "\u003cform action=\"#catalog-top\" method=\"get\">\n  \u003cfieldset>\n    \u003clegend>Notification frequency\u003c/legend>\n    \u003clabel>\u003cinput type=\"radio\" name=\"catalog-frequency\" value=\"daily\" checked> Daily\u003c/label>\n    \u003clabel>\u003cinput type=\"radio\" name=\"catalog-frequency\" value=\"weekly\"> Weekly\u003c/label>\n  \u003c/fieldset>\n  \u003clabel>\u003cinput type=\"checkbox\" name=\"catalog-updates\" checked> Product updates\u003c/label>\n  \u003cbutton type=\"submit\" class=\"syn-button\">Apply\u003c/button>\n\u003c/form>",
    "keywords": "fieldset legend radio checkbox label choice form",
    "source_files": [
      "src/components/buttons.css"
    ],
    "guidance": "Use button for actions and a for navigation. ARIA states describe real application state.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-fieldset-and-choice-inputs-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cform action={\"#catalog-top\"} method={\"get\"}>{\"\\n  \"}\u003cfieldset>{\"\\n    \"}\u003clegend>{\"Notification frequency\"}\u003c/legend>{\"\\n    \"}\u003clabel>\u003cinput type={\"radio\"} name={\"catalog-frequency\"} defaultValue={\"daily\"} defaultChecked={true} />{\" Daily\"}\u003c/label>{\"\\n    \"}\u003clabel>\u003cinput type={\"radio\"} name={\"catalog-frequency\"} defaultValue={\"weekly\"} />{\" Weekly\"}\u003c/label>{\"\\n  \"}\u003c/fieldset>{\"\\n  \"}\u003clabel>\u003cinput type={\"checkbox\"} name={\"catalog-updates\"} defaultChecked={true} />{\" Product updates\"}\u003c/label>{\"\\n  \"}\u003cbutton type={\"submit\"} className={\"syn-button\"}>{\"Apply\"}\u003c/button>{\"\\n\"}\u003c/form>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-select-and-textarea-title",
    "title": "Select and textarea",
    "module": "syntyr.core.css",
    "description": "Use native select and textarea before introducing custom widgets.",
    "html": "\u003cdiv class=\"syn-form\">\n  \u003clabel class=\"syn-label\" for=\"catalog-role\">Role\u003c/label>\n  \u003cselect class=\"syn-input\" id=\"catalog-role\">\n    \u003coption>Designer\u003c/option>\u003coption>Developer\u003c/option>\n  \u003c/select>\n  \u003clabel class=\"syn-label\" for=\"catalog-note\">Notes\u003c/label>\n  \u003ctextarea class=\"syn-input\" id=\"catalog-note\" rows=\"2\" placeholder=\"Optional details\">\u003c/textarea>\n\u003c/div>",
    "keywords": "select option textarea label notes form dropdown",
    "source_files": [
      "src/components/forms.css"
    ],
    "guidance": "Real handlers and field validation belong to the application.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-select-and-textarea-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-form\"}>{\"\\n  \"}\u003clabel className={\"syn-label\"} htmlFor={\"catalog-role\"}>{\"Role\"}\u003c/label>{\"\\n  \"}\u003cselect className={\"syn-input\"} id={\"catalog-role\"}>{\"\\n    \"}\u003coption>{\"Designer\"}\u003c/option>\u003coption>{\"Developer\"}\u003c/option>{\"\\n  \"}\u003c/select>{\"\\n  \"}\u003clabel className={\"syn-label\"} htmlFor={\"catalog-note\"}>{\"Notes\"}\u003c/label>{\"\\n  \"}\u003ctextarea className={\"syn-input\"} id={\"catalog-note\"} rows={2} placeholder={\"Optional details\"} defaultValue={\"\"} />{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-dates-and-structured-values-title",
    "title": "Dates and structured values",
    "module": "syntyr.core.css",
    "description": "Encode dates and values for machines while keeping text readable.",
    "html": "\u003cdl>\n  \u003cdt>Launch\u003c/dt>\u003cdd>\u003ctime datetime=\"2026-11-16\">November 16, 2026\u003c/time>\u003c/dd>\n  \u003cdt>Seats\u003c/dt>\u003cdd>\u003cdata value=\"12\">12 active seats\u003c/data>\u003c/dd>\n\u003c/dl>",
    "keywords": "time datetime data value machine readable metadata",
    "source_files": [],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-dates-and-structured-values-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdl>{\"\\n  \"}\u003cdt>{\"Launch\"}\u003c/dt>\u003cdd>\u003ctime dateTime={\"2026-11-16\"}>{\"November 16, 2026\"}\u003c/time>\u003c/dd>{\"\\n  \"}\u003cdt>{\"Seats\"}\u003c/dt>\u003cdd>\u003cdata value={\"12\"}>{\"12 active seats\"}\u003c/data>\u003c/dd>{\"\\n\"}\u003c/dl>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-responsive-image-with-caption-title",
    "title": "Responsive image with caption",
    "module": "syntyr.core.css",
    "description": "A picture provides art-direction sources; the img provides the fallback and alt text.",
    "html": "\u003cfigure>\n  \u003cpicture>\n    \u003csource media=\"(min-width: 50rem)\" srcset=\"../assets/og-syntyr.png\">\n    \u003cimg src=\"../assets/syntyr-mark.svg\" alt=\"Syntyr design system mark\" width=\"240\" height=\"120\" loading=\"lazy\">\n  \u003c/picture>\n  \u003cfigcaption>Replace these local demo assets with your own images.\u003c/figcaption>\n\u003c/figure>",
    "keywords": "figure figcaption img picture source responsive image art direction",
    "source_files": [],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-responsive-image-with-caption-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cfigure>{\"\\n  \"}\u003cpicture>{\"\\n    \"}\u003csource media={\"(min-width: 50rem)\"} srcSet={\"../assets/og-syntyr.png\"} />{\"\\n    \"}\u003cimg src={\"../assets/syntyr-mark.svg\"} alt={\"Syntyr design system mark\"} width={\"240\"} height={\"120\"} loading={\"lazy\"} />{\"\\n  \"}\u003c/picture>{\"\\n  \"}\u003cfigcaption>{\"Replace these local demo assets with your own images.\"}\u003c/figcaption>{\"\\n\"}\u003c/figure>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-quotation-and-source-title",
    "title": "Quotation and source",
    "module": "syntyr.core.css",
    "description": "Use blockquote for quoted passages and cite for the title of a work.",
    "html": "\u003cfigure>\n  \u003cblockquote>\u003cp>Prefer the native browser platform.\u003c/p>\u003c/blockquote>\n  \u003cfigcaption>From \u003ccite>Interface Design Notes\u003c/cite>\u003c/figcaption>\n\u003c/figure>",
    "keywords": "blockquote cite q quote citation figure attribution",
    "source_files": [],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-quotation-and-source-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cfigure>{\"\\n  \"}\u003cblockquote>\u003cp>{\"Prefer the native browser platform.\"}\u003c/p>\u003c/blockquote>{\"\\n  \"}\u003cfigcaption>{\"From \"}\u003ccite>{\"Interface Design Notes\"}\u003c/cite>\u003c/figcaption>{\"\\n\"}\u003c/figure>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-native-popover-title",
    "title": "Native popover",
    "module": "syntyr.core.css",
    "description": "Native popovers preserve browser-managed opening, dismissal, and focus behavior.",
    "html": "\u003cbutton type=\"button\" class=\"syn-button\" popovertarget=\"catalog-help-popover\">More information\u003c/button>\n\u003cdiv id=\"catalog-help-popover\" popover class=\"syn-popover\">\n  \u003cp>Browser-native popover; no JavaScript component required.\u003c/p>\n  \u003cbutton type=\"button\" class=\"syn-button\" popovertarget=\"catalog-help-popover\" popovertargetaction=\"hide\">Close\u003c/button>\n\u003c/div>",
    "keywords": "popover popovertarget overlay help no javascript browser",
    "source_files": [
      "src/components/buttons.css",
      "src/components/overlays.css"
    ],
    "guidance": "Use button for actions and a for navigation. ARIA states describe real application state.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-native-popover-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cbutton type={\"button\"} className={\"syn-button\"} popoverTarget={\"catalog-help-popover\"}>{\"More information\"}\u003c/button>{\"\\n\"}\u003cdiv id={\"catalog-help-popover\"} popover={\"\"} className={\"syn-popover\"}>{\"\\n  \"}\u003cp>{\"Browser-native popover; no JavaScript component required.\"}\u003c/p>{\"\\n  \"}\u003cbutton type={\"button\"} className={\"syn-button\"} popoverTarget={\"catalog-help-popover\"} popoverTargetAction={\"hide\"}>{\"Close\"}\u003c/button>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-dropdown-variants-title",
    "title": "Native dropdown variants",
    "module": "syntyr.core.css",
    "description": "Compact and wide action panels with logical alignment and comfortable targets.",
    "html": "\u003cdiv class=\"syn-stack\">\n  \u003cbutton type=\"button\" class=\"syn-button\" popovertarget=\"catalog-workspace-menu\">Workspace\u003c/button>\n  \u003cdiv id=\"catalog-workspace-menu\" popover class=\"syn-popover syn-dropdown syn-dropdown--wide syn-dropdown--comfortable syn-dropdown--align-start\">\n    \u003cp class=\"syn-dropdown__group-label\">Workspace\u003c/p>\n    \u003ca class=\"syn-dropdown__item\" href=\"../examples/dropdowns.html\">\n      \u003cspan class=\"syn-dropdown__icon\" aria-hidden=\"true\">W\u003c/span>\n      \u003cspan class=\"syn-dropdown__content\">Browse workspace example\u003cspan class=\"syn-dropdown__description\">Native links and actions\u003c/span>\u003c/span>\n    \u003c/a>\n    \u003cbutton type=\"button\" class=\"syn-dropdown__item\" popovertarget=\"catalog-workspace-menu\" popovertargetaction=\"hide\">Close\u003c/button>\n  \u003c/div>\n  \u003cbutton type=\"button\" class=\"syn-button\" popovertarget=\"catalog-compact-menu\">Account actions\u003c/button>\n  \u003cdiv id=\"catalog-compact-menu\" popover class=\"syn-popover syn-dropdown syn-dropdown--compact syn-dropdown--align-end\">\n    \u003ca class=\"syn-dropdown__item\" href=\"../examples/dropdowns.html\">Account example\u003c/a>\n    \u003cbutton type=\"button\" class=\"syn-dropdown__item\" popovertarget=\"catalog-compact-menu\" popovertargetaction=\"hide\">Close\u003c/button>\n  \u003c/div>\n  \u003ca href=\"../examples/dropdowns.html\">Native navigation example and fallback\u003c/a>\n\u003c/div>",
    "keywords": "dropdown workspace account compact wide comfortable logical alignment rtl native",
    "source_files": [
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/overlays.css"
    ],
    "guidance": "Scriptless action panels use Tab/Escape. Optional @syntyr/css/menu.mjs adds ARIA menu keyboard behavior only when explicitly initialized; see docs/dropdowns.md.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-dropdown-variants-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-stack\"}>{\"\\n  \"}\u003cbutton type={\"button\"} className={\"syn-button\"} popoverTarget={\"catalog-workspace-menu\"}>{\"Workspace\"}\u003c/button>{\"\\n  \"}\u003cdiv id={\"catalog-workspace-menu\"} popover={\"\"} className={\"syn-popover syn-dropdown syn-dropdown--wide syn-dropdown--comfortable syn-dropdown--align-start\"}>{\"\\n    \"}\u003cp className={\"syn-dropdown__group-label\"}>{\"Workspace\"}\u003c/p>{\"\\n    \"}\u003ca className={\"syn-dropdown__item\"} href={\"../examples/dropdowns.html\"}>{\"\\n      \"}\u003cspan className={\"syn-dropdown__icon\"} aria-hidden={\"true\"}>{\"W\"}\u003c/span>{\"\\n      \"}\u003cspan className={\"syn-dropdown__content\"}>{\"Browse workspace example\"}\u003cspan className={\"syn-dropdown__description\"}>{\"Native links and actions\"}\u003c/span>\u003c/span>{\"\\n    \"}\u003c/a>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-dropdown__item\"} popoverTarget={\"catalog-workspace-menu\"} popoverTargetAction={\"hide\"}>{\"Close\"}\u003c/button>{\"\\n  \"}\u003c/div>{\"\\n  \"}\u003cbutton type={\"button\"} className={\"syn-button\"} popoverTarget={\"catalog-compact-menu\"}>{\"Account actions\"}\u003c/button>{\"\\n  \"}\u003cdiv id={\"catalog-compact-menu\"} popover={\"\"} className={\"syn-popover syn-dropdown syn-dropdown--compact syn-dropdown--align-end\"}>{\"\\n    \"}\u003ca className={\"syn-dropdown__item\"} href={\"../examples/dropdowns.html\"}>{\"Account example\"}\u003c/a>{\"\\n    \"}\u003cbutton type={\"button\"} className={\"syn-dropdown__item\"} popoverTarget={\"catalog-compact-menu\"} popoverTargetAction={\"hide\"}>{\"Close\"}\u003c/button>{\"\\n  \"}\u003c/div>{\"\\n  \"}\u003ca href={\"../examples/dropdowns.html\"}>{\"Native navigation example and fallback\"}\u003c/a>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-input-group-title",
    "title": "Connected input groups",
    "module": "syntyr.core.css",
    "description": "Native text input with a connected visual prefix and an accessible field label.",
    "html": "\u003cdiv class=\"syn-field\">\n  \u003clabel class=\"syn-label\" for=\"catalog-website\">Website URL\u003c/label>\n  \u003cdiv class=\"syn-input-group\">\n    \u003cspan class=\"syn-input-addon\" aria-hidden=\"true\">https://\u003c/span>\n    \u003cinput class=\"syn-input\" id=\"catalog-website\" name=\"website\" type=\"text\" inputmode=\"url\" placeholder=\"example.com\">\n  \u003c/div>\n  \u003cp class=\"syn-help\">Enter the host name; validate the full URL in your app.\u003c/p>\n\u003c/div>",
    "keywords": "form composition prefix addon connected input",
    "source_files": [
      "src/components/form-composition.css",
      "src/components/forms.css"
    ],
    "guidance": "Unreleased alpha.5 candidate only. Native form behavior, associated labels, server validation; use syn-region for container-responsive rows. The Radix adapter is separately optional.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-input-group-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-field\"}>{\"\\n  \"}\u003clabel className={\"syn-label\"} htmlFor={\"catalog-website\"}>{\"Website URL\"}\u003c/label>{\"\\n  \"}\u003cdiv className={\"syn-input-group\"}>{\"\\n    \"}\u003cspan className={\"syn-input-addon\"} aria-hidden={\"true\"}>{\"https://\"}\u003c/span>{\"\\n    \"}\u003cinput className={\"syn-input\"} id={\"catalog-website\"} name={\"website\"} type={\"text\"} inputMode={\"url\"} placeholder={\"example.com\"} />{\"\\n  \"}\u003c/div>{\"\\n  \"}\u003cp className={\"syn-help\"}>{\"Enter the host name; validate the full URL in your app.\"}\u003c/p>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-crm-filters-title",
    "title": "CRM filter toolbar",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Optional responsive filter layout. The linked static demo does not implement server-side filtering.",
    "html": "\u003cform class=\"syn-filter-bar\" action=\"../examples/crm.html#pipeline\" method=\"get\">\n  \u003clabel class=\"syn-label syn-filter-field syn-filter-field--query\" for=\"catalog-account-query\">Account\n    \u003cinput class=\"syn-input\" id=\"catalog-account-query\" name=\"query\" type=\"search\" placeholder=\"Search accounts\">\n  \u003c/label>\n  \u003clabel class=\"syn-label syn-filter-field\" for=\"catalog-stage\">Stage\n    \u003cselect class=\"syn-select\" id=\"catalog-stage\" name=\"status\">\n      \u003coption value=\"\">All stages\u003c/option>\n      \u003coption value=\"qualified\">Qualified\u003c/option>\n    \u003c/select>\n  \u003c/label>\n  \u003cdiv class=\"syn-filter-actions\">\u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Apply\u003c/button>\u003c/div>\n\u003c/form>",
    "keywords": "search crm filter bar stage records toolbar",
    "source_files": [
      "src/components/buttons.css",
      "src/components/forms.css",
      "src/recipes.css"
    ],
    "guidance": "Unreleased alpha.5, CSS-only optional layouts. Use a GET form, labelled stages, focusable board overflow and definition-list details; application implements filtering and pipeline state.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-crm-filters-title\n// Load local stylesheets in order: syntyr.core.css, syntyr.recipes.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cform className={\"syn-filter-bar\"} action={\"../examples/crm.html#pipeline\"} method={\"get\"}>{\"\\n  \"}\u003clabel className={\"syn-label syn-filter-field syn-filter-field--query\"} htmlFor={\"catalog-account-query\"}>{\"Account\\n    \"}\u003cinput className={\"syn-input\"} id={\"catalog-account-query\"} name={\"query\"} type={\"search\"} placeholder={\"Search accounts\"} />{\"\\n  \"}\u003c/label>{\"\\n  \"}\u003clabel className={\"syn-label syn-filter-field\"} htmlFor={\"catalog-stage\"}>{\"Stage\\n    \"}\u003cselect className={\"syn-select\"} id={\"catalog-stage\"} name={\"status\"}>{\"\\n      \"}\u003coption value={\"\"}>{\"All stages\"}\u003c/option>{\"\\n      \"}\u003coption value={\"qualified\"}>{\"Qualified\"}\u003c/option>{\"\\n    \"}\u003c/select>{\"\\n  \"}\u003c/label>{\"\\n  \"}\u003cdiv className={\"syn-filter-actions\"}>\u003cbutton className={\"syn-button syn-button--primary\"} type={\"submit\"}>{\"Apply\"}\u003c/button>\u003c/div>{\"\\n\"}\u003c/form>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-recovery-state-title",
    "title": "Empty and recovery state",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Optional app-state composition. Provide a working destination for any recovery action.",
    "html": "\u003csection class=\"syn-result-state\" aria-labelledby=\"catalog-recovery-title\">\n  \u003ch3 id=\"catalog-recovery-title\">No matching records\u003c/h3>\n  \u003cp>Try a broader search or review the documentation.\u003c/p>\n  \u003ca class=\"syn-button syn-button--outline\" href=\"https://syntyr-css.pages.dev/docs/guides.html\">Browse guides\u003c/a>\n\u003c/section>",
    "keywords": "empty no results recovery error reset action",
    "source_files": [
      "src/components/buttons.css",
      "src/recipes.css"
    ],
    "guidance": "Use button for actions and a for navigation. ARIA states describe real application state.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-recovery-state-title\n// Load local stylesheets in order: syntyr.core.css, syntyr.recipes.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003csection className={\"syn-result-state\"} aria-labelledby={\"catalog-recovery-title\"}>{\"\\n  \"}\u003ch3 id={\"catalog-recovery-title\"}>{\"No matching records\"}\u003c/h3>{\"\\n  \"}\u003cp>{\"Try a broader search or review the documentation.\"}\u003c/p>{\"\\n  \"}\u003ca className={\"syn-button syn-button--outline\"} href={\"https://syntyr-css.pages.dev/docs/guides.html\"}>{\"Browse guides\"}\u003c/a>{\"\\n\"}\u003c/section>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-geometry-frame-title",
    "title": "Geometry frame",
    "module": "syntyr.core.css + syntyr.geometry.css",
    "description": "An optional decorative bracket frame; content stays semantic HTML.",
    "html": "\u003cdiv class=\"syn-grid\">\n\u003carticle class=\"syn-panel syn-frame syn-frame--bracket\" aria-labelledby=\"catalog-frame-title\">\n  \u003ch3 class=\"syn-heading\" id=\"catalog-frame-title\">Connection established\u003c/h3>\n  \u003cp>Geometry changes presentation, not meaning.\u003c/p>\n\u003c/article>\n\u003carticle class=\"syn-panel syn-frame syn-frame--bevel\">\n  \u003ch3 class=\"syn-heading\">Beveled surface\u003c/h3>\n  \u003cp>Optional corner treatment.\u003c/p>\n\u003c/article>\n\u003carticle class=\"syn-panel syn-frame syn-frame--notch\">\n  \u003ch3 class=\"syn-heading\">Notched surface\u003c/h3>\n  \u003cp>Optional corner treatment.\u003c/p>\n\u003c/article>\n\u003carticle class=\"syn-panel syn-frame syn-frame--bracket syn-frame--accent\">\n  \u003ch3 class=\"syn-heading\">Accent emphasis\u003c/h3>\n  \u003cp>One shape with additive emphasis.\u003c/p>\n\u003c/article>\n\u003c/div>",
    "keywords": "decorative frame bracket accent geometry visual",
    "source_files": [
      "src/components/layout.css",
      "src/components/typography.css",
      "src/geometry.css"
    ],
    "guidance": "Load optional geometry CSS. One shape per frame; accent emphasis is additive. Refer to visual-intensity.md for pseudo-element ownership and backgrounds.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-geometry-frame-title\n// Load local stylesheets in order: syntyr.core.css, syntyr.geometry.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-grid\"}>{\"\\n\"}\u003carticle className={\"syn-panel syn-frame syn-frame--bracket\"} aria-labelledby={\"catalog-frame-title\"}>{\"\\n  \"}\u003ch3 className={\"syn-heading\"} id={\"catalog-frame-title\"}>{\"Connection established\"}\u003c/h3>{\"\\n  \"}\u003cp>{\"Geometry changes presentation, not meaning.\"}\u003c/p>{\"\\n\"}\u003c/article>{\"\\n\"}\u003carticle className={\"syn-panel syn-frame syn-frame--bevel\"}>{\"\\n  \"}\u003ch3 className={\"syn-heading\"}>{\"Beveled surface\"}\u003c/h3>{\"\\n  \"}\u003cp>{\"Optional corner treatment.\"}\u003c/p>{\"\\n\"}\u003c/article>{\"\\n\"}\u003carticle className={\"syn-panel syn-frame syn-frame--notch\"}>{\"\\n  \"}\u003ch3 className={\"syn-heading\"}>{\"Notched surface\"}\u003c/h3>{\"\\n  \"}\u003cp>{\"Optional corner treatment.\"}\u003c/p>{\"\\n\"}\u003c/article>{\"\\n\"}\u003carticle className={\"syn-panel syn-frame syn-frame--bracket syn-frame--accent\"}>{\"\\n  \"}\u003ch3 className={\"syn-heading\"}>{\"Accent emphasis\"}\u003c/h3>{\"\\n  \"}\u003cp>{\"One shape with additive emphasis.\"}\u003c/p>{\"\\n\"}\u003c/article>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-viz-bars-title",
    "title": "Accessible data bars",
    "module": "syntyr.core.css + syntyr.viz.css",
    "description": "Optional CSS-only bars with visible values; your app supplies real measurements.",
    "html": "\u003col class=\"syn-viz-bars\" aria-label=\"Illustrative channel share\">\n  \u003cli class=\"syn-viz-bar\">\n    \u003cdiv class=\"syn-viz-bar-label\">\u003cspan>Direct\u003c/span>\u003cdata value=\"54\">54%\u003c/data>\u003c/div>\n    \u003cdiv class=\"syn-viz-bar-track\" aria-hidden=\"true\">\u003cspan class=\"syn-viz-bar-fill\" style=\"--syn-viz-value: 54\">\u003c/span>\u003c/div>\n  \u003c/li>\n  \u003cli class=\"syn-viz-bar\">\n    \u003cdiv class=\"syn-viz-bar-label\">\u003cspan>Agency\u003c/span>\u003cdata value=\"31\">31%\u003c/data>\u003c/div>\n    \u003cdiv class=\"syn-viz-bar-track\" aria-hidden=\"true\">\u003cspan class=\"syn-viz-bar-fill\" style=\"--syn-viz-value: 31\">\u003c/span>\u003c/div>\n  \u003c/li>\n\u003c/ol>",
    "keywords": "visualization graph chart ranked bars percentages data",
    "source_files": [
      "src/viz.css"
    ],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-viz-bars-title\n// Load local stylesheets in order: syntyr.core.css, syntyr.viz.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nimport type { CSSProperties } from 'react';\nexport default function CatalogExample() {\n  return \u003c>\u003col className={\"syn-viz-bars\"} aria-label={\"Illustrative channel share\"}>{\"\\n  \"}\u003cli className={\"syn-viz-bar\"}>{\"\\n    \"}\u003cdiv className={\"syn-viz-bar-label\"}>\u003cspan>{\"Direct\"}\u003c/span>\u003cdata value={\"54\"}>{\"54%\"}\u003c/data>\u003c/div>{\"\\n    \"}\u003cdiv className={\"syn-viz-bar-track\"} aria-hidden={\"true\"}>\u003cspan className={\"syn-viz-bar-fill\"} style={{\"--syn-viz-value\": \"54\"} as CSSProperties}>\u003c/span>\u003c/div>{\"\\n  \"}\u003c/li>{\"\\n  \"}\u003cli className={\"syn-viz-bar\"}>{\"\\n    \"}\u003cdiv className={\"syn-viz-bar-label\"}>\u003cspan>{\"Agency\"}\u003c/span>\u003cdata value={\"31\"}>{\"31%\"}\u003c/data>\u003c/div>{\"\\n    \"}\u003cdiv className={\"syn-viz-bar-track\"} aria-hidden={\"true\"}>\u003cspan className={\"syn-viz-bar-fill\"} style={{\"--syn-viz-value\": \"31\"} as CSSProperties}>\u003c/span>\u003c/div>{\"\\n  \"}\u003c/li>{\"\\n\"}\u003c/ol>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-primary-nav-title",
    "title": "Primary navigation",
    "module": "syntyr.core.css",
    "description": "A named navigation landmark with a list of real destinations and one current-page indicator.",
    "html": "\u003cnav aria-label=\"Primary navigation\">\n  \u003cul class=\"syn-inline\">\n    \u003cli>\u003ca href=\"index.html\">Overview\u003c/a>\u003c/li>\n    \u003cli>\u003ca href=\"catalog.html\" aria-current=\"page\">Components\u003c/a>\u003c/li>\n    \u003cli>\u003ca href=\"guides.html\">Guides\u003c/a>\u003c/li>\n  \u003c/ul>\n\u003c/nav>",
    "keywords": "primary site navigation landmark active page aria-current list",
    "source_files": [
      "src/components/layout.css"
    ],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-primary-nav-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cnav aria-label={\"Primary navigation\"}>{\"\\n  \"}\u003cul className={\"syn-inline\"}>{\"\\n    \"}\u003cli>\u003ca href={\"index.html\"}>{\"Overview\"}\u003c/a>\u003c/li>{\"\\n    \"}\u003cli>\u003ca href={\"catalog.html\"} aria-current={\"page\"}>{\"Components\"}\u003c/a>\u003c/li>{\"\\n    \"}\u003cli>\u003ca href={\"guides.html\"}>{\"Guides\"}\u003c/a>\u003c/li>{\"\\n  \"}\u003c/ul>{\"\\n\"}\u003c/nav>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-table-of-contents-title",
    "title": "On-page table of contents",
    "module": "syntyr.core.css",
    "description": "Real fragment links point to heading IDs in the same example; no scroll handler is necessary.",
    "html": "\u003cnav aria-label=\"In-page example sections\">\n  \u003cul>\n    \u003cli>\u003ca href=\"#catalog-toc-overview\">Overview\u003c/a>\u003c/li>\n    \u003cli>\u003ca href=\"#catalog-toc-notes\">Notes\u003c/a>\u003c/li>\n  \u003c/ul>\n\u003c/nav>\n\u003csection aria-labelledby=\"catalog-toc-overview\">\n  \u003ch3 id=\"catalog-toc-overview\">Overview\u003c/h3>\n  \u003cp>Each section has an addressable heading.\u003c/p>\n\u003c/section>\n\u003csection aria-labelledby=\"catalog-toc-notes\">\n  \u003ch3 id=\"catalog-toc-notes\">Notes\u003c/h3>\n  \u003cp>Native anchors work without JavaScript.\u003c/p>\n\u003c/section>",
    "keywords": "table of contents jump links anchor section navigation same page",
    "source_files": [],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-table-of-contents-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cnav aria-label={\"In-page example sections\"}>{\"\\n  \"}\u003cul>{\"\\n    \"}\u003cli>\u003ca href={\"#catalog-toc-overview\"}>{\"Overview\"}\u003c/a>\u003c/li>{\"\\n    \"}\u003cli>\u003ca href={\"#catalog-toc-notes\"}>{\"Notes\"}\u003c/a>\u003c/li>{\"\\n  \"}\u003c/ul>{\"\\n\"}\u003c/nav>{\"\\n\"}\u003csection aria-labelledby={\"catalog-toc-overview\"}>{\"\\n  \"}\u003ch3 id={\"catalog-toc-overview\"}>{\"Overview\"}\u003c/h3>{\"\\n  \"}\u003cp>{\"Each section has an addressable heading.\"}\u003c/p>{\"\\n\"}\u003c/section>{\"\\n\"}\u003csection aria-labelledby={\"catalog-toc-notes\"}>{\"\\n  \"}\u003ch3 id={\"catalog-toc-notes\"}>{\"Notes\"}\u003c/h3>{\"\\n  \"}\u003cp>{\"Native anchors work without JavaScript.\"}\u003c/p>{\"\\n\"}\u003c/section>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-footer-nav-title",
    "title": "Footer link groups",
    "module": "syntyr.core.css",
    "description": "Place a footer within its owning section and name each navigation landmark.",
    "html": "\u003csection aria-labelledby=\"catalog-footer-example-title\">\n  \u003ch3 id=\"catalog-footer-example-title\">Documentation\u003c/h3>\n  \u003cfooter>\n    \u003cnav aria-label=\"Footer resources\">\n      \u003cul class=\"syn-stack\">\n        \u003cli>\u003ca href=\"guides.html\">Guides\u003c/a>\u003c/li>\n        \u003cli>\u003ca href=\"faq.html\">FAQ\u003c/a>\u003c/li>\n        \u003cli>\u003ca href=\"distribution.html\">Installation\u003c/a>\u003c/li>\n      \u003c/ul>\n    \u003c/nav>\n    \u003csmall>Example footer \u2014 update links for your own site.\u003c/small>\n  \u003c/footer>\n\u003c/section>",
    "keywords": "footer contentinfo navigation about legal links sitemap",
    "source_files": [
      "src/components/layout.css"
    ],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-footer-nav-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003csection aria-labelledby={\"catalog-footer-example-title\"}>{\"\\n  \"}\u003ch3 id={\"catalog-footer-example-title\"}>{\"Documentation\"}\u003c/h3>{\"\\n  \"}\u003cfooter>{\"\\n    \"}\u003cnav aria-label={\"Footer resources\"}>{\"\\n      \"}\u003cul className={\"syn-stack\"}>{\"\\n        \"}\u003cli>\u003ca href={\"guides.html\"}>{\"Guides\"}\u003c/a>\u003c/li>{\"\\n        \"}\u003cli>\u003ca href={\"faq.html\"}>{\"FAQ\"}\u003c/a>\u003c/li>{\"\\n        \"}\u003cli>\u003ca href={\"distribution.html\"}>{\"Installation\"}\u003c/a>\u003c/li>{\"\\n      \"}\u003c/ul>{\"\\n    \"}\u003c/nav>{\"\\n    \"}\u003csmall>{\"Example footer \\u2014 update links for your own site.\"}\u003c/small>{\"\\n  \"}\u003c/footer>{\"\\n\"}\u003c/section>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-pagination-title",
    "title": "Pagination navigation",
    "module": "syntyr.core.css",
    "description": "Numbered navigation with a clearly identified current page; replace demo query URLs with real routes.",
    "html": "\u003cnav class=\"syn-pagination\" aria-label=\"Example result pages\">\n  \u003ca class=\"syn-page-link\" href=\"catalog.html?page=1\" rel=\"prev\">Previous\u003c/a>\n  \u003ca class=\"syn-page-link\" href=\"catalog.html?page=1\">1\u003c/a>\n  \u003cspan class=\"syn-page-link\" aria-current=\"page\">2\u003c/span>\n  \u003ca class=\"syn-page-link\" href=\"catalog.html?page=3\">3\u003c/a>\n  \u003ca class=\"syn-page-link\" href=\"catalog.html?page=3\" rel=\"next\">Next\u003c/a>\n\u003c/nav>",
    "keywords": "pagination pages previous next rel prev next aria-current",
    "source_files": [
      "src/components/patterns.css"
    ],
    "guidance": "Real links and aria-current only for the actual current page.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-pagination-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cnav className={\"syn-pagination\"} aria-label={\"Example result pages\"}>{\"\\n  \"}\u003ca className={\"syn-page-link\"} href={\"catalog.html?page=1\"} rel={\"prev\"}>{\"Previous\"}\u003c/a>{\"\\n  \"}\u003ca className={\"syn-page-link\"} href={\"catalog.html?page=1\"}>{\"1\"}\u003c/a>{\"\\n  \"}\u003cspan className={\"syn-page-link\"} aria-current={\"page\"}>{\"2\"}\u003c/span>{\"\\n  \"}\u003ca className={\"syn-page-link\"} href={\"catalog.html?page=3\"}>{\"3\"}\u003c/a>{\"\\n  \"}\u003ca className={\"syn-page-link\"} href={\"catalog.html?page=3\"} rel={\"next\"}>{\"Next\"}\u003c/a>{\"\\n\"}\u003c/nav>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-contact-title",
    "title": "Contact details",
    "module": "syntyr.core.css",
    "description": "Use address for the nearest article or section contact; sample contacts are placeholders.",
    "html": "\u003csection aria-labelledby=\"catalog-contact-heading\">\n  \u003ch3 id=\"catalog-contact-heading\">Customer support\u003c/h3>\n  \u003caddress>\n    \u003ca href=\"mailto:support@example.com\">support@example.com\u003c/a>\n    \u003cspan aria-hidden=\"true\"> \u00b7 \u003c/span>\n    \u003ca href=\"tel:+12025550123\">+1 (202) 555-0123\u003c/a>\n  \u003c/address>\n  \u003cp>\u003csmall>Replace example.com and the example telephone number.\u003c/small>\u003c/p>\n\u003c/section>",
    "keywords": "contact address email phone support organization details",
    "source_files": [],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-contact-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003csection aria-labelledby={\"catalog-contact-heading\"}>{\"\\n  \"}\u003ch3 id={\"catalog-contact-heading\"}>{\"Customer support\"}\u003c/h3>{\"\\n  \"}\u003caddress>{\"\\n    \"}\u003ca href={\"mailto:support@example.com\"}>{\"support@example.com\"}\u003c/a>{\"\\n    \"}\u003cspan aria-hidden={\"true\"}>{\" \\u00b7 \"}\u003c/span>{\"\\n    \"}\u003ca href={\"tel:+12025550123\"}>{\"+1 (202) 555-0123\"}\u003c/a>{\"\\n  \"}\u003c/address>{\"\\n  \"}\u003cp>\u003csmall>{\"Replace example.com and the example telephone number.\"}\u003c/small>\u003c/p>{\"\\n\"}\u003c/section>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-aside-title",
    "title": "Section and complementary aside",
    "module": "syntyr.core.css",
    "description": "Keep a named content section and related complementary material distinct; sidecar layout is optional.",
    "html": "\u003cdiv class=\"syn-sidecar\">\n  \u003csection aria-labelledby=\"catalog-aside-main-heading\">\n    \u003ch3 id=\"catalog-aside-main-heading\">Project overview\u003c/h3>\n    \u003cp>Core project content belongs in a named section.\u003c/p>\n  \u003c/section>\n  \u003caside aria-labelledby=\"catalog-aside-related-heading\">\n    \u003ch3 id=\"catalog-aside-related-heading\">Related resources\u003c/h3>\n    \u003cul>\u003cli>\u003ca href=\"guides.html\">Read the guides\u003c/a>\u003c/li>\u003c/ul>\n  \u003c/aside>\n\u003c/div>",
    "keywords": "section sidebar complementary related resources aside landmark",
    "source_files": [
      "src/components/layout.css"
    ],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-aside-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-sidecar\"}>{\"\\n  \"}\u003csection aria-labelledby={\"catalog-aside-main-heading\"}>{\"\\n    \"}\u003ch3 id={\"catalog-aside-main-heading\"}>{\"Project overview\"}\u003c/h3>{\"\\n    \"}\u003cp>{\"Core project content belongs in a named section.\"}\u003c/p>{\"\\n  \"}\u003c/section>{\"\\n  \"}\u003caside aria-labelledby={\"catalog-aside-related-heading\"}>{\"\\n    \"}\u003ch3 id={\"catalog-aside-related-heading\"}>{\"Related resources\"}\u003c/h3>{\"\\n    \"}\u003cul>\u003cli>\u003ca href={\"guides.html\"}>{\"Read the guides\"}\u003c/a>\u003c/li>\u003c/ul>{\"\\n  \"}\u003c/aside>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-heading-group-title",
    "title": "Heading group",
    "module": "syntyr.core.css",
    "description": "Group a title and supporting subtitle without inserting fake heading levels.",
    "html": "\u003csection aria-labelledby=\"catalog-hgroup-heading\">\n  \u003chgroup>\n    \u003ch3 id=\"catalog-hgroup-heading\">Product updates\u003c/h3>\n    \u003cp class=\"syn-lede\">New releases, written for people.\u003c/p>\n  \u003c/hgroup>\n  \u003cp>Follow the updates that matter to your team.\u003c/p>\n\u003c/section>",
    "keywords": "hgroup heading title subtitle introduction lede editorial",
    "source_files": [
      "src/components/typography.css"
    ],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-heading-group-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003csection aria-labelledby={\"catalog-hgroup-heading\"}>{\"\\n  \"}\u003chgroup>{\"\\n    \"}\u003ch3 id={\"catalog-hgroup-heading\"}>{\"Product updates\"}\u003c/h3>{\"\\n    \"}\u003cp className={\"syn-lede\"}>{\"New releases, written for people.\"}\u003c/p>{\"\\n  \"}\u003c/hgroup>{\"\\n  \"}\u003cp>{\"Follow the updates that matter to your team.\"}\u003c/p>{\"\\n\"}\u003c/section>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-event-agenda-title",
    "title": "Event agenda",
    "module": "syntyr.core.css",
    "description": "Machine-readable times in an ordered agenda; the display time zone is explicit.",
    "html": "\u003csection aria-labelledby=\"catalog-agenda-heading\">\n  \u003ch3 id=\"catalog-agenda-heading\">Workshop schedule\u003c/h3>\n  \u003col class=\"syn-stack\">\n    \u003cli>\u003ctime datetime=\"2026-12-03T09:00:00-03:00\">09:00 BRT\u003c/time> \u2014 Welcome\u003c/li>\n    \u003cli>\u003ctime datetime=\"2026-12-03T10:30:00-03:00\">10:30 BRT\u003c/time> \u2014 Hands-on session\u003c/li>\n    \u003cli>\u003ctime datetime=\"2026-12-03T12:00:00-03:00\">12:00 BRT\u003c/time> \u2014 Questions\u003c/li>\n  \u003c/ol>\n\u003c/section>",
    "keywords": "agenda schedule event time datetime ordered list sessions",
    "source_files": [
      "src/components/layout.css"
    ],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-event-agenda-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003csection aria-labelledby={\"catalog-agenda-heading\"}>{\"\\n  \"}\u003ch3 id={\"catalog-agenda-heading\"}>{\"Workshop schedule\"}\u003c/h3>{\"\\n  \"}\u003col className={\"syn-stack\"}>{\"\\n    \"}\u003cli>\u003ctime dateTime={\"2026-12-03T09:00:00-03:00\"}>{\"09:00 BRT\"}\u003c/time>{\" \\u2014 Welcome\"}\u003c/li>{\"\\n    \"}\u003cli>\u003ctime dateTime={\"2026-12-03T10:30:00-03:00\"}>{\"10:30 BRT\"}\u003c/time>{\" \\u2014 Hands-on session\"}\u003c/li>{\"\\n    \"}\u003cli>\u003ctime dateTime={\"2026-12-03T12:00:00-03:00\"}>{\"12:00 BRT\"}\u003c/time>{\" \\u2014 Questions\"}\u003c/li>{\"\\n  \"}\u003c/ol>{\"\\n\"}\u003c/section>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-table-totals-title",
    "title": "Table with totals",
    "module": "syntyr.core.css",
    "description": "Use caption, scoped column headings and a real table footer for aggregated values.",
    "html": "\u003cdiv class=\"syn-table-wrap\">\n  \u003ctable class=\"syn-table\">\n    \u003ccaption>Illustrative monthly orders\u003c/caption>\n    \u003cthead>\u003ctr>\u003cth scope=\"col\">Month\u003c/th>\u003cth scope=\"col\">Orders\u003c/th>\u003c/tr>\u003c/thead>\n    \u003ctbody>\n      \u003ctr>\u003cth scope=\"row\">January\u003c/th>\u003ctd>12\u003c/td>\u003c/tr>\n      \u003ctr>\u003cth scope=\"row\">February\u003c/th>\u003ctd>18\u003c/td>\u003c/tr>\n    \u003c/tbody>\n    \u003ctfoot>\u003ctr>\u003cth scope=\"row\">Total\u003c/th>\u003ctd>30\u003c/td>\u003c/tr>\u003c/tfoot>\n  \u003c/table>\n\u003c/div>",
    "keywords": "table caption summary tfoot total column scope numeric",
    "source_files": [
      "src/components/data.css"
    ],
    "guidance": "Use proper headers, captions and scroll containers.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-table-totals-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv className={\"syn-table-wrap\"}>{\"\\n  \"}\u003ctable className={\"syn-table\"}>{\"\\n    \"}\u003ccaption>{\"Illustrative monthly orders\"}\u003c/caption>{\"\\n    \"}\u003cthead>\u003ctr>\u003cth scope={\"col\"}>{\"Month\"}\u003c/th>\u003cth scope={\"col\"}>{\"Orders\"}\u003c/th>\u003c/tr>\u003c/thead>{\"\\n    \"}\u003ctbody>{\"\\n      \"}\u003ctr>\u003cth scope={\"row\"}>{\"January\"}\u003c/th>\u003ctd>{\"12\"}\u003c/td>\u003c/tr>{\"\\n      \"}\u003ctr>\u003cth scope={\"row\"}>{\"February\"}\u003c/th>\u003ctd>{\"18\"}\u003c/td>\u003c/tr>{\"\\n    \"}\u003c/tbody>{\"\\n    \"}\u003ctfoot>\u003ctr>\u003cth scope={\"row\"}>{\"Total\"}\u003c/th>\u003ctd>{\"30\"}\u003c/td>\u003c/tr>\u003c/tfoot>{\"\\n  \"}\u003c/table>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-revisions-title",
    "title": "Revisions and abbreviations",
    "module": "syntyr.core.css",
    "description": "Give abbreviations definitions and mark edits with native insertion and deletion elements.",
    "html": "\u003csection aria-labelledby=\"catalog-revisions-heading\">\n  \u003ch3 id=\"catalog-revisions-heading\">Release terminology\u003c/h3>\n  \u003cp>\u003cabbr title=\"Application programming interface\">API\u003c/abbr> is the public contract.\u003c/p>\n  \u003cp>\u003cdfn>Progressive enhancement\u003c/dfn> keeps core content usable without scripts.\u003c/p>\n  \u003cp>Plan: \u003cdel datetime=\"2026-11-20\">Ship a prototype\u003c/del>\n     \u003cins datetime=\"2026-11-22\">Ship a tested component\u003c/ins>.\u003c/p>\n\u003c/section>",
    "keywords": "abbreviation definition edit insert delete ins del dfn datetime revisions",
    "source_files": [],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-revisions-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003csection aria-labelledby={\"catalog-revisions-heading\"}>{\"\\n  \"}\u003ch3 id={\"catalog-revisions-heading\"}>{\"Release terminology\"}\u003c/h3>{\"\\n  \"}\u003cp>\u003cabbr title={\"Application programming interface\"}>{\"API\"}\u003c/abbr>{\" is the public contract.\"}\u003c/p>{\"\\n  \"}\u003cp>\u003cdfn>{\"Progressive enhancement\"}\u003c/dfn>{\" keeps core content usable without scripts.\"}\u003c/p>{\"\\n  \"}\u003cp>{\"Plan: \"}\u003cdel dateTime={\"2026-11-20\"}>{\"Ship a prototype\"}\u003c/del>{\"\\n     \"}\u003cins dateTime={\"2026-11-22\"}>{\"Ship a tested component\"}\u003c/ins>{\".\"}\u003c/p>{\"\\n\"}\u003c/section>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-form-help-title",
    "title": "Form help and validation",
    "module": "syntyr.core.css",
    "description": "Built-in constraint validation with a visible description; adapt the example GET endpoint.",
    "html": "\u003cform class=\"syn-form\" action=\"catalog.html\" method=\"get\">\n  \u003clabel class=\"syn-label\" for=\"catalog-results-limit\">Maximum results\u003c/label>\n  \u003cinput class=\"syn-input\" id=\"catalog-results-limit\" name=\"limit\"\n         type=\"number\" min=\"1\" max=\"50\" value=\"10\" required\n         aria-describedby=\"catalog-validation-help\">\n  \u003cp class=\"syn-help\" id=\"catalog-validation-help\">Choose a number from 1 to 50.\u003c/p>\n  \u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Apply limit\u003c/button>\n\u003c/form>",
    "keywords": "form validation help required number range aria-describedby label",
    "source_files": [
      "src/components/buttons.css",
      "src/components/forms.css"
    ],
    "guidance": "Real handlers and field validation belong to the application.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-form-help-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cform className={\"syn-form\"} action={\"catalog.html\"} method={\"get\"}>{\"\\n  \"}\u003clabel className={\"syn-label\"} htmlFor={\"catalog-results-limit\"}>{\"Maximum results\"}\u003c/label>{\"\\n  \"}\u003cinput className={\"syn-input\"} id={\"catalog-results-limit\"} name={\"limit\"} type={\"number\"} min={\"1\"} max={\"50\"} defaultValue={\"10\"} required={true} aria-describedby={\"catalog-validation-help\"} />{\"\\n  \"}\u003cp className={\"syn-help\"} id={\"catalog-validation-help\"}>{\"Choose a number from 1 to 50.\"}\u003c/p>{\"\\n  \"}\u003cbutton className={\"syn-button syn-button--primary\"} type={\"submit\"}>{\"Apply limit\"}\u003c/button>{\"\\n\"}\u003c/form>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-skip-link-title",
    "title": "Skip navigation link",
    "module": "syntyr.core.css",
    "description": "A working skip link moves to real content in the same example.",
    "html": "\u003cdiv>\n  \u003ca class=\"syn-button\" href=\"#catalog-skip-destination\">Skip to example content\u003c/a>\n  \u003cnav aria-label=\"Example introductory links\">\u003ca href=\"guides.html\">Browse guides\u003c/a>\u003c/nav>\n  \u003csection id=\"catalog-skip-destination\" tabindex=\"-1\" aria-labelledby=\"catalog-skip-heading\">\n    \u003ch3 id=\"catalog-skip-heading\">Example main content\u003c/h3>\n    \u003cp>Use a matching target ID in your application.\u003c/p>\n  \u003c/section>\n\u003c/div>",
    "keywords": "skip content anchor keyboard accessible",
    "source_files": [
      "src/components/buttons.css"
    ],
    "guidance": "Use button for actions and a for navigation. ARIA states describe real application state.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-skip-link-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003cdiv>{\"\\n  \"}\u003ca className={\"syn-button\"} href={\"#catalog-skip-destination\"}>{\"Skip to example content\"}\u003c/a>{\"\\n  \"}\u003cnav aria-label={\"Example introductory links\"}>\u003ca href={\"guides.html\"}>{\"Browse guides\"}\u003c/a>\u003c/nav>{\"\\n  \"}\u003csection id={\"catalog-skip-destination\"} tabIndex={-1} aria-labelledby={\"catalog-skip-heading\"}>{\"\\n    \"}\u003ch3 id={\"catalog-skip-heading\"}>{\"Example main content\"}\u003c/h3>{\"\\n    \"}\u003cp>{\"Use a matching target ID in your application.\"}\u003c/p>{\"\\n  \"}\u003c/section>{\"\\n\"}\u003c/div>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-status-list-title",
    "title": "Status indicator list",
    "module": "syntyr.core.css",
    "description": "Use textual status labels that stay understandable without color.",
    "html": "\u003csection aria-labelledby=\"catalog-status-heading\">\n  \u003ch3 id=\"catalog-status-heading\">Workflow status\u003c/h3>\n  \u003cul class=\"syn-stack\">\n    \u003cli>\u003cspan class=\"syn-badge\">Ready\u003c/span> \u00b7 Draft reviewed\u003c/li>\n    \u003cli>\u003cspan class=\"syn-badge\">Pending\u003c/span> \u00b7 Awaiting approval\u003c/li>\n    \u003cli>\u003cspan class=\"syn-badge\">Needs attention\u003c/span> \u00b7 Missing document\u003c/li>\n  \u003c/ul>\n\u003c/section>",
    "keywords": "status list badges semantic state text",
    "source_files": [
      "src/components/layout.css",
      "src/components/typography.css"
    ],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-status-list-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003csection aria-labelledby={\"catalog-status-heading\"}>{\"\\n  \"}\u003ch3 id={\"catalog-status-heading\"}>{\"Workflow status\"}\u003c/h3>{\"\\n  \"}\u003cul className={\"syn-stack\"}>{\"\\n    \"}\u003cli>\u003cspan className={\"syn-badge\"}>{\"Ready\"}\u003c/span>{\" \\u00b7 Draft reviewed\"}\u003c/li>{\"\\n    \"}\u003cli>\u003cspan className={\"syn-badge\"}>{\"Pending\"}\u003c/span>{\" \\u00b7 Awaiting approval\"}\u003c/li>{\"\\n    \"}\u003cli>\u003cspan className={\"syn-badge\"}>{\"Needs attention\"}\u003c/span>{\" \\u00b7 Missing document\"}\u003c/li>{\"\\n  \"}\u003c/ul>{\"\\n\"}\u003c/section>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-activity-entry-title",
    "title": "Activity timeline",
    "module": "syntyr.core.css",
    "description": "Use an ordered list with machine-readable timestamps for an activity feed.",
    "html": "\u003csection aria-labelledby=\"catalog-activity-heading\">\n  \u003ch3 id=\"catalog-activity-heading\">Recent activity\u003c/h3>\n  \u003col class=\"syn-stack\">\n    \u003cli>\u003ctime datetime=\"2026-11-22T10:00:00Z\">Nov 22, 10:00 UTC\u003c/time> \u2014 Draft updated\u003c/li>\n    \u003cli>\u003ctime datetime=\"2026-11-21T15:30:00Z\">Nov 21, 15:30 UTC\u003c/time> \u2014 Review requested\u003c/li>\n  \u003c/ol>\n\u003c/section>",
    "keywords": "activity timeline events ordered time feed",
    "source_files": [
      "src/components/layout.css"
    ],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-activity-entry-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003csection aria-labelledby={\"catalog-activity-heading\"}>{\"\\n  \"}\u003ch3 id={\"catalog-activity-heading\"}>{\"Recent activity\"}\u003c/h3>{\"\\n  \"}\u003col className={\"syn-stack\"}>{\"\\n    \"}\u003cli>\u003ctime dateTime={\"2026-11-22T10:00:00Z\"}>{\"Nov 22, 10:00 UTC\"}\u003c/time>{\" \\u2014 Draft updated\"}\u003c/li>{\"\\n    \"}\u003cli>\u003ctime dateTime={\"2026-11-21T15:30:00Z\"}>{\"Nov 21, 15:30 UTC\"}\u003c/time>{\" \\u2014 Review requested\"}\u003c/li>{\"\\n  \"}\u003c/ol>{\"\\n\"}\u003c/section>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-property-list-title",
    "title": "Key-value details",
    "module": "syntyr.core.css",
    "description": "A definition list for record attributes, not a faux two-column table.",
    "html": "\u003csection aria-labelledby=\"catalog-property-heading\">\n  \u003ch3 id=\"catalog-property-heading\">Record details\u003c/h3>\n  \u003cdl>\n    \u003cdt>Status\u003c/dt>\u003cdd>Active\u003c/dd>\n    \u003cdt>Plan\u003c/dt>\u003cdd>Starter\u003c/dd>\n    \u003cdt>Updated\u003c/dt>\u003cdd>\u003ctime datetime=\"2026-11-22\">November 22, 2026\u003c/time>\u003c/dd>\n  \u003c/dl>\n\u003c/section>",
    "keywords": "property key value details description list metadata",
    "source_files": [],
    "guidance": "See the component API reference for compatible classes and CSS modules.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-property-list-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003csection aria-labelledby={\"catalog-property-heading\"}>{\"\\n  \"}\u003ch3 id={\"catalog-property-heading\"}>{\"Record details\"}\u003c/h3>{\"\\n  \"}\u003cdl>{\"\\n    \"}\u003cdt>{\"Status\"}\u003c/dt>\u003cdd>{\"Active\"}\u003c/dd>{\"\\n    \"}\u003cdt>{\"Plan\"}\u003c/dt>\u003cdd>{\"Starter\"}\u003c/dd>{\"\\n    \"}\u003cdt>{\"Updated\"}\u003c/dt>\u003cdd>\u003ctime dateTime={\"2026-11-22\"}>{\"November 22, 2026\"}\u003c/time>\u003c/dd>{\"\\n  \"}\u003c/dl>{\"\\n\"}\u003c/section>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-link-card-title",
    "title": "Linked resource card",
    "module": "syntyr.core.css",
    "description": "A card with one real destination and a meaningful accessible link name.",
    "html": "\u003carticle class=\"syn-panel\">\n  \u003cp class=\"syn-eyebrow\">DOCUMENTATION\u003c/p>\n  \u003ch3 class=\"syn-heading\">\u003ca href=\"guides.html\">Getting started guides\u003c/a>\u003c/h3>\n  \u003cp>Find practical examples for integrating native HTML and Syntyr CSS.\u003c/p>\n\u003c/article>",
    "keywords": "resource article card link description",
    "source_files": [
      "src/components/layout.css",
      "src/components/typography.css"
    ],
    "guidance": "Choose native headings and accessible labels.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-link-card-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003carticle className={\"syn-panel\"}>{\"\\n  \"}\u003cp className={\"syn-eyebrow\"}>{\"DOCUMENTATION\"}\u003c/p>{\"\\n  \"}\u003ch3 className={\"syn-heading\"}>\u003ca href={\"guides.html\"}>{\"Getting started guides\"}\u003c/a>\u003c/h3>{\"\\n  \"}\u003cp>{\"Find practical examples for integrating native HTML and Syntyr CSS.\"}\u003c/p>{\"\\n\"}\u003c/article>\u003c/>;\n}\n"
  },
  {
    "id": "catalog-section-actions-title",
    "title": "Section header with actions",
    "module": "syntyr.core.css",
    "description": "A labeled section with actions kept in normal document order.",
    "html": "\u003csection aria-labelledby=\"catalog-action-section-heading\">\n  \u003cheader class=\"syn-inline\">\n    \u003ch3 id=\"catalog-action-section-heading\">Workspace overview\u003c/h3>\n    \u003ca class=\"syn-button syn-button--outline\" href=\"guides.html\">View guides\u003c/a>\n  \u003c/header>\n  \u003cp>Place supporting content after the section heading.\u003c/p>\n\u003c/section>",
    "keywords": "section header toolbar actions links responsive",
    "source_files": [
      "src/components/buttons.css",
      "src/components/layout.css"
    ],
    "guidance": "Use button for actions and a for navigation. ARIA states describe real application state.",
    "tsx": "// MIT public source candidate 0.3.0-alpha.5: catalog-section-actions-title\n// Load local stylesheets in order: syntyr.core.css\n// Host owns assets, destinations, IDs, native form actions and optional behavior.\nexport default function CatalogExample() {\n  return \u003c>\u003csection aria-labelledby={\"catalog-action-section-heading\"}>{\"\\n  \"}\u003cheader className={\"syn-inline\"}>{\"\\n    \"}\u003ch3 id={\"catalog-action-section-heading\"}>{\"Workspace overview\"}\u003c/h3>{\"\\n    \"}\u003ca className={\"syn-button syn-button--outline\"} href={\"guides.html\"}>{\"View guides\"}\u003c/a>{\"\\n  \"}\u003c/header>{\"\\n  \"}\u003cp>{\"Place supporting content after the section heading.\"}\u003c/p>{\"\\n\"}\u003c/section>\u003c/>;\n}\n"
  },
  {
    "id": "block-hero-product",
    "title": "Product launch hero",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "A concise product introduction with real calls to action.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-hero-product\">\n  \u003cdiv class=\"syn-site-hero\">\n    \u003cp class=\"syn-eyebrow\">ANALYTICS / WITHOUT FRICTION\u003c/p>\n    \u003ch2 id=\"syn-hero-product\" class=\"syn-site-heading\">Understand your product. \u003cstrong>Act with confidence.\u003c/strong>\u003c/h2>\n    \u003cp class=\"syn-lede\">One clear workspace for teams tracking what matters.\u003c/p>\n    \u003cdiv class=\"syn-actions\">\n      \u003ca class=\"syn-button syn-button--primary\" href=\"/start\">Start free\u003c/a>\n      \u003ca class=\"syn-button syn-button--outline\" href=\"/demo\">Explore demo\u003c/a>\n    \u003c/div>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Product launch hero A concise product introduction with real calls to action. hero landing product",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-hero-security",
    "title": "Security-first hero",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "A restrained security product hero with an explicit trust message.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-hero-security\">\n  \u003cdiv class=\"syn-site-hero\">\n    \u003cspan class=\"syn-badge\">SECURITY BY DESIGN\u003c/span>\n    \u003ch2 id=\"syn-hero-security\" class=\"syn-site-heading\">Ship fast. \u003cstrong>Stay in control.\u003c/strong>\u003c/h2>\n    \u003cp class=\"syn-lede\">Deploy reliable software without trading away visibility or ownership.\u003c/p>\n    \u003cdiv class=\"syn-actions\">\u003ca class=\"syn-button syn-button--primary\" href=\"/docs\">Read the docs\u003c/a>\u003c/div>\n    \u003cp class=\"syn-caption\">Self-hosting and access controls are supplied by your application, not by CSS.\u003c/p>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Security-first hero A restrained security product hero with an explicit trust message. security hero saas",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-feature-grid",
    "title": "Three-feature grid",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Responsive feature cards based on a fluid CSS grid.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-feature-heading\">\n  \u003ch2 id=\"syn-feature-heading\" class=\"syn-heading\">Everything in one place\u003c/h2>\n  \u003cdiv class=\"syn-feature-grid\">\n    \u003carticle class=\"syn-feature-card\">\u003ch3>Bring your data\u003c/h3>\u003cp>Connect the tools your team already uses.\u003c/p>\u003c/article>\n    \u003carticle class=\"syn-feature-card\">\u003ch3>See what changed\u003c/h3>\u003cp>Inspect the activity behind each decision.\u003c/p>\u003c/article>\n    \u003carticle class=\"syn-feature-card\">\u003ch3>Keep moving\u003c/h3>\u003cp>Turn insights into actionable workflows.\u003c/p>\u003c/article>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Three-feature grid Responsive feature cards based on a fluid CSS grid. features cards grid",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-feature-checklist",
    "title": "Benefits checklist",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "A short benefits section with native list semantics.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-checklist-heading\">\n  \u003cdiv class=\"syn-panel\">\n    \u003cp class=\"syn-eyebrow\">WHY TEAMS SWITCH\u003c/p>\n    \u003ch2 id=\"syn-checklist-heading\" class=\"syn-heading\">A more deliberate workflow\u003c/h2>\n    \u003cul class=\"syn-feature-list\">\n      \u003cli>Centralize critical information.\u003c/li>\n      \u003cli>Track work from request through delivery.\u003c/li>\n      \u003cli>Export data whenever you need it.\u003c/li>\n    \u003c/ul>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Benefits checklist A short benefits section with native list semantics. benefits features list",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-pricing-trio",
    "title": "Three-tier pricing",
    "module": "syntyr.core.css",
    "description": "Three responsive pricing cards with a featured plan.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-pricing-heading\">\n  \u003ch2 id=\"syn-pricing-heading\" class=\"syn-heading\">Plans that scale\u003c/h2>\n  \u003cdiv class=\"syn-pricing\">\n    \u003carticle class=\"syn-price-card\">\u003ch3>Solo\u003c/h3>\u003cp class=\"syn-price-value\">$19 \u003csmall>/ mo\u003c/small>\u003c/p>\u003cul class=\"syn-feature-list\">\u003cli>One workspace\u003c/li>\u003cli>Essential reports\u003c/li>\u003c/ul>\u003ca class=\"syn-button\" href=\"/checkout/solo\">Choose Solo\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-price-card\" data-syn-featured>\u003ch3>Team\u003c/h3>\u003cp class=\"syn-price-value\">$49 \u003csmall>/ mo\u003c/small>\u003c/p>\u003cul class=\"syn-feature-list\">\u003cli>Unlimited workspaces\u003c/li>\u003cli>Team permissions\u003c/li>\u003c/ul>\u003ca class=\"syn-button syn-button--primary\" href=\"/checkout/team\">Choose Team\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-price-card\">\u003ch3>Scale\u003c/h3>\u003cp class=\"syn-price-value\">Custom\u003c/p>\u003cul class=\"syn-feature-list\">\u003cli>Advanced controls\u003c/li>\u003cli>Assisted onboarding\u003c/li>\u003c/ul>\u003ca class=\"syn-button\" href=\"/contact\">Contact sales\u003c/a>\u003c/article>\n  \u003c/div>\n  \u003cp class=\"syn-caption\">Example prices only; replace plan data and checkout routes.\u003c/p>\n\u003c/section>",
    "keywords": "Three-tier pricing Three responsive pricing cards with a featured plan. pricing plans conversion",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-testimonial",
    "title": "Customer testimonial",
    "module": "syntyr.core.css",
    "description": "Readable social proof with explicit quotation attribution.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-label=\"Customer testimonial\">\n  \u003cfigure class=\"syn-panel\">\n    \u003cblockquote>\u003cp class=\"syn-lede\">\u201cOur team finally has a shared view of the work that matters.\u201d\u003c/p>\u003c/blockquote>\n    \u003cfigcaption class=\"syn-muted\">Illustrative quote \u2014 replace with permission-based customer feedback.\u003c/figcaption>\n  \u003c/figure>\n\u003c/section>",
    "keywords": "Customer testimonial Readable social proof with explicit quotation attribution. testimonial quote trust",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-faq",
    "title": "Frequently asked questions",
    "module": "syntyr.core.css",
    "description": "Keyboard-accessible native disclosures without a script.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-faq-heading\">\n  \u003ch2 id=\"syn-faq-heading\" class=\"syn-heading\">Frequently asked questions\u003c/h2>\n  \u003cdetails class=\"syn-details\">\u003csummary>Can I use my own hosting?\u003c/summary>\u003cp>Yes. This example is plain HTML and CSS.\u003c/p>\u003c/details>\n  \u003cdetails class=\"syn-details\">\u003csummary>Do I need JavaScript?\u003c/summary>\u003cp>Not for this native disclosure interface.\u003c/p>\u003c/details>\n  \u003cdetails class=\"syn-details\">\u003csummary>Can I customize the theme?\u003c/summary>\u003cp>Override the documented CSS custom properties.\u003c/p>\u003c/details>\n\u003c/section>",
    "keywords": "Frequently asked questions Keyboard-accessible native disclosures without a script. faq questions disclosure",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/overlays.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-cta-band",
    "title": "Call-to-action band",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "A compact conversion section with clear hierarchy.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-cta-heading\">\n  \u003cdiv class=\"syn-cta-band\">\n    \u003cdiv>\u003ch2 id=\"syn-cta-heading\" class=\"syn-heading\">Ready to explore?\u003c/h2>\u003cp>Start with a workflow that works for your team.\u003c/p>\u003c/div>\n    \u003ca class=\"syn-button syn-button--primary\" href=\"/contact\">Talk to us\u003c/a>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Call-to-action band A compact conversion section with clear hierarchy. cta conversion contact",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-metric-overview",
    "title": "KPI overview",
    "module": "syntyr.core.css",
    "description": "Container-aware operational metrics with text labels.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-kpi-heading\">\n  \u003ch2 id=\"syn-kpi-heading\" class=\"syn-heading\">Operations snapshot\u003c/h2>\n  \u003cdiv class=\"syn-stats\">\n    \u003carticle class=\"syn-stat\">\u003cp class=\"syn-stat-label\">Active accounts\u003c/p>\u003cp class=\"syn-stat-value\">1,284\u003c/p>\u003c/article>\n    \u003carticle class=\"syn-stat\">\u003cp class=\"syn-stat-label\">Open requests\u003c/p>\u003cp class=\"syn-stat-value\">38\u003c/p>\u003c/article>\n    \u003carticle class=\"syn-stat\">\u003cp class=\"syn-stat-label\">Completion\u003c/p>\u003cp class=\"syn-stat-value\">94%\u003c/p>\u003c/article>\n  \u003c/div>\n\u003c/section>",
    "keywords": "KPI overview Container-aware operational metrics with text labels. dashboard kpi metrics",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-activity-feed",
    "title": "Recent activity",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "A compact activity feed in a reusable application card.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-activity-heading\">\n  \u003cdiv class=\"syn-app-card\">\n    \u003cheader class=\"syn-app-card-header\">\u003ch2 id=\"syn-activity-heading\" class=\"syn-heading\">Recent activity\u003c/h2>\u003cspan class=\"syn-badge\">Today\u003c/span>\u003c/header>\n    \u003col class=\"syn-activity-list\">\n      \u003cli>\u003cspan>Report prepared\u003c/span>\u003ctime datetime=\"2026-11-15T10:30:00\">10:30\u003c/time>\u003c/li>\n      \u003cli>\u003cspan>New workspace added\u003c/span>\u003ctime datetime=\"2026-11-15T09:15:00\">09:15\u003c/time>\u003c/li>\n      \u003cli>\u003cspan>Settings reviewed\u003c/span>\u003ctime datetime=\"2026-11-15T08:00:00\">08:00\u003c/time>\u003c/li>\n    \u003c/ol>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Recent activity A compact activity feed in a reusable application card. activity feed application",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-data-table",
    "title": "Records table",
    "module": "syntyr.core.css",
    "description": "Semantic, scrollable table with caption and column scopes.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-table-heading\">\n  \u003ch2 id=\"syn-table-heading\" class=\"syn-heading\">Active requests\u003c/h2>\n  \u003cdiv class=\"syn-table-wrap\">\n    \u003ctable class=\"syn-table\">\n      \u003ccaption>Illustrative requests and their current state\u003c/caption>\n      \u003cthead>\u003ctr>\u003cth scope=\"col\">Request\u003c/th>\u003cth scope=\"col\">Owner\u003c/th>\u003cth scope=\"col\">Status\u003c/th>\u003c/tr>\u003c/thead>\n      \u003ctbody>\n        \u003ctr>\u003cth scope=\"row\">REQ-103\u003c/th>\u003ctd>Alex\u003c/td>\u003ctd>\u003cspan class=\"syn-status syn-status--success\">Ready\u003c/span>\u003c/td>\u003c/tr>\n        \u003ctr>\u003cth scope=\"row\">REQ-104\u003c/th>\u003ctd>Casey\u003c/td>\u003ctd>\u003cspan class=\"syn-status syn-status--warning\">Review\u003c/span>\u003c/td>\u003c/tr>\n      \u003c/tbody>\n    \u003c/table>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Records table Semantic, scrollable table with caption and column scopes. table records report",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/data.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-filter-toolbar",
    "title": "Search and filter form",
    "module": "syntyr.core.css",
    "description": "Server-ready GET filters that preserve native form semantics.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-filter-heading\">\n  \u003ch2 id=\"syn-filter-heading\" class=\"syn-heading\">Find a request\u003c/h2>\n  \u003cform class=\"syn-panel syn-form\" method=\"get\" action=\"/requests\">\n    \u003clabel class=\"syn-label\" for=\"syn-block-query\">Search by name\u003c/label>\n    \u003cinput class=\"syn-input\" id=\"syn-block-query\" name=\"query\" type=\"search\" placeholder=\"Search requests\">\n    \u003clabel class=\"syn-label\" for=\"syn-block-status\">Status\u003c/label>\n    \u003cselect class=\"syn-select\" id=\"syn-block-status\" name=\"status\">\n      \u003coption value=\"\">All statuses\u003c/option>\u003coption value=\"open\">Open\u003c/option>\u003coption value=\"closed\">Closed\u003c/option>\n    \u003c/select>\n    \u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Apply filters\u003c/button>\n  \u003c/form>\n\u003c/section>",
    "keywords": "Search and filter form Server-ready GET filters that preserve native form semantics. search filter form",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-settings-form",
    "title": "Account settings",
    "module": "syntyr.core.css",
    "description": "Labeled settings form for server-backed applications.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-settings-heading\">\n  \u003ch2 id=\"syn-settings-heading\" class=\"syn-heading\">Workspace settings\u003c/h2>\n  \u003cform class=\"syn-panel syn-form\" method=\"post\" action=\"/settings\">\n    \u003clabel class=\"syn-label\" for=\"syn-block-name\">Workspace name\u003c/label>\n    \u003cinput class=\"syn-input\" id=\"syn-block-name\" name=\"name\" autocomplete=\"organization\" value=\"Northstar Operations\" required>\n    \u003clabel class=\"syn-label\" for=\"syn-block-timezone\">Timezone\u003c/label>\n    \u003cselect class=\"syn-select\" id=\"syn-block-timezone\" name=\"timezone\">\u003coption value=\"UTC\">UTC\u003c/option>\u003coption value=\"America/Sao_Paulo\">Bras\u00edlia\u003c/option>\u003c/select>\n    \u003cp class=\"syn-help\">Connect your actual validation, CSRF protection and persistence.\u003c/p>\n    \u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Save settings\u003c/button>\n  \u003c/form>\n\u003c/section>",
    "keywords": "Account settings Labeled settings form for server-backed applications. settings account form",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-team-directory",
    "title": "Team directory",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Simple list of people and roles with descriptive content.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-team-heading\">\n  \u003cdiv class=\"syn-app-card\">\n    \u003cheader class=\"syn-app-card-header\">\u003ch2 id=\"syn-team-heading\" class=\"syn-heading\">Team members\u003c/h2>\u003cspan class=\"syn-badge\">3 members\u003c/span>\u003c/header>\n    \u003cul class=\"syn-activity-list\">\n      \u003cli>\u003cstrong>Alex Kim\u003c/strong>\u003cspan class=\"syn-muted\">Owner\u003c/span>\u003c/li>\n      \u003cli>\u003cstrong>Sam Lee\u003c/strong>\u003cspan class=\"syn-muted\">Editor\u003c/span>\u003c/li>\n      \u003cli>\u003cstrong>Casey Rivera\u003c/strong>\u003cspan class=\"syn-muted\">Viewer\u003c/span>\u003c/li>\n    \u003c/ul>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Team directory Simple list of people and roles with descriptive content. team permissions people",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-billing-summary",
    "title": "Billing summary",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "A compact, readable subscription overview.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-billing-heading\">\n  \u003carticle class=\"syn-app-card\">\n    \u003cheader class=\"syn-app-card-header\">\u003ch2 id=\"syn-billing-heading\" class=\"syn-heading\">Subscription\u003c/h2>\u003cspan class=\"syn-status syn-status--success\">Active\u003c/span>\u003c/header>\n    \u003cp class=\"syn-eyebrow\">TEAM PLAN\u003c/p>\n    \u003cp class=\"syn-metric\">$49 \u003cspan class=\"syn-caption\">/ month\u003c/span>\u003c/p>\n    \u003cp class=\"syn-muted\">Next illustrative invoice: December 1, 2026.\u003c/p>\n    \u003ca href=\"/billing\" class=\"syn-button\">Manage billing\u003c/a>\n  \u003c/article>\n\u003c/section>",
    "keywords": "Billing summary A compact, readable subscription overview. billing subscription invoice",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/data.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-onboarding-steps",
    "title": "Onboarding checklist",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "A short onboarding progression conveyed without color-only state.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-onboarding-heading\">\n  \u003cdiv class=\"syn-panel\">\n    \u003ch2 id=\"syn-onboarding-heading\" class=\"syn-heading\">Complete your setup\u003c/h2>\n    \u003col class=\"syn-activity-list\">\n      \u003cli>\u003cspan>1. Create your workspace\u003c/span>\u003cspan class=\"syn-status syn-status--success\">Done\u003c/span>\u003c/li>\n      \u003cli>\u003cspan>2. Invite teammates\u003c/span>\u003cspan class=\"syn-status syn-status--warning\">Next\u003c/span>\u003c/li>\n      \u003cli>\u003cspan>3. Connect a data source\u003c/span>\u003cspan class=\"syn-muted\">Not started\u003c/span>\u003c/li>\n    \u003c/ol>\n    \u003ca href=\"/onboarding\" class=\"syn-button syn-button--primary\">Continue setup\u003c/a>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Onboarding checklist A short onboarding progression conveyed without color-only state. onboarding checklist setup",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/data.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-terminal-session",
    "title": "Terminal output",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "A static terminal presentation, not an interactive shell.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-terminal-heading\">\n  \u003ch2 id=\"syn-terminal-heading\" class=\"syn-heading\">Deploy preview\u003c/h2>\n  \u003cdiv class=\"syn-terminal\" role=\"group\" aria-label=\"Illustrative deployment output\">\n    \u003cdiv class=\"syn-terminal-bar\">\u003cspan class=\"syn-terminal-title\">deploy.log\u003c/span>\u003cspan>EXIT 0\u003c/span>\u003c/div>\n    \u003cpre class=\"syn-terminal-body\">\u003ccode>\u003cspan class=\"syn-terminal-prompt\">$\u003c/span> \u003cspan class=\"syn-terminal-command\">deploy --preview\u003c/span>\n\u003cspan class=\"syn-terminal-success\">\u2713 Build completed\u003c/span>\n\u003cspan class=\"syn-terminal-success\">\u2713 Static assets verified\u003c/span>\n\u003cspan class=\"syn-terminal-muted\">Preview is ready\u003c/span>\u003c/code>\u003c/pre>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Terminal output A static terminal presentation, not an interactive shell. terminal developer cli",
    "kind": "block",
    "category": "Technical",
    "source_files": [
      "src/base.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-incident-notice",
    "title": "Service incident notice",
    "module": "syntyr.core.css",
    "description": "Status notice with actionable text and honest semantics.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-incident-heading\">\n  \u003cdiv class=\"syn-alert syn-alert--danger\">\n    \u003ch2 id=\"syn-incident-heading\" class=\"syn-heading\">Degraded API performance\u003c/h2>\n    \u003cp>Some requests may be delayed. Engineers are investigating and will post updates.\u003c/p>\n    \u003ca href=\"/status\">View status history\u003c/a>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Service incident notice Status notice with actionable text and honest semantics. incident status alert",
    "kind": "block",
    "category": "Technical",
    "source_files": [
      "src/base.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-telemetry-status",
    "title": "Telemetry panel",
    "module": "syntyr.core.css",
    "description": "Readable service status with native progress indicators.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-telemetry-heading\">\n  \u003cdiv class=\"syn-panel\">\n    \u003cp class=\"syn-eyebrow\">SYSTEM TELEMETRY\u003c/p>\n    \u003ch2 id=\"syn-telemetry-heading\" class=\"syn-heading\">Cluster health\u003c/h2>\n    \u003clabel class=\"syn-label\" for=\"syn-block-uptime\">Requests completed \u2014 96%\u003c/label>\n    \u003cprogress class=\"syn-meter\" id=\"syn-block-uptime\" value=\"96\" max=\"100\">96%\u003c/progress>\n    \u003cp class=\"syn-caption\">Illustrative values; connect to real monitoring data.\u003c/p>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Telemetry panel Readable service status with native progress indicators. telemetry health progress",
    "kind": "block",
    "category": "Technical",
    "source_files": [
      "src/base.css",
      "src/components/data.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-release-notes",
    "title": "Release notes",
    "module": "syntyr.core.css",
    "description": "Compact changelog entry with a machine-readable date.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-release-heading\">\n  \u003carticle class=\"syn-panel\">\n    \u003cp class=\"syn-eyebrow\">\u003ctime datetime=\"2026-11-15\">NOV 15, 2026\u003c/time> / RELEASE\u003c/p>\n    \u003ch2 id=\"syn-release-heading\" class=\"syn-heading\">Version 1.4\u003c/h2>\n    \u003cp class=\"syn-muted\">A more focused way to review and filter your activity.\u003c/p>\n    \u003cul class=\"syn-feature-list\">\n      \u003cli>Improved record filtering.\u003c/li>\u003cli>Clearer empty and loading states.\u003c/li>\u003cli>Keyboard navigation refinements.\u003c/li>\n    \u003c/ul>\n    \u003ca href=\"/changelog\">View all releases\u003c/a>\n  \u003c/article>\n\u003c/section>",
    "keywords": "Release notes Compact changelog entry with a machine-readable date. changelog releases updates",
    "kind": "block",
    "category": "Technical",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-resource-workspace",
    "title": "Resource management workspace",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Server-ready resource search, record table, pagination and empty state.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-resource-workspace-heading\">\n  \u003cheader class=\"syn-collection-toolbar\">\n    \u003cdiv>\n      \u003ch2 id=\"syn-resource-workspace-heading\" class=\"syn-heading\">Resources\u003c/h2>\n      \u003cp class=\"syn-muted\">Illustrative records. Search, edits, and permissions require your application.\u003c/p>\n    \u003c/div>\n    \u003cdiv class=\"syn-collection-actions\">\n      \u003ca class=\"syn-button syn-button--primary\" href=\"/resources/new\">Create resource\u003c/a>\n    \u003c/div>\n  \u003c/header>\n  \u003cform class=\"syn-filter-bar syn-panel\" action=\"/resources\" method=\"get\" role=\"search\" aria-label=\"Filter resources\">\n    \u003cdiv class=\"syn-filter-field syn-filter-field--query\">\n      \u003clabel class=\"syn-label\" for=\"syn-rw-search\">Find resources\u003c/label>\n      \u003cinput class=\"syn-input\" id=\"syn-rw-search\" name=\"q\" type=\"search\" placeholder=\"Name or identifier\">\n    \u003c/div>\n    \u003cdiv class=\"syn-filter-field\">\n      \u003clabel class=\"syn-label\" for=\"syn-rw-status\">Status\u003c/label>\n      \u003cselect class=\"syn-select\" id=\"syn-rw-status\" name=\"status\">\n        \u003coption value=\"\">All statuses\u003c/option>\n        \u003coption value=\"active\">Active\u003c/option>\n        \u003coption value=\"pending\">Pending review\u003c/option>\n      \u003c/select>\n    \u003c/div>\n    \u003cdiv class=\"syn-filter-actions\">\u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Filter\u003c/button>\u003c/div>\n  \u003c/form>\n  \u003cdiv class=\"syn-panel\">\n    \u003cdiv class=\"syn-table-wrap\" role=\"region\" aria-label=\"Resources; scroll horizontally for more columns\" tabindex=\"0\">\n      \u003ctable class=\"syn-table\">\n        \u003ccaption>Illustrative resources, sorted by name\u003c/caption>\n        \u003cthead>\n          \u003ctr>\u003cth scope=\"col\">Name\u003c/th>\u003cth scope=\"col\">Owner\u003c/th>\u003cth scope=\"col\">Status\u003c/th>\u003cth scope=\"col\">Details\u003c/th>\u003c/tr>\n        \u003c/thead>\n        \u003ctbody>\n          \u003ctr>\n            \u003cth scope=\"row\">North warehouse\u003c/th>\u003ctd>Morgan\u003c/td>\n            \u003ctd>\u003cspan class=\"syn-status syn-status--success\">Active\u003c/span>\u003c/td>\n            \u003ctd>\u003ca href=\"/resources/north-warehouse\">View\u003c/a>\u003c/td>\n          \u003c/tr>\n          \u003ctr>\n            \u003cth scope=\"row\">West terminal\u003c/th>\u003ctd>Casey\u003c/td>\n            \u003ctd>\u003cspan class=\"syn-status syn-status--warning\">Pending\u003c/span>\u003c/td>\n            \u003ctd>\u003ca href=\"/resources/west-terminal\">View\u003c/a>\u003c/td>\n          \u003c/tr>\n        \u003c/tbody>\n      \u003c/table>\n    \u003c/div>\n    \u003cnav aria-label=\"Resource pages\" class=\"syn-inline\">\n      \u003cspan aria-current=\"page\">Page 1 of 2\u003c/span>\n      \u003ca href=\"/resources?page=2\">Next page\u003c/a>\n    \u003c/nav>\n  \u003c/div>\n  \u003cdetails>\n    \u003csummary>Alternative empty-result state (illustration)\u003c/summary>\n    \u003cdiv class=\"syn-result-state\">\n      \u003ch3 class=\"syn-heading\">No matching resources\u003c/h3>\n      \u003cp>Try different filters or \u003ca href=\"/resources/new\">create a resource\u003c/a>.\u003c/p>\n    \u003c/div>\n  \u003c/details>\n\u003c/section>",
    "keywords": "Resource management workspace Server-ready resource search, record table, pagination and empty state. saas resources crud admin operations",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/data.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-crm-workspace",
    "title": "CRM pipeline workspace",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Accessible native deal stages, filters and links with no drag runtime.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-crm-workspace-heading\">\n  \u003cheader class=\"syn-collection-toolbar\">\n    \u003cdiv>\n      \u003ch2 id=\"syn-crm-workspace-heading\" class=\"syn-heading\">Deal pipeline\u003c/h2>\n      \u003cp class=\"syn-muted\">Illustrative opportunities. The server supplies real stages, deal states, and permissions.\u003c/p>\n    \u003c/div>\n    \u003ca class=\"syn-button syn-button--primary\" href=\"/crm/deals/new\">New deal\u003c/a>\n  \u003c/header>\n  \u003cform method=\"get\" action=\"/crm/deals\" class=\"syn-filter-bar syn-panel\" role=\"search\" aria-label=\"Filter opportunities\">\n    \u003cdiv class=\"syn-filter-field syn-filter-field--query\">\n      \u003clabel class=\"syn-label\" for=\"syn-crm-query\">Search deals\u003c/label>\n      \u003cinput class=\"syn-input\" id=\"syn-crm-query\" type=\"search\" name=\"q\" placeholder=\"Company or deal\">\n    \u003c/div>\n    \u003cdiv class=\"syn-filter-field\">\n      \u003clabel class=\"syn-label\" for=\"syn-crm-owner\">Owner\u003c/label>\n      \u003cselect class=\"syn-select\" id=\"syn-crm-owner\" name=\"owner\">\n        \u003coption value=\"\">All owners\u003c/option>\n        \u003coption value=\"morgan\">Morgan\u003c/option>\u003coption value=\"casey\">Casey\u003c/option>\n      \u003c/select>\n    \u003c/div>\n    \u003cdiv class=\"syn-filter-actions\">\u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Apply\u003c/button>\u003c/div>\n  \u003c/form>\n  \u003cdiv class=\"syn-pipeline\" tabindex=\"0\" role=\"region\" aria-label=\"Deal stages; scroll horizontally for more stages\">\n    \u003csection class=\"syn-pipeline-lane\" aria-labelledby=\"syn-crm-prospect\">\n      \u003ch3 id=\"syn-crm-prospect\">Prospecting \u003cspan class=\"syn-badge\">1\u003c/span>\u003c/h3>\n      \u003col class=\"syn-pipeline-list\">\n        \u003cli class=\"syn-pipeline-card\">\u003ca href=\"/crm/deals/atlas\">Atlas Systems\u003c/a>\n          \u003cp>New site evaluation\u003c/p>\u003csmall>Owner: Morgan \u00b7 $8,000 estimated\u003c/small>\u003c/li>\n      \u003c/ol>\n    \u003c/section>\n    \u003csection class=\"syn-pipeline-lane\" aria-labelledby=\"syn-crm-proposal\">\n      \u003ch3 id=\"syn-crm-proposal\">Proposal \u003cspan class=\"syn-badge\">1\u003c/span>\u003c/h3>\n      \u003col class=\"syn-pipeline-list\">\n        \u003cli class=\"syn-pipeline-card\">\u003ca href=\"/crm/deals/cedar\">Cedar Labs\u003c/a>\n          \u003cp>Annual placement\u003c/p>\u003csmall>Owner: Casey \u00b7 $12,000 estimated\u003c/small>\u003c/li>\n      \u003c/ol>\n    \u003c/section>\n    \u003csection class=\"syn-pipeline-lane\" aria-labelledby=\"syn-crm-won\">\n      \u003ch3 id=\"syn-crm-won\">Closed won \u003cspan class=\"syn-badge\">0\u003c/span>\u003c/h3>\n      \u003cp class=\"syn-muted\">No deals in this stage.\u003c/p>\n    \u003c/section>\n  \u003c/div>\n  \u003cp class=\"syn-help\">Stages are presentation only. Changing a deal's stage needs an authorized server operation; there is no drag-and-drop JavaScript.\u003c/p>\n\u003c/section>",
    "keywords": "CRM pipeline workspace Accessible native deal stages, filters and links with no drag runtime. saas crm pipeline deals sales",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-billing-workspace",
    "title": "Billing and settings workspace",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Subscription details, invoice history and a server-owned billing contact form.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-billing-workspace-heading\">\n  \u003cheader class=\"syn-collection-toolbar\">\n    \u003cdiv>\n      \u003ch2 id=\"syn-billing-workspace-heading\" class=\"syn-heading\">Workspace and billing\u003c/h2>\n      \u003cp class=\"syn-muted\">Illustrative subscription and invoice information, not a payment interface.\u003c/p>\n    \u003c/div>\n    \u003ca class=\"syn-button syn-button--outline\" href=\"/billing/payment-method\">Manage payment method\u003c/a>\n  \u003c/header>\n  \u003cdiv class=\"syn-layout\">\n    \u003csection class=\"syn-panel\" aria-labelledby=\"syn-billing-plan-heading\">\n      \u003ch3 id=\"syn-billing-plan-heading\">Current plan\u003c/h3>\n      \u003cdl class=\"syn-record-fields\">\n        \u003cdiv>\u003cdt>Plan\u003c/dt>\u003cdd>Growth (example)\u003c/dd>\u003c/div>\n        \u003cdiv>\u003cdt>Billing cycle\u003c/dt>\u003cdd>Monthly\u003c/dd>\u003c/div>\n        \u003cdiv>\u003cdt>Next invoice\u003c/dt>\u003cdd>\u003ctime datetime=\"2027-01-01\">January 1, 2027\u003c/time>\u003c/dd>\u003c/div>\n      \u003c/dl>\n      \u003cp>\u003ca href=\"/billing/plans\">Compare plans\u003c/a>\u003c/p>\n    \u003c/section>\n    \u003csection class=\"syn-panel\" aria-labelledby=\"syn-billing-settings-heading\">\n      \u003ch3 id=\"syn-billing-settings-heading\">Billing contact\u003c/h3>\n      \u003cform method=\"post\" action=\"/billing/settings\" class=\"syn-form\">\n        \u003cdiv class=\"syn-field\">\n          \u003clabel class=\"syn-label\" for=\"syn-billing-email\">Billing email\u003c/label>\n          \u003cinput class=\"syn-input\" type=\"email\" id=\"syn-billing-email\" name=\"billing_email\"\n                 autocomplete=\"email\" value=\"billing@example.invalid\" aria-describedby=\"syn-billing-help\" required>\n          \u003cp id=\"syn-billing-help\" class=\"syn-help\">Your server must validate this address and protect writes against CSRF.\u003c/p>\n        \u003c/div>\n        \u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Save contact\u003c/button>\n      \u003c/form>\n    \u003c/section>\n  \u003c/div>\n  \u003csection class=\"syn-panel\" aria-labelledby=\"syn-billing-invoices-heading\">\n    \u003ch3 id=\"syn-billing-invoices-heading\">Recent invoices\u003c/h3>\n    \u003cdiv class=\"syn-table-wrap\" role=\"region\" aria-label=\"Recent invoices; scroll horizontally for more columns\" tabindex=\"0\">\n      \u003ctable class=\"syn-table\">\n        \u003ccaption>Illustrative invoice history\u003c/caption>\n        \u003cthead>\u003ctr>\u003cth scope=\"col\">Invoice\u003c/th>\u003cth scope=\"col\">Date\u003c/th>\u003cth scope=\"col\">Status\u003c/th>\u003cth scope=\"col\">Amount\u003c/th>\u003c/tr>\u003c/thead>\n        \u003ctbody>\n          \u003ctr>\u003cth scope=\"row\">\u003ca href=\"/billing/invoices/inv-102\">INV-102\u003c/a>\u003c/th>\n              \u003ctd>\u003ctime datetime=\"2026-11-01\">Nov 1, 2026\u003c/time>\u003c/td>\u003ctd>Paid\u003c/td>\u003ctd>$149\u003c/td>\u003c/tr>\n        \u003c/tbody>\n      \u003c/table>\n    \u003c/div>\n  \u003c/section>\n\u003c/section>",
    "keywords": "Billing and settings workspace Subscription details, invoice history and a server-owned billing contact form. saas billing settings invoices forms",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/data.css",
      "src/components/form-composition.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-auth-sign-in",
    "title": "Sign-in form",
    "module": "syntyr.core.css",
    "description": "Native authentication form with accessible labels and recovery link.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-signin-heading\">\n  \u003cdiv class=\"syn-panel\">\n    \u003ch2 class=\"syn-heading\" id=\"syn-signin-heading\">Sign in to Northstar\u003c/h2>\n    \u003cp class=\"syn-muted\">Use your account credentials. Authentication is implemented by your application.\u003c/p>\n    \u003cform class=\"syn-form\" method=\"post\" action=\"/sign-in\">\n      \u003clabel class=\"syn-label\" for=\"syn-signin-email\">Email address\u003c/label>\n      \u003cinput class=\"syn-input\" id=\"syn-signin-email\" name=\"email\" type=\"email\" autocomplete=\"username\" required>\n      \u003clabel class=\"syn-label\" for=\"syn-signin-password\">Password\u003c/label>\n      \u003cinput class=\"syn-input\" id=\"syn-signin-password\" name=\"password\" type=\"password\" autocomplete=\"current-password\" required>\n      \u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Sign in\u003c/button>\n    \u003c/form>\n    \u003cp class=\"syn-caption\">\u003ca href=\"/password/forgot\">Forgot password?\u003c/a> \u00b7 \u003ca href=\"/sign-up\">Create account\u003c/a>\u003c/p>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Sign-in form Native authentication form with accessible labels and recovery link. authentication login form",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-auth-recovery",
    "title": "Account recovery",
    "module": "syntyr.core.css",
    "description": "Email recovery request presentation with security integration notes.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-recovery-heading\">\n  \u003cdiv class=\"syn-panel\">\n    \u003ch2 class=\"syn-heading\" id=\"syn-recovery-heading\">Recover account access\u003c/h2>\n    \u003cp>Enter the email address associated with your account. If eligible, the service will send a recovery link.\u003c/p>\n    \u003cform class=\"syn-form\" method=\"post\" action=\"/password/forgot\">\n      \u003clabel class=\"syn-label\" for=\"syn-recovery-email\">Email address\u003c/label>\n      \u003cinput class=\"syn-input\" id=\"syn-recovery-email\" name=\"email\" type=\"email\" autocomplete=\"email\" required>\n      \u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Request recovery link\u003c/button>\n    \u003c/form>\n    \u003cp class=\"syn-help\">The server should return a non-enumerating response and enforce token expiry, rate limits and CSRF protection.\u003c/p>\n    \u003ca href=\"/sign-in\">Return to sign in\u003c/a>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Account recovery Email recovery request presentation with security integration notes. authentication recovery password",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-error-recovery",
    "title": "Error recovery view",
    "module": "syntyr.core.css",
    "description": "Actionable error state without fake success or client-side retry.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-error-heading\">\n  \u003cdiv class=\"syn-panel\">\n    \u003cp class=\"syn-eyebrow\">Unable to load / 503\u003c/p>\n    \u003ch2 id=\"syn-error-heading\" class=\"syn-heading\">This view is temporarily unavailable\u003c/h2>\n    \u003cp>No changes were submitted. Check service status or return to your dashboard.\u003c/p>\n    \u003cdiv class=\"syn-inline\">\u003ca class=\"syn-button syn-button--primary\" href=\"/dashboard\">Return to dashboard\u003c/a>\u003ca class=\"syn-button\" href=\"/status\">Service status\u003c/a>\u003c/div>\n    \u003cp class=\"syn-help\">The server must return the correct HTTP error status and provide a working retry route if available.\u003c/p>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Error recovery view Actionable error state without fake success or client-side retry. error recovery status",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-empty-state",
    "title": "Empty collection state",
    "module": "syntyr.core.css",
    "description": "Clear primary action and filter recovery guidance.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-empty-heading\">\n  \u003cdiv class=\"syn-panel syn-empty\">\n    \u003ch2 id=\"syn-empty-heading\" class=\"syn-heading\">No projects yet\u003c/h2>\n    \u003cp>Create a project to organize tasks and invite teammates.\u003c/p>\n    \u003ca class=\"syn-button syn-button--primary\" href=\"/projects/new\">Create a project\u003c/a>\n    \u003cp class=\"syn-caption\">Try clearing your filters if you expected existing projects.\u003c/p>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Empty collection state Clear primary action and filter recovery guidance. empty no-results onboarding",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-comparison-table",
    "title": "Features comparison table",
    "module": "syntyr.core.css",
    "description": "A semantic comparison matrix that can scroll within narrow containers.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-compare\">\n  \u003ch2 id=\"syn-compare\" class=\"syn-heading\">Compare plan capabilities\u003c/h2>\n  \u003cdiv class=\"syn-table-wrap\" role=\"region\" aria-label=\"Plan capabilities; scroll horizontally to view all columns\" tabindex=\"0\">\n    \u003ctable class=\"syn-table\">\n      \u003ccaption>Illustrative package feature comparison\u003c/caption>\n      \u003cthead>\u003ctr>\u003cth scope=\"col\">Capability\u003c/th>\u003cth scope=\"col\">Basic\u003c/th>\u003cth scope=\"col\">Team\u003c/th>\u003c/tr>\u003c/thead>\n      \u003ctbody>\n        \u003ctr>\u003cth scope=\"row\">Shared projects\u003c/th>\u003ctd>3\u003c/td>\u003ctd>Unlimited\u003c/td>\u003c/tr>\n        \u003ctr>\u003cth scope=\"row\">Email support\u003c/th>\u003ctd>Included\u003c/td>\u003ctd>Included\u003c/td>\u003c/tr>\n        \u003ctr>\u003cth scope=\"row\">Team permissions\u003c/th>\u003ctd>Not included\u003c/td>\u003ctd>Included\u003c/td>\u003c/tr>\n      \u003c/tbody>\n    \u003c/table>\n  \u003c/div>\n  \u003cp class=\"syn-caption\">Replace sample capabilities with real product entitlements.\u003c/p>\n\u003c/section>",
    "keywords": "Features comparison table A semantic comparison matrix that can scroll within narrow containers. comparison features matrix",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/data.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-integrations-grid",
    "title": "Integration directory grid",
    "module": "syntyr.core.css",
    "description": "A grid of documented integration entry points and benefits.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-integrations\">\n  \u003ch2 id=\"syn-integrations\" class=\"syn-heading\">Works with your workflow\u003c/h2>\n  \u003cdiv class=\"syn-grid\">\n    \u003carticle class=\"syn-panel\">\u003ch3>Calendar export\u003c/h3>\u003cp>Plan dates alongside existing schedules.\u003c/p>\u003ca href=\"/integrations/calendar\">Integration guide\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-panel\">\u003ch3>Webhooks\u003c/h3>\u003cp>Send event data to systems you control.\u003c/p>\u003ca href=\"/integrations/webhooks\">Webhook guide\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-panel\">\u003ch3>CSV import\u003c/h3>\u003cp>Move your records from a simple file.\u003c/p>\u003ca href=\"/integrations/csv\">CSV import guide\u003c/a>\u003c/article>\n  \u003c/div>\n  \u003cp class=\"syn-caption\">Example capabilities only. Connect these application-owned /integrations/ routes before publishing.\u003c/p>\n\u003c/section>",
    "keywords": "Integration directory grid A grid of documented integration entry points and benefits. integrations directory apps",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-newsletter-signup",
    "title": "Newsletter signup panel",
    "module": "syntyr.core.css",
    "description": "An accessible subscription form with a native server-backed fallback.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-newsletter\">\n  \u003cdiv class=\"syn-panel\">\n    \u003cp class=\"syn-eyebrow\">STAY IN THE LOOP\u003c/p>\u003ch2 id=\"syn-newsletter\" class=\"syn-heading\">A useful note, once a month\u003c/h2>\n    \u003cp>Design patterns, maintenance tips and new articles. Unsubscribe at any time.\u003c/p>\n    \u003cform class=\"syn-form\" action=\"/newsletter/subscribe\" method=\"post\">\n      \u003cdiv class=\"syn-field\">\u003clabel class=\"syn-label\" for=\"syn-newsletter-email\">Email address\u003c/label>\n        \u003cinput class=\"syn-input\" type=\"email\" id=\"syn-newsletter-email\" name=\"email\" autocomplete=\"email\" required>\u003c/div>\n      \u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Subscribe\u003c/button>\n    \u003c/form>\n    \u003cp class=\"syn-caption\">Connect a real consent-aware endpoint, CSRF protection and confirmation flow before publishing.\u003c/p>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Newsletter signup panel An accessible subscription form with a native server-backed fallback. newsletter email lead",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/form-composition.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-announcement-banner",
    "title": "Site announcement strip",
    "module": "syntyr.core.css",
    "description": "A lightweight product or event announcement with a contextual destination.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-announcement\">\n  \u003cdiv class=\"syn-panel\">\n    \u003cp class=\"syn-eyebrow\">PRODUCT UPDATE\u003c/p>\n    \u003ch2 id=\"syn-announcement\" class=\"syn-heading\">A new set of guides is available\u003c/h2>\n    \u003cp>Explore recently published resources and discover what has changed.\u003c/p>\n    \u003ca class=\"syn-button syn-button--outline\" href=\"/updates\">Read the update\u003c/a>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Site announcement strip A lightweight product or event announcement with a contextual destination. announcement promotion notice",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-logo-wall",
    "title": "Partner logo text wall",
    "module": "syntyr.core.css",
    "description": "A compact text-only partner strip with no unlicensed logos.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-partners\">\n  \u003ch2 id=\"syn-partners\" class=\"syn-heading\">Compatible with your tools\u003c/h2>\n  \u003cp class=\"syn-muted\">Example technology categories, not customer endorsements.\u003c/p>\n  \u003cul class=\"syn-grid\">\n    \u003cli class=\"syn-panel\">\u003cstrong>SQL databases\u003c/strong>\u003c/li>\n    \u003cli class=\"syn-panel\">\u003cstrong>Static generators\u003c/strong>\u003c/li>\n    \u003cli class=\"syn-panel\">\u003cstrong>Web components\u003c/strong>\u003c/li>\n  \u003c/ul>\n\u003c/section>",
    "keywords": "Partner logo text wall A compact text-only partner strip with no unlicensed logos. logos partners trust",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-process-steps",
    "title": "How it works steps",
    "module": "syntyr.core.css",
    "description": "An ordered and accessible sequence for explaining a service.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-process\">\n  \u003ch2 id=\"syn-process\" class=\"syn-heading\">A straightforward process\u003c/h2>\n  \u003col class=\"syn-grid\">\n    \u003cli class=\"syn-panel\">\u003ch3>Discover\u003c/h3>\u003cp>Understand the people, context and constraints.\u003c/p>\u003c/li>\n    \u003cli class=\"syn-panel\">\u003ch3>Design\u003c/h3>\u003cp>Validate the important flows with realistic content.\u003c/p>\u003c/li>\n    \u003cli class=\"syn-panel\">\u003ch3>Deliver\u003c/h3>\u003cp>Ship, document and prepare for ongoing maintenance.\u003c/p>\u003c/li>\n  \u003c/ol>\n\u003c/section>",
    "keywords": "How it works steps An ordered and accessible sequence for explaining a service. process steps workflow",
    "kind": "block",
    "category": "Services",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-services-grid",
    "title": "Service offerings grid",
    "module": "syntyr.core.css",
    "description": "A services section with clear descriptions and destination links.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-services\">\n  \u003cp class=\"syn-eyebrow\">WHAT WE DO\u003c/p>\u003ch2 id=\"syn-services\" class=\"syn-heading\">Services built around your goals\u003c/h2>\n  \u003cdiv class=\"syn-grid\">\n    \u003carticle class=\"syn-panel\">\u003ch3>Website design\u003c/h3>\u003cp>Clear, responsive pages for growing teams.\u003c/p>\u003ca href=\"/services/design\">Explore design services\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-panel\">\u003ch3>Product development\u003c/h3>\u003cp>Reliable tools designed for everyday workflows.\u003c/p>\u003ca href=\"/services/development\">Explore development\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-panel\">\u003ch3>Ongoing care\u003c/h3>\u003cp>Maintenance, performance and accessibility reviews.\u003c/p>\u003ca href=\"/services/maintenance\">Explore ongoing care\u003c/a>\u003c/article>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Service offerings grid A services section with clear descriptions and destination links. agency services business",
    "kind": "block",
    "category": "Services",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-service-areas",
    "title": "Service coverage cards",
    "module": "syntyr.core.css",
    "description": "A service-area section suitable for local and regional businesses.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-coverage\">\n  \u003ch2 id=\"syn-coverage\" class=\"syn-heading\">Where we work\u003c/h2>\n  \u003cp class=\"syn-lede\">Remote collaboration with optional on-site project sessions.\u003c/p>\n  \u003cdiv class=\"syn-grid\">\n    \u003carticle class=\"syn-panel\">\u003ch3>Local teams\u003c/h3>\u003cp>On-site workshops and coordination by arrangement.\u003c/p>\u003ca href=\"/contact/local\">Request local availability\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-panel\">\u003ch3>Remote teams\u003c/h3>\u003cp>Structured online reviews, delivery and documentation.\u003c/p>\u003ca href=\"/contact/remote\">Plan a remote project\u003c/a>\u003c/article>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Service coverage cards A service-area section suitable for local and regional businesses. locations local services",
    "kind": "block",
    "category": "Services",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-portfolio-grid",
    "title": "Selected work grid",
    "module": "syntyr.core.css",
    "description": "An accessible project gallery without fragile image dependencies.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-portfolio\">\n  \u003ch2 id=\"syn-portfolio\" class=\"syn-heading\">Selected projects\u003c/h2>\n  \u003cdiv class=\"syn-grid\">\n    \u003carticle class=\"syn-panel\">\u003cp class=\"syn-eyebrow\">WEB APP\u003c/p>\u003ch3>Field operations portal\u003c/h3>\u003cp>Planning and reporting in one practical workspace.\u003c/p>\u003ca href=\"/work/field-portal\">View project details\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-panel\">\u003cp class=\"syn-eyebrow\">WEBSITE\u003c/p>\u003ch3>Independent publisher\u003c/h3>\u003cp>A durable editorial system built for reading.\u003c/p>\u003ca href=\"/work/publisher\">View publishing project\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-panel\">\u003cp class=\"syn-eyebrow\">COMMERCE\u003c/p>\u003ch3>Specialty storefront\u003c/h3>\u003cp>Products presented with clarity and accessible browsing.\u003c/p>\u003ca href=\"/work/storefront\">View storefront project\u003c/a>\u003c/article>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Selected work grid An accessible project gallery without fragile image dependencies. portfolio projects work",
    "kind": "block",
    "category": "Portfolio",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-team-grid",
    "title": "Team introduction cards",
    "module": "syntyr.core.css",
    "description": "A team directory section without invented portraits or credentials.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-team\">\n  \u003ch2 id=\"syn-team\" class=\"syn-heading\">Meet the team\u003c/h2>\n  \u003cdiv class=\"syn-grid\">\n    \u003carticle class=\"syn-panel\">\u003ch3>Design\u003c/h3>\u003cp>Research, content design and accessible interaction patterns.\u003c/p>\u003ca href=\"/team/design\">About the design team\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-panel\">\u003ch3>Engineering\u003c/h3>\u003cp>Development, integration and long-term site operations.\u003c/p>\u003ca href=\"/team/engineering\">About the engineering team\u003c/a>\u003c/article>\n  \u003c/div>\n  \u003cp class=\"syn-caption\">Role-based sample content; add actual people only with permission.\u003c/p>\n\u003c/section>",
    "keywords": "Team introduction cards A team directory section without invented portraits or credentials. team people about",
    "kind": "block",
    "category": "Services",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-contact-quote",
    "title": "Project inquiry form",
    "module": "syntyr.core.css",
    "description": "A labeled contact form with appropriate native inputs and privacy guidance.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-inquiry\">\n  \u003ch2 id=\"syn-inquiry\" class=\"syn-heading\">Tell us about your project\u003c/h2>\n  \u003cform class=\"syn-panel syn-form\" action=\"/contact/request\" method=\"post\">\n    \u003cdiv class=\"syn-field\">\u003clabel class=\"syn-label\" for=\"syn-inquiry-name\">Your name\u003c/label>\n      \u003cinput class=\"syn-input\" id=\"syn-inquiry-name\" name=\"name\" autocomplete=\"name\" required>\u003c/div>\n    \u003cdiv class=\"syn-field\">\u003clabel class=\"syn-label\" for=\"syn-inquiry-email\">Email address\u003c/label>\n      \u003cinput class=\"syn-input\" id=\"syn-inquiry-email\" name=\"email\" type=\"email\" autocomplete=\"email\" required>\u003c/div>\n    \u003cdiv class=\"syn-field\">\u003clabel class=\"syn-label\" for=\"syn-inquiry-details\">Project details\u003c/label>\n      \u003ctextarea class=\"syn-input\" id=\"syn-inquiry-details\" name=\"details\" rows=\"3\" required>\u003c/textarea>\u003c/div>\n    \u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Request a conversation\u003c/button>\n  \u003c/form>\n  \u003cp class=\"syn-caption\">Sample form only. Add consent, anti-spam, CSRF and server validation in your application.\u003c/p>\n\u003c/section>",
    "keywords": "Project inquiry form A labeled contact form with appropriate native inputs and privacy guidance. contact lead inquiry",
    "kind": "block",
    "category": "Services",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/form-composition.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-article-featured",
    "title": "Featured editorial story",
    "module": "syntyr.core.css",
    "description": "A prominent lead article with an accessible summary and a real reading link.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-featured-story\">\n  \u003cp class=\"syn-eyebrow\">FROM THE JOURNAL\u003c/p>\n  \u003cdiv class=\"syn-split\">\n    \u003cdiv>\n      \u003ch2 id=\"syn-featured-story\" class=\"syn-heading\">Designing calmer customer experiences\u003c/h2>\n      \u003cp class=\"syn-lede\">Practical ways to make useful software easier to understand.\u003c/p>\n      \u003cp class=\"syn-caption\">\u003ctime datetime=\"2026-10-14\">October 14, 2026\u003c/time> \u00b7 6 min read\u003c/p>\n      \u003ca class=\"syn-button syn-button--primary\" href=\"/journal/calm-interfaces\">Read the article\u003c/a>\n    \u003c/div>\n    \u003caside class=\"syn-panel\" aria-label=\"Article highlights\">\n      \u003cp class=\"syn-eyebrow\">IN THIS ARTICLE\u003c/p>\n      \u003cul class=\"syn-feature-list\">\u003cli>Clear information hierarchy\u003c/li>\u003cli>Helpful empty states\u003c/li>\u003cli>Accessible interaction patterns\u003c/li>\u003c/ul>\n    \u003c/aside>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Featured editorial story A prominent lead article with an accessible summary and a real reading link. blog featured editorial",
    "kind": "block",
    "category": "Editorial",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-article-grid",
    "title": "Article and news grid",
    "module": "syntyr.core.css",
    "description": "A responsive collection of dated articles with titles and excerpts.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-journal-grid\">\n  \u003ch2 id=\"syn-journal-grid\" class=\"syn-heading\">Latest from the journal\u003c/h2>\n  \u003cdiv class=\"syn-grid\">\n    \u003carticle class=\"syn-panel\">\u003cp class=\"syn-eyebrow\">DESIGN\u003c/p>\u003ch3>\u003ca href=\"/journal/reading-layouts\">Better reading layouts\u003c/a>\u003c/h3>\u003cp>Make long-form pages inviting across screen sizes.\u003c/p>\u003cp class=\"syn-caption\">\u003ctime datetime=\"2026-11-03\">November 3, 2026\u003c/time>\u003c/p>\u003c/article>\n    \u003carticle class=\"syn-panel\">\u003cp class=\"syn-eyebrow\">DEVELOPMENT\u003c/p>\u003ch3>\u003ca href=\"/journal/native-elements\">Start with native elements\u003c/a>\u003c/h3>\u003cp>Accessible controls before complex abstractions.\u003c/p>\u003cp class=\"syn-caption\">\u003ctime datetime=\"2026-10-18\">October 18, 2026\u003c/time>\u003c/p>\u003c/article>\n    \u003carticle class=\"syn-panel\">\u003cp class=\"syn-eyebrow\">PRACTICE\u003c/p>\u003ch3>\u003ca href=\"/journal/design-systems\">A small design system\u003c/a>\u003c/h3>\u003cp>Build reusable interfaces without growing complexity.\u003c/p>\u003cp class=\"syn-caption\">\u003ctime datetime=\"2026-10-02\">October 2, 2026\u003c/time>\u003c/p>\u003c/article>\n  \u003c/div>\n  \u003cp>\u003ca href=\"/journal\">All articles\u003c/a>\u003c/p>\n\u003c/section>",
    "keywords": "Article and news grid A responsive collection of dated articles with titles and excerpts. blog news posts cards",
    "kind": "block",
    "category": "Editorial",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-article-detail",
    "title": "Long-form article layout",
    "module": "syntyr.core.css",
    "description": "A semantic article header, readable paragraphs and related links.",
    "html": "\u003carticle class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-article-title\">\n  \u003cheader>\n    \u003cp class=\"syn-eyebrow\">FIELD NOTES\u003c/p>\n    \u003ch2 id=\"syn-article-title\" class=\"syn-heading\">Build a website that lasts\u003c/h2>\n    \u003cp class=\"syn-lede\">Make room for clarity, portability and simple maintenance.\u003c/p>\n    \u003cp class=\"syn-caption\">By the editorial team \u00b7 \u003ctime datetime=\"2026-10-20\">October 20, 2026\u003c/time>\u003c/p>\n  \u003c/header>\n  \u003csection aria-labelledby=\"syn-article-body\">\n    \u003ch3 id=\"syn-article-body\">Start with meaningful content\u003c/h3>\n    \u003cp>Use real headings, links and lists to give every reader a clear path through the page. Structure should remain understandable without a stylesheet.\u003c/p>\n    \u003ch3>Keep layouts flexible\u003c/h3>\u003cp>Use fluid sizing and relative units so content can respond to different screens and text settings.\u003c/p>\n    \u003cblockquote>\u003cp>Good defaults make the common case easier.\u003c/p>\u003c/blockquote>\n  \u003c/section>\n  \u003cfooter>\u003cp>\u003ca href=\"/journal\">Back to all articles\u003c/a>\u003c/p>\u003c/footer>\n\u003c/article>",
    "keywords": "Long-form article layout A semantic article header, readable paragraphs and related links. article blog reading",
    "kind": "block",
    "category": "Editorial",
    "source_files": [
      "src/base.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-author-profile",
    "title": "Author bio card",
    "module": "syntyr.core.css",
    "description": "A concise author introduction with a clearly labeled profile link.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-author-name\">\n  \u003cdiv class=\"syn-panel\">\n    \u003cp class=\"syn-eyebrow\">ABOUT THE AUTHOR\u003c/p>\n    \u003ch2 id=\"syn-author-name\" class=\"syn-heading\">Editorial Team\u003c/h2>\n    \u003cp>Writing about resilient websites, accessible interfaces and practical design decisions.\u003c/p>\n    \u003ca href=\"/authors/editorial\">View all articles by the editorial team\u003c/a>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Author bio card A concise author introduction with a clearly labeled profile link. author bio profile",
    "kind": "block",
    "category": "Editorial",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-editorial-intro-split",
    "title": "Editorial intro with context panel",
    "module": "syntyr.core.css",
    "description": "An editorial introduction with primary actions and a contextual checklist beside it.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-layout-intro-heading\">\n  \u003cdiv class=\"syn-sidecar\">\n    \u003cdiv class=\"syn-stack\">\n      \u003cp class=\"syn-eyebrow\">A CLEARER APPROACH\u003c/p>\n      \u003ch2 class=\"syn-heading\" id=\"syn-layout-intro-heading\">Start with the problem, not the platform.\u003c/h2>\n      \u003cp class=\"syn-lede\">Design work becomes easier when the people, constraints and desired outcomes are visible from the beginning.\u003c/p>\n      \u003cdiv class=\"syn-inline\">\n        \u003ca class=\"syn-button syn-button--primary\" href=\"/approach\">Explore our approach\u003c/a>\n        \u003ca class=\"syn-button syn-button--outline\" href=\"/work\">See example projects\u003c/a>\n      \u003c/div>\n    \u003c/div>\n    \u003caside class=\"syn-panel syn-stack\" aria-label=\"What to expect\">\n      \u003cp class=\"syn-eyebrow\">AT A GLANCE\u003c/p>\n      \u003ch3 class=\"syn-heading\">Focus on what matters\u003c/h3>\n      \u003cul class=\"syn-feature-list\">\n        \u003cli>Understand the audience\u003c/li>\n        \u003cli>Choose measurable goals\u003c/li>\n        \u003cli>Keep decisions documented\u003c/li>\n      \u003c/ul>\n    \u003c/aside>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Editorial intro with context panel An editorial introduction with primary actions and a contextual checklist beside it. intro split editorial landing",
    "kind": "block",
    "category": "Editorial",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-article-toc",
    "title": "Article with contents sidebar",
    "module": "syntyr.core.css",
    "description": "A long-form article and real anchor-linked table of contents in a wrapping sidecar.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-layout-article-heading\">\n  \u003cp class=\"syn-eyebrow\">PRACTICAL GUIDE\u003c/p>\n  \u003ch2 class=\"syn-heading\" id=\"syn-layout-article-heading\">A practical way to write clearer product pages\u003c/h2>\n  \u003cp class=\"syn-lede\">An article and an in-page contents list that reflow without a JavaScript scroll handler.\u003c/p>\n  \u003cdiv class=\"syn-sidecar\">\n    \u003carticle class=\"syn-stack\" aria-label=\"Guide content\">\n      \u003csection class=\"syn-stack\" aria-labelledby=\"syn-layout-article-summary\">\n        \u003ch3 id=\"syn-layout-article-summary\">Begin with one question\u003c/h3>\n        \u003cp>What does a reader need to understand or accomplish here? Put the answer near the beginning, using familiar language and a meaningful heading.\u003c/p>\n        \u003cp>Provide context without burying the action beneath decorative content.\u003c/p>\n      \u003c/section>\n      \u003csection class=\"syn-stack\" aria-labelledby=\"syn-layout-article-practices\">\n        \u003ch3 id=\"syn-layout-article-practices\">Make the next step obvious\u003c/h3>\n        \u003cp>Group related material, keep link names descriptive, and prefer short paragraphs when scanning is likely.\u003c/p>\n        \u003cul class=\"syn-feature-list\">\u003cli>Use one heading per idea.\u003c/li>\u003cli>Explain unfamiliar terminology.\u003c/li>\u003cli>Offer a clear path forward.\u003c/li>\u003c/ul>\n        \u003cp>\u003ca href=\"/guides/content\">Read the full content guide\u003c/a>\u003c/p>\n      \u003c/section>\n    \u003c/article>\n    \u003caside class=\"syn-panel syn-stack\">\n      \u003cnav aria-label=\"On this page\">\n        \u003cstrong>On this page\u003c/strong>\n        \u003col class=\"syn-stack\">\n          \u003cli>\u003ca href=\"#syn-layout-article-summary\">Begin with one question\u003c/a>\u003c/li>\n          \u003cli>\u003ca href=\"#syn-layout-article-practices\">Make the next step obvious\u003c/a>\u003c/li>\n        \u003c/ol>\n      \u003c/nav>\n      \u003cp class=\"syn-caption\">The in-page links target real headings; adjust IDs when copying more than once.\u003c/p>\n    \u003c/aside>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Article with contents sidebar A long-form article and real anchor-linked table of contents in a wrapping sidecar. article contents sidebar reading",
    "kind": "block",
    "category": "Editorial",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-case-study-preview",
    "title": "Case-study teaser",
    "module": "syntyr.core.css",
    "description": "A project outcome summary with challenges, solution and next action.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-case-study\">\n  \u003cdiv class=\"syn-split\">\n    \u003cdiv>\n      \u003cp class=\"syn-eyebrow\">EXAMPLE CASE STUDY\u003c/p>\u003ch2 id=\"syn-case-study\" class=\"syn-heading\">A simpler client portal\u003c/h2>\n      \u003cp class=\"syn-lede\">An illustrative project brief for a field-services company.\u003c/p>\n      \u003ca class=\"syn-button syn-button--outline\" href=\"/work/client-portal\">Read case study\u003c/a>\n    \u003c/div>\n    \u003cdl class=\"syn-panel\">\n      \u003cdt>\u003cstrong>Challenge\u003c/strong>\u003c/dt>\u003cdd>Updates were scattered across email and documents.\u003c/dd>\n      \u003cdt>\u003cstrong>Approach\u003c/strong>\u003c/dt>\u003cdd>A focused portal with consistent status and file access.\u003c/dd>\n      \u003cdt>\u003cstrong>Outcome\u003c/strong>\u003c/dt>\u003cdd>Prototype ready for stakeholder review; no performance claims.\u003c/dd>\n    \u003c/dl>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Case-study teaser A project outcome summary with challenges, solution and next action. case-study portfolio results",
    "kind": "block",
    "category": "Portfolio",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-site-header",
    "title": "Responsive site header",
    "module": "syntyr.core.css",
    "description": "A compact brand, navigation and call-to-action header with native links.",
    "html": "\u003cheader class=\"syn-root syn-header syn-region\" data-syn-theme=\"studio\" aria-label=\"Example site header\">\n  \u003ca class=\"syn-logo syn-list-row\" href=\"/home\">Northstar Studio\u003c/a>\n  \u003cnav class=\"syn-nav\" aria-label=\"Primary navigation\">\n    \u003ca class=\"syn-list-row\" href=\"/services\">Services\u003c/a>\u003ca class=\"syn-list-row\" href=\"/work\">Work\u003c/a>\u003ca class=\"syn-list-row\" href=\"/journal\">Journal\u003c/a>\n  \u003c/nav>\n  \u003ca class=\"syn-button syn-button--primary\" href=\"/contact\">Start a project\u003c/a>\n\u003c/header>",
    "keywords": "Responsive site header A compact brand, navigation and call-to-action header with native links. header navigation website",
    "kind": "block",
    "category": "Navigation",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-site-footer",
    "title": "Multi-column site footer",
    "module": "syntyr.core.css",
    "description": "A reusable footer with separate navigation groups and business information.",
    "html": "\u003cfooter class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-label=\"Example site footer\">\n  \u003cdiv class=\"syn-grid\">\n    \u003csection class=\"syn-panel\" aria-labelledby=\"syn-footer-brand\">\n      \u003ch2 class=\"syn-heading\" id=\"syn-footer-brand\">Northstar Studio\u003c/h2>\n      \u003cp class=\"syn-muted\">Independent design and engineering for useful websites.\u003c/p>\n    \u003c/section>\n    \u003cnav class=\"syn-panel\" aria-label=\"Explore\">\n      \u003cstrong>Explore\u003c/strong>\n      \u003cul>\u003cli>\u003ca class=\"syn-list-row\" href=\"/services\">Services\u003c/a>\u003c/li>\u003cli>\u003ca class=\"syn-list-row\" href=\"/work\">Selected work\u003c/a>\u003c/li>\u003cli>\u003ca class=\"syn-list-row\" href=\"/journal\">Journal\u003c/a>\u003c/li>\u003c/ul>\n    \u003c/nav>\n    \u003cnav class=\"syn-panel\" aria-label=\"Information\">\n      \u003cstrong>Information\u003c/strong>\n      \u003cul>\u003cli>\u003ca class=\"syn-list-row\" href=\"/contact\">Contact\u003c/a>\u003c/li>\u003cli>\u003ca class=\"syn-list-row\" href=\"/privacy\">Privacy\u003c/a>\u003c/li>\u003cli>\u003ca class=\"syn-list-row\" href=\"/accessibility\">Accessibility\u003c/a>\u003c/li>\u003c/ul>\n    \u003c/nav>\n  \u003c/div>\n  \u003cp class=\"syn-caption\">Example footer. Replace brand details and links before publishing.\u003c/p>\n\u003c/footer>",
    "keywords": "Multi-column site footer A reusable footer with separate navigation groups and business information. footer links website",
    "kind": "block",
    "category": "Navigation",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-header-centered",
    "title": "Centered editorial header",
    "module": "syntyr.core.css",
    "description": "Centered brand, horizontal links, and a secondary call to action.",
    "html": "\u003cheader class=\"syn-root syn-region syn-stack\" data-syn-theme=\"studio\" aria-label=\"Example centered site header\">\n  \u003cdiv class=\"syn-inline\" style=\"--syn-inline-justify:center\">\n    \u003ca class=\"syn-logo\" href=\"/home\">Mosaic Collective\u003c/a>\n  \u003c/div>\n  \u003cnav class=\"syn-nav syn-inline\" style=\"--syn-inline-justify:center\" aria-label=\"Primary navigation\">\n    \u003ca href=\"/work\">Our work\u003c/a>\n    \u003ca href=\"/approach\">Approach\u003c/a>\n    \u003ca href=\"/team\">Team\u003c/a>\n    \u003ca href=\"/journal\">Journal\u003c/a>\n  \u003c/nav>\n  \u003cdiv class=\"syn-inline\" style=\"--syn-inline-justify:center\">\n    \u003ca class=\"syn-button syn-button--outline\" href=\"/contact\">Let's talk\u003c/a>\n  \u003c/div>\n\u003c/header>",
    "keywords": "Centered editorial header Centered brand, horizontal links, and a secondary call to action. header centered editorial navigation",
    "kind": "block",
    "category": "Navigation",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-header-split",
    "title": "Two-row product header",
    "module": "syntyr.core.css",
    "description": "Separate utility and product navigation with a prominent action.",
    "html": "\u003cheader class=\"syn-root syn-region syn-stack\" data-syn-theme=\"studio\" aria-label=\"Example two-row site header\">\n  \u003cdiv class=\"syn-inline\" style=\"--syn-inline-justify:space-between\">\n    \u003ca class=\"syn-logo\" href=\"/home\">Atlas Platform\u003c/a>\n    \u003cnav class=\"syn-inline\" aria-label=\"Utility navigation\">\n      \u003ca class=\"syn-list-row\" href=\"/help\">Help\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/login\">Sign in\u003c/a>\n    \u003c/nav>\n  \u003c/div>\n  \u003cdiv class=\"syn-header\" style=\"--syn-header-padding-block:0.5rem\">\n    \u003cnav class=\"syn-nav\" aria-label=\"Primary navigation\">\n      \u003ca href=\"/product\">Product\u003c/a>\n      \u003ca href=\"/solutions\">Solutions\u003c/a>\n      \u003ca href=\"/pricing\">Pricing\u003c/a>\n      \u003ca href=\"/docs\">Docs\u003c/a>\n    \u003c/nav>\n    \u003ca class=\"syn-button syn-button--primary\" href=\"/start\">Start free\u003c/a>\n  \u003c/div>\n\u003c/header>",
    "keywords": "Two-row product header Separate utility and product navigation with a prominent action. header utility two-row saas",
    "kind": "block",
    "category": "Navigation",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-header-disclosure",
    "title": "Native disclosure header",
    "module": "syntyr.core.css",
    "description": "Compact brand and expandable keyboard-accessible menu without JavaScript.",
    "html": "\u003cheader class=\"syn-root syn-region syn-stack\" data-syn-theme=\"studio\" aria-label=\"Example disclosure site header\">\n  \u003cdiv class=\"syn-inline\" style=\"--syn-inline-justify:space-between\">\n    \u003ca class=\"syn-logo\" href=\"/home\">Northstar Journal\u003c/a>\n    \u003ca class=\"syn-button syn-button--outline\" href=\"/subscribe\">Subscribe\u003c/a>\n  \u003c/div>\n  \u003cdetails class=\"syn-details\">\n    \u003csummary>Explore the site\u003c/summary>\n    \u003cnav class=\"syn-nav\" aria-label=\"Primary navigation\">\n      \u003ca href=\"/stories\">Stories\u003c/a>\n      \u003ca href=\"/topics\">Topics\u003c/a>\n      \u003ca href=\"/about\">About\u003c/a>\n      \u003ca href=\"/contact\">Contact\u003c/a>\n    \u003c/nav>\n  \u003c/details>\n\u003c/header>",
    "keywords": "Native disclosure header Compact brand and expandable keyboard-accessible menu without JavaScript. header details mobile disclosure",
    "kind": "block",
    "category": "Navigation",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/overlays.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-footer-compact",
    "title": "Compact single-row footer",
    "module": "syntyr.core.css",
    "description": "Space-saving brand, legal links and disclosure in a wrapping row.",
    "html": "\u003cfooter class=\"syn-root syn-region syn-stack\" data-syn-theme=\"studio\" aria-label=\"Example compact site footer\">\n  \u003cdiv class=\"syn-inline\" style=\"--syn-inline-justify:space-between\">\n    \u003ca class=\"syn-logo\" href=\"/home\">Northstar Studio\u003c/a>\n    \u003cnav class=\"syn-inline\" aria-label=\"Footer navigation\">\n      \u003ca class=\"syn-list-row\" href=\"/work\">Work\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/contact\">Contact\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/privacy\">Privacy\u003c/a>\n    \u003c/nav>\n  \u003c/div>\n  \u003cp class=\"syn-caption\">Example company information. Replace links and legal details before publishing.\u003c/p>\n\u003c/footer>",
    "keywords": "Compact single-row footer Space-saving brand, legal links and disclosure in a wrapping row. footer compact minimal legal",
    "kind": "block",
    "category": "Navigation",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-footer-sitemap",
    "title": "Four-column sitemap footer",
    "module": "syntyr.core.css",
    "description": "Responsive product, resource, company and legal navigation groups.",
    "html": "\u003cfooter class=\"syn-root syn-region syn-stack\" data-syn-theme=\"studio\" aria-label=\"Example sitemap site footer\">\n  \u003cdiv class=\"syn-grid\" style=\"--syn-grid-min:12rem\">\n    \u003csection aria-labelledby=\"syn-sitemap-about\">\n      \u003ch2 class=\"syn-heading\" id=\"syn-sitemap-about\">Atlas Platform\u003c/h2>\n      \u003cp class=\"syn-muted\">A clearer way to manage your work.\u003c/p>\n    \u003c/section>\n    \u003cnav class=\"syn-stack\" aria-label=\"Product links\">\n      \u003cstrong>Product\u003c/strong>\n      \u003ca class=\"syn-list-row\" href=\"/features\">Features\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/pricing\">Pricing\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/integrations\">Integrations\u003c/a>\n    \u003c/nav>\n    \u003cnav class=\"syn-stack\" aria-label=\"Resources links\">\n      \u003cstrong>Resources\u003c/strong>\n      \u003ca class=\"syn-list-row\" href=\"/docs\">Documentation\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/guides\">Guides\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/support\">Support\u003c/a>\n    \u003c/nav>\n    \u003cnav class=\"syn-stack\" aria-label=\"Company and legal links\">\n      \u003cstrong>Company\u003c/strong>\n      \u003ca class=\"syn-list-row\" href=\"/about\">About\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/privacy\">Privacy\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/terms\">Terms\u003c/a>\n    \u003c/nav>\n  \u003c/div>\n  \u003cp class=\"syn-caption\">Example links and company details; replace before publishing.\u003c/p>\n\u003c/footer>",
    "keywords": "Four-column sitemap footer Responsive product, resource, company and legal navigation groups. footer sitemap columns links",
    "kind": "block",
    "category": "Navigation",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-footer-newsletter",
    "title": "Newsletter and links footer",
    "module": "syntyr.core.css",
    "description": "Email subscription example beside site links; requires a host-owned backend.",
    "html": "\u003cfooter class=\"syn-root syn-region syn-stack\" data-syn-theme=\"studio\" aria-label=\"Example newsletter site footer\">\n  \u003cdiv class=\"syn-grid\">\n    \u003csection class=\"syn-stack\" aria-labelledby=\"syn-newsletter-footer-title\">\n      \u003ch2 class=\"syn-heading\" id=\"syn-newsletter-footer-title\">The Field Notes\u003c/h2>\n      \u003cp class=\"syn-muted\">Occasional ideas for more thoughtful digital products.\u003c/p>\n      \u003cform class=\"syn-stack\" action=\"/newsletter/subscribe\" method=\"post\">\n        \u003clabel class=\"syn-label\" for=\"syn-footer-newsletter-email\">Email address\u003c/label>\n        \u003cdiv class=\"syn-inline\">\n          \u003cinput class=\"syn-input\" id=\"syn-footer-newsletter-email\" name=\"email\" type=\"email\" autocomplete=\"email\" required>\n          \u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Subscribe\u003c/button>\n        \u003c/div>\n        \u003cp class=\"syn-caption\">Example form only. Connect server validation, consent, CSRF protection and unsubscribe handling.\u003c/p>\n      \u003c/form>\n    \u003c/section>\n    \u003cnav class=\"syn-stack\" aria-label=\"Footer navigation\">\n      \u003cstrong>Explore\u003c/strong>\n      \u003ca class=\"syn-list-row\" href=\"/articles\">Articles\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/about\">About\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/contact\">Contact\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/privacy\">Privacy\u003c/a>\n    \u003c/nav>\n  \u003c/div>\n  \u003cp class=\"syn-caption\">Illustrative business and subscription details; replace before publishing.\u003c/p>\n\u003c/footer>",
    "keywords": "Newsletter and links footer Email subscription example beside site links; requires a host-owned backend. footer newsletter subscription form",
    "kind": "block",
    "category": "Navigation",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-mega-navigation",
    "title": "Native expandable mega menu",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Keyboard-friendly disclosure with grouped destination links and no menu runtime.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-label=\"Expandable website navigation example\">\n  \u003cnav aria-label=\"Products and resources\" class=\"syn-stack\">\n    \u003cdiv class=\"syn-inline\" style=\"--syn-inline-justify:space-between\">\n      \u003ca class=\"syn-logo\" href=\"/\">NORTH / STUDIO\u003c/a>\n      \u003ca class=\"syn-button syn-button--outline\" href=\"/contact\">Get in touch\u003c/a>\n    \u003c/div>\n    \u003cdetails class=\"syn-details\" open>\n      \u003csummary>Explore our solutions\u003c/summary>\n      \u003cdiv class=\"syn-stack\">\n        \u003cp class=\"syn-muted\">Browse product areas or jump straight to a guide.\u003c/p>\n        \u003cdiv class=\"syn-feature-grid\">\n          \u003csection class=\"syn-feature-card\">\n            \u003ch2 class=\"syn-heading\">Products\u003c/h2>\n            \u003cul class=\"syn-stack\">\n              \u003cli>\u003ca href=\"/products/analytics\">Analytics platform\u003c/a>\u003c/li>\n              \u003cli>\u003ca href=\"/products/automation\">Workflow automation\u003c/a>\u003c/li>\n            \u003c/ul>\n          \u003c/section>\n          \u003csection class=\"syn-feature-card\">\n            \u003ch2 class=\"syn-heading\">Resources\u003c/h2>\n            \u003cul class=\"syn-stack\">\n              \u003cli>\u003ca href=\"/docs\">Documentation\u003c/a>\u003c/li>\n              \u003cli>\u003ca href=\"/journal\">Journal\u003c/a>\u003c/li>\n            \u003c/ul>\n          \u003c/section>\n        \u003c/div>\n      \u003c/div>\n    \u003c/details>\n  \u003c/nav>\n\u003c/section>",
    "keywords": "Native expandable mega menu Keyboard-friendly disclosure with grouped destination links and no menu runtime. mega menu navigation disclosure site",
    "kind": "block",
    "category": "Navigation",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/overlays.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-docs-layout",
    "title": "Documentation page",
    "module": "syntyr.core.css",
    "description": "Documentation navigation, breadcrumb and article content.",
    "html": "\u003csection class=\"syn-root syn-shell\" data-syn-theme=\"studio\" aria-labelledby=\"syn-docs-heading\">\n  \u003cnav class=\"syn-breadcrumbs\" aria-label=\"Breadcrumb\">\u003col>\u003cli>\u003ca href=\"/docs\">Docs\u003c/a>\u003c/li>\u003cli aria-current=\"page\">Getting started\u003c/li>\u003c/ol>\u003c/nav>\n  \u003cdiv class=\"syn-sidecar\">\n    \u003carticle>\u003ch2 class=\"syn-title\" id=\"syn-docs-heading\">Getting started\u003c/h2>\n      \u003cp>Import the version-pinned stylesheet and wrap your application in a Syntyr root.\u003c/p>\n      \u003cpre class=\"syn-code\">\u003ccode>&lt;main class=\"syn-root\"&gt;Hello world&lt;/main&gt;\u003c/code>\u003c/pre>\n      \u003ch3 id=\"syn-docs-next\">Next steps\u003c/h3>\u003cp>Explore composable components and semantic forms.\u003c/p>\n      \u003ca href=\"/docs/components\">Browse components\u003c/a>\n    \u003c/article>\n    \u003cnav class=\"syn-panel\" aria-label=\"Documentation sections\">\u003ch2 class=\"syn-heading\">Guides\u003c/h2>\n      \u003cul class=\"syn-list-group\" role=\"list\">\n        \u003cli>\u003ca class=\"syn-list-row\" href=\"/docs/start\" aria-current=\"page\">Getting started\u003c/a>\u003c/li>\n        \u003cli>\u003ca class=\"syn-list-row\" href=\"/docs/components\">Components\u003c/a>\u003c/li>\n        \u003cli>\u003ca class=\"syn-list-row\" href=\"/docs/themes\">Themes\u003c/a>\u003c/li>\n      \u003c/ul>\n    \u003c/nav>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Documentation page Documentation navigation, breadcrumb and article content. documentation sidebar technical",
    "kind": "block",
    "category": "Technical",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-content-collection",
    "title": "Filterable content collection",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Loop-style article cards with real GET search, taxonomy selection and pagination.",
    "html": "\u003csection class=\"syn-root syn-region syn-stack\" data-syn-theme=\"studio\" aria-labelledby=\"syn-collection-heading\">\n  \u003cheader class=\"syn-stack\">\n    \u003cp class=\"syn-eyebrow\">THE JOURNAL\u003c/p>\n    \u003ch2 class=\"syn-section-heading\" id=\"syn-collection-heading\">Ideas for practical teams\u003c/h2>\n    \u003cp class=\"syn-muted\">A reusable archive: the host server supplies matching items and pagination.\u003c/p>\n  \u003c/header>\n  \u003cform class=\"syn-filter-bar\" method=\"get\" action=\"/journal\" role=\"search\" aria-label=\"Filter articles\">\n    \u003cdiv class=\"syn-filter-field syn-filter-field--query\">\n      \u003clabel class=\"syn-label\" for=\"syn-collection-search\">Search articles\u003c/label>\n      \u003cinput class=\"syn-input\" id=\"syn-collection-search\" type=\"search\" name=\"q\" placeholder=\"Search the journal\">\n    \u003c/div>\n    \u003cdiv class=\"syn-filter-field\">\n      \u003clabel class=\"syn-label\" for=\"syn-collection-category\">Topic\u003c/label>\n      \u003cselect class=\"syn-select\" id=\"syn-collection-category\" name=\"category\">\n        \u003coption value=\"\">All topics\u003c/option>\n        \u003coption value=\"engineering\">Engineering\u003c/option>\n        \u003coption value=\"design\">Design\u003c/option>\n      \u003c/select>\n    \u003c/div>\n    \u003cdiv class=\"syn-filter-actions\">\u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Find articles\u003c/button>\u003c/div>\n  \u003c/form>\n  \u003cdiv class=\"syn-feature-grid\">\n    \u003carticle class=\"syn-feature-card syn-stack\">\n      \u003cspan class=\"syn-badge\">Engineering\u003c/span>\n      \u003ch3 class=\"syn-heading\">\u003ca href=\"/journal/accessible-forms\">Forms that work for everyone\u003c/a>\u003c/h3>\n      \u003cp class=\"syn-muted\">Why native controls are a strong foundation for production forms.\u003c/p>\n      \u003cp class=\"syn-caption\">\u003ctime datetime=\"2026-10-19\">October 19, 2026\u003c/time> \u00b7 5 min read\u003c/p>\n    \u003c/article>\n    \u003carticle class=\"syn-feature-card syn-stack\">\n      \u003cspan class=\"syn-badge\">Design\u003c/span>\n      \u003ch3 class=\"syn-heading\">\u003ca href=\"/journal/clear-layouts\">Make dense pages easier to scan\u003c/a>\u003c/h3>\n      \u003cp class=\"syn-muted\">Build responsive hierarchy using existing layout primitives.\u003c/p>\n      \u003cp class=\"syn-caption\">\u003ctime datetime=\"2026-10-26\">October 26, 2026\u003c/time> \u00b7 4 min read\u003c/p>\n    \u003c/article>\n    \u003carticle class=\"syn-feature-card syn-stack\">\n      \u003cspan class=\"syn-badge\">Engineering\u003c/span>\n      \u003ch3 class=\"syn-heading\">\u003ca href=\"/journal/steady-components\">Components built to last\u003c/a>\u003c/h3>\n      \u003cp class=\"syn-muted\">A practical approach to stable tokens and low-maintenance HTML.\u003c/p>\n      \u003cp class=\"syn-caption\">\u003ctime datetime=\"2026-11-02\">November 2, 2026\u003c/time> \u00b7 7 min read\u003c/p>\n    \u003c/article>\n  \u003c/div>\n  \u003cnav class=\"syn-pagination\" aria-label=\"Pagination\">\n    \u003ca class=\"syn-page-link\" href=\"/journal?page=1\" aria-current=\"page\">1\u003c/a>\n    \u003ca class=\"syn-page-link\" href=\"/journal?page=2\">2\u003c/a>\n    \u003ca class=\"syn-page-link\" href=\"/journal?page=2\" aria-label=\"Next page\">Next\u003c/a>\n  \u003c/nav>\n\u003c/section>",
    "keywords": "Filterable content collection Loop-style article cards with real GET search, taxonomy selection and pagination. loop grid archive blog category filters",
    "kind": "block",
    "category": "Publishing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-product-collection",
    "title": "Product collection cards",
    "module": "syntyr.core.css",
    "description": "Product catalog cards with explicit price and detail links.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-collection\">\n  \u003ch2 id=\"syn-collection\" class=\"syn-heading\">Featured collection\u003c/h2>\n  \u003cdiv class=\"syn-grid\">\n    \u003carticle class=\"syn-panel\">\u003cp class=\"syn-eyebrow\">EVERYDAY\u003c/p>\u003ch3>Desk notebook\u003c/h3>\u003cp>Plain-paper notebook for planning.\u003c/p>\u003cp>\u003cstrong>$18.00\u003c/strong>\u003c/p>\u003ca href=\"/products/notebook\">View notebook\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-panel\">\u003cp class=\"syn-eyebrow\">ESSENTIAL\u003c/p>\u003ch3>Canvas case\u003c/h3>\u003cp>A compact case for small essentials.\u003c/p>\u003cp>\u003cstrong>$24.00\u003c/strong>\u003c/p>\u003ca href=\"/products/canvas-case\">View canvas case\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-panel\">\u003cp class=\"syn-eyebrow\">WORKSPACE\u003c/p>\u003ch3>Daily planner\u003c/h3>\u003cp>A simple structure for each day.\u003c/p>\u003cp>\u003cstrong>$21.00\u003c/strong>\u003c/p>\u003ca href=\"/products/planner\">View planner\u003c/a>\u003c/article>\n  \u003c/div>\n  \u003cp class=\"syn-caption\">Fictional products and prices; no checkout behavior is provided.\u003c/p>\n\u003c/section>",
    "keywords": "Product collection cards Product catalog cards with explicit price and detail links. ecommerce products catalog",
    "kind": "block",
    "category": "Commerce",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-category-showcase",
    "title": "Shop category highlights",
    "module": "syntyr.core.css",
    "description": "A merchandise category section with links instead of fabricated checkout controls.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-shop-categories\">\n  \u003ch2 id=\"syn-shop-categories\" class=\"syn-heading\">Explore the collection\u003c/h2>\n  \u003cdiv class=\"syn-grid\">\n    \u003carticle class=\"syn-panel\">\u003cp class=\"syn-eyebrow\">01\u003c/p>\u003ch3>Writing tools\u003c/h3>\u003cp>Useful objects for capturing ideas.\u003c/p>\u003ca href=\"/shop/writing\">Browse writing tools\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-panel\">\u003cp class=\"syn-eyebrow\">02\u003c/p>\u003ch3>Desk essentials\u003c/h3>\u003cp>Simple products for daily work.\u003c/p>\u003ca href=\"/shop/desk\">Browse desk essentials\u003c/a>\u003c/article>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Shop category highlights A merchandise category section with links instead of fabricated checkout controls. shop categories merchandising",
    "kind": "block",
    "category": "Commerce",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-feature-spotlight",
    "title": "Feature spotlight",
    "module": "syntyr.core.css",
    "description": "An editorial split section with a concrete feature benefit and a complementary product detail.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"feature-spotlight-heading\">\n  \u003cdiv class=\"syn-sidecar\">\n    \u003cdiv>\n      \u003cp class=\"syn-eyebrow\">PRODUCT / FEATURE\u003c/p>\n      \u003ch2 class=\"syn-heading\" id=\"feature-spotlight-heading\">Stay on top of every handoff.\u003c/h2>\n      \u003cp class=\"syn-lede\">One clear place to review owners, deadlines, and next steps.\u003c/p>\n      \u003ca class=\"syn-button syn-button--primary\" href=\"/features\">Explore features\u003c/a>\n    \u003c/div>\n    \u003caside class=\"syn-panel\" aria-label=\"Illustrative task status\">\n      \u003cp class=\"syn-caption\">EXAMPLE TASK\u003c/p>\n      \u003ch3 class=\"syn-heading\">Review proposal\u003c/h3>\n      \u003cp>\u003cspan class=\"syn-badge\">Ready for review\u003c/span>\u003c/p>\n      \u003cp class=\"syn-muted\">Owner: Sample team \u00b7 Due: Next week\u003c/p>\n    \u003c/aside>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Feature spotlight An editorial split section with a concrete feature benefit and a complementary product detail. feature spotlight split landing layout",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-trust-assurance",
    "title": "Trust and assurance section",
    "module": "syntyr.core.css",
    "description": "Transparent questions to ask about security, reliability, and data handling; not certification claims.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"trust-assurance-heading\">\n  \u003ch2 class=\"syn-heading\" id=\"trust-assurance-heading\">Trust needs evidence.\u003c/h2>\n  \u003cp>Replace these sample prompts with verified policies and public documentation.\u003c/p>\n  \u003cul class=\"syn-grid\">\n    \u003cli class=\"syn-panel\">\u003ch3 class=\"syn-heading\">Access controls\u003c/h3>\u003cp>Describe how permissions are enforced and audited.\u003c/p>\u003c/li>\n    \u003cli class=\"syn-panel\">\u003ch3 class=\"syn-heading\">Data handling\u003c/h3>\u003cp>Publish retention, export and deletion policies.\u003c/p>\u003c/li>\n    \u003cli class=\"syn-panel\">\u003ch3 class=\"syn-heading\">Incident response\u003c/h3>\u003cp>Explain reporting channels and response expectations.\u003c/p>\u003c/li>\n  \u003c/ul>\n  \u003ca href=\"/security\">Read our documented practices\u003c/a>\n\u003c/section>",
    "keywords": "Trust and assurance section Transparent questions to ask about security, reliability, and data handling; not certification claims. trust security assurance compliance marketing",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-event-registration",
    "title": "Event registration section",
    "module": "syntyr.core.css",
    "description": "An agenda and accessible native signup form; your server must implement registration.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"event-registration-heading\">\n  \u003ch2 class=\"syn-heading\" id=\"event-registration-heading\">Join a product workshop\u003c/h2>\n  \u003cp>\u003ctime datetime=\"2026-12-03T14:00:00Z\">December 3, 2026 at 14:00 UTC\u003c/time> \u00b7 Online\u003c/p>\n  \u003cp class=\"syn-muted\">Illustrative event. Replace the date and submission route.\u003c/p>\n  \u003cform class=\"syn-form\" action=\"/events/register\" method=\"post\">\n    \u003clabel class=\"syn-label\" for=\"event-register-email\">Email address\u003c/label>\n    \u003cinput class=\"syn-input\" id=\"event-register-email\" name=\"email\" type=\"email\"\n           autocomplete=\"email\" required>\n    \u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Request a seat\u003c/button>\n  \u003c/form>\n\u003c/section>",
    "keywords": "Event registration section An agenda and accessible native signup form; your server must implement registration. event registration webinar signup marketing form",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/forms.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-help-center",
    "title": "Help center landing",
    "module": "syntyr.core.css",
    "description": "A searchable-looking help index built from real navigation links, not a fake search control.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"help-center-heading\">\n  \u003ch2 class=\"syn-heading\" id=\"help-center-heading\">How can we help?\u003c/h2>\n  \u003cp class=\"syn-muted\">Start with the topic that matches your question.\u003c/p>\n  \u003cnav aria-label=\"Help categories\">\n    \u003cul class=\"syn-grid\">\n      \u003cli class=\"syn-panel\">\u003ch3 class=\"syn-heading\">\u003ca href=\"/help/getting-started\">Getting started\u003c/a>\u003c/h3>\u003cp>Accounts, setup, and your first project.\u003c/p>\u003c/li>\n      \u003cli class=\"syn-panel\">\u003ch3 class=\"syn-heading\">\u003ca href=\"/help/billing\">Billing and plans\u003c/a>\u003c/h3>\u003cp>Invoices, subscriptions, and receipts.\u003c/p>\u003c/li>\n      \u003cli class=\"syn-panel\">\u003ch3 class=\"syn-heading\">\u003ca href=\"/help/security\">Account security\u003c/a>\u003c/h3>\u003cp>Access and sign-in guidance.\u003c/p>\u003c/li>\n    \u003c/ul>\n  \u003c/nav>\n\u003c/section>",
    "keywords": "Help center landing A searchable-looking help index built from real navigation links, not a fake search control. help support knowledgebase navigation layout",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-notification-center",
    "title": "Notification center",
    "module": "syntyr.core.css",
    "description": "Time-ordered notifications with visible status labels and real detail destinations.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"notification-center-heading\">\n  \u003ch2 class=\"syn-heading\" id=\"notification-center-heading\">Recent notifications\u003c/h2>\n  \u003col class=\"syn-stack\">\n    \u003cli class=\"syn-panel\">\n      \u003ch3 class=\"syn-heading\">New review requested \u003cspan class=\"syn-badge\">Unread\u003c/span>\u003c/h3>\n      \u003cp>A teammate requested your review of a draft.\u003c/p>\n      \u003cp>\u003ctime datetime=\"2026-11-22T10:00:00Z\">November 22, 10:00 UTC\u003c/time> \u00b7 \u003ca href=\"/notifications/review\">View request\u003c/a>\u003c/p>\n    \u003c/li>\n    \u003cli class=\"syn-panel\">\n      \u003ch3 class=\"syn-heading\">Export finished\u003c/h3>\n      \u003cp>A sample export is ready to inspect.\u003c/p>\n      \u003cp>\u003ctime datetime=\"2026-11-21T16:30:00Z\">November 21, 16:30 UTC\u003c/time> \u00b7 \u003ca href=\"/notifications/export\">View export\u003c/a>\u003c/p>\n    \u003c/li>\n  \u003c/ol>\n\u003c/section>",
    "keywords": "Notification center Time-ordered notifications with visible status labels and real detail destinations. inbox alerts notification activity layout",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-api-endpoint-reference",
    "title": "API endpoint reference",
    "module": "syntyr.core.css",
    "description": "Readable example request and response, with method, route, and JSON; your API owns behavior.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"api-endpoint-heading\">\n  \u003cp class=\"syn-eyebrow\">REFERENCE / ILLUSTRATIVE\u003c/p>\n  \u003ch2 class=\"syn-heading\" id=\"api-endpoint-heading\">List example records\u003c/h2>\n  \u003cp>\u003ccode>GET /v1/records\u003c/code> \u00b7 Sample contract, not a live endpoint.\u003c/p>\n  \u003ch3 class=\"syn-heading\">Request\u003c/h3>\n  \u003cpre class=\"syn-code-scroll\" tabindex=\"0\" role=\"region\" aria-label=\"Example API request\">\u003ccode>GET /v1/records?limit=10\u003c/code>\u003c/pre>\n  \u003ch3 class=\"syn-heading\">Example response\u003c/h3>\n  \u003cpre class=\"syn-code-scroll\" tabindex=\"0\" role=\"region\" aria-label=\"Example JSON response\">\u003ccode>{\n  \"items\": [{\"id\": \"example-1\", \"status\": \"ready\"}],\n  \"next\": null\n}\u003c/code>\u003c/pre>\n  \u003ca href=\"/docs/api\">Full API reference\u003c/a>\n\u003c/section>",
    "keywords": "API endpoint reference Readable example request and response, with method, route, and JSON; your API owns behavior. api endpoint documentation technical code",
    "kind": "block",
    "category": "Technical",
    "source_files": [
      "src/base.css",
      "src/components/data.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-scrollable-card-rail",
    "title": "Scrollable product card rail",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "An accessible, CSS-only horizontal collection for feature, portfolio or editorial cards.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-scroll-collection-title\">\n  \u003cheader class=\"syn-page-header\">\n    \u003cdiv>\u003cp class=\"syn-eyebrow\">EXPLORE THE PLATFORM\u003c/p>\u003ch2 id=\"syn-scroll-collection-title\" class=\"syn-heading\">Built for the whole team\u003c/h2>\n      \u003cp class=\"syn-muted\">An overflow-friendly collection of independent cards. Scroll sideways for more.\u003c/p>\u003c/div>\n    \u003ca class=\"syn-button syn-button--outline\" href=\"/features\">All features\u003c/a>\n  \u003c/header>\n  \u003cdiv class=\"syn-scroll-rail\" role=\"region\" tabindex=\"0\" aria-label=\"Product highlights, scroll horizontally for additional cards\">\n    \u003carticle class=\"syn-evidence-card\">\n      \u003cdiv class=\"syn-evidence-media syn-evidence-media--placeholder\" aria-hidden=\"true\">01 / REPORTS\u003c/div>\n      \u003cdiv class=\"syn-evidence-body\">\u003ch3>Reports without friction\u003c/h3>\u003cp>Give your team a shared view of the latest numbers.\u003c/p>\n        \u003ca href=\"/features/reports\">Explore reporting\u003c/a>\u003c/div>\n    \u003c/article>\n    \u003carticle class=\"syn-evidence-card\">\n      \u003cdiv class=\"syn-evidence-media syn-evidence-media--placeholder\" aria-hidden=\"true\">02 / WORKFLOWS\u003c/div>\n      \u003cdiv class=\"syn-evidence-body\">\u003ch3>Work moves forward\u003c/h3>\u003cp>Track owners, due dates, approvals and handoffs.\u003c/p>\n        \u003ca href=\"/features/workflows\">Explore workflows\u003c/a>\u003c/div>\n    \u003c/article>\n    \u003carticle class=\"syn-evidence-card\">\n      \u003cdiv class=\"syn-evidence-media syn-evidence-media--placeholder\" aria-hidden=\"true\">03 / CONNECT\u003c/div>\n      \u003cdiv class=\"syn-evidence-body\">\u003ch3>Connect your tools\u003c/h3>\u003cp>Bring key records together without switching tabs.\u003c/p>\n        \u003ca href=\"/features/integrations\">Explore integrations\u003c/a>\u003c/div>\n    \u003c/article>\n    \u003carticle class=\"syn-evidence-card\">\n      \u003cdiv class=\"syn-evidence-media syn-evidence-media--placeholder\" aria-hidden=\"true\">04 / CONTROL\u003c/div>\n      \u003cdiv class=\"syn-evidence-body\">\u003ch3>Stay in control\u003c/h3>\u003cp>See permission scopes and operational history.\u003c/p>\n        \u003ca href=\"/features/security\">Explore security\u003c/a>\u003c/div>\n    \u003c/article>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Scrollable product card rail An accessible, CSS-only horizontal collection for feature, portfolio or editorial cards. carousel scroll cards features",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-bento-feature-grid",
    "title": "Responsive bento feature grid",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "A container-aware asymmetric feature section using composable cards.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-bento-title\">\n  \u003cheader>\u003cp class=\"syn-eyebrow\">WHY TEAMS CHOOSE US\u003c/p>\u003ch2 id=\"syn-bento-title\" class=\"syn-heading\">One clear place to get work done\u003c/h2>\n    \u003cp class=\"syn-muted\">A container-aware bento layout built from ordinary semantic cards.\u003c/p>\u003c/header>\n  \u003cdiv class=\"syn-bento-grid\">\n    \u003carticle class=\"syn-feature-card syn-surface--accent syn-bento-card--wide\">\n      \u003cp class=\"syn-eyebrow\">VISIBILITY\u003c/p>\u003ch3>See the complete picture\u003c/h3>\n      \u003cp>Combine your pipeline, project milestones and operational signals without hopping between tools.\u003c/p>\n      \u003cdl class=\"syn-record-fields\">\u003cdiv>\u003cdt>Open projects\u003c/dt>\u003cdd>24 (sample)\u003c/dd>\u003c/div>\n        \u003cdiv>\u003cdt>Items needing review\u003c/dt>\u003cdd>3 (sample)\u003c/dd>\u003c/div>\u003c/dl>\n      \u003ca href=\"/features/overview\">Explore the overview\u003c/a>\n    \u003c/article>\n    \u003carticle class=\"syn-feature-card\">\u003cp class=\"syn-eyebrow\">SECURITY\u003c/p>\u003ch3>Know who can do what\u003c/h3>\n      \u003cp>Organize members and workspaces with clear permissions.\u003c/p>\u003ca href=\"/features/permissions\">Learn about access\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-feature-card\">\u003cp class=\"syn-eyebrow\">AUTOMATION\u003c/p>\u003ch3>Make repeat work simpler\u003c/h3>\n      \u003cp>Present each workflow step and its owner in context.\u003c/p>\u003ca href=\"/features/automation\">Explore workflows\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-feature-card\">\u003cp class=\"syn-eyebrow\">REPORTING\u003c/p>\u003ch3>Share results with clarity\u003c/h3>\n      \u003cp>Prepare actionable summaries that make sense to every stakeholder.\u003c/p>\u003ca href=\"/features/analytics\">Explore analytics\u003c/a>\u003c/article>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Responsive bento feature grid A container-aware asymmetric feature section using composable cards. bento features grid",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-hero-product-preview",
    "title": "Product screenshot hero",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Split-screen product hero with semantic CSS-only mock dashboard content.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-hero-preview-title\">\n  \u003cdiv class=\"syn-showcase\">\n    \u003cdiv class=\"syn-showcase-copy\">\n      \u003cp class=\"syn-eyebrow\">A SIMPLER WAY TO OPERATE\u003c/p>\n      \u003ch2 id=\"syn-hero-preview-title\" class=\"syn-fluid-display\">Your work, finally in focus.\u003c/h2>\n      \u003cp class=\"syn-lede\">Plan work, keep stakeholders aligned and understand what happens next from one calm workspace.\u003c/p>\n      \u003cdiv class=\"syn-actions\">\u003ca class=\"syn-button syn-button--primary\" href=\"/start\">Start free\u003c/a>\n        \u003ca class=\"syn-button syn-button--outline\" href=\"/demo\">See the demo\u003c/a>\u003c/div>\n      \u003cp class=\"syn-caption\">Illustrative product presentation, not a live dashboard.\u003c/p>\n    \u003c/div>\n    \u003cdiv class=\"syn-showcase-visual\" role=\"region\" aria-label=\"Illustrative product dashboard\">\n      \u003cdiv class=\"syn-app-card\">\n        \u003cheader class=\"syn-app-card-header\">\u003ch3>Operations overview\u003c/h3>\u003cspan class=\"syn-badge\">Example\u003c/span>\u003c/header>\n        \u003cdiv class=\"syn-kpi-grid\">\n          \u003cdiv class=\"syn-panel\">\u003cp class=\"syn-caption\">Active projects\u003c/p>\u003cstrong>24\u003c/strong>\u003c/div>\n          \u003cdiv class=\"syn-panel\">\u003cp class=\"syn-caption\">Pending review\u003c/p>\u003cstrong>3\u003c/strong>\u003c/div>\n        \u003c/div>\n        \u003cdiv class=\"syn-table-wrap\" role=\"region\" tabindex=\"0\" aria-label=\"Illustrative dashboard records, scroll for more columns\">\n          \u003ctable class=\"syn-table syn-table--readable\">\u003ccaption>Recent work (sample data)\u003c/caption>\n            \u003cthead>\u003ctr>\u003cth scope=\"col\">Workstream\u003c/th>\u003cth scope=\"col\">Owner\u003c/th>\u003cth scope=\"col\">State\u003c/th>\u003c/tr>\u003c/thead>\n            \u003ctbody>\u003ctr>\u003cth scope=\"row\">Website release\u003c/th>\u003ctd>Design\u003c/td>\u003ctd>In review\u003c/td>\u003c/tr>\n              \u003ctr>\u003cth scope=\"row\">Customer onboarding\u003c/th>\u003ctd>Operations\u003c/td>\u003ctd>Active\u003c/td>\u003c/tr>\u003c/tbody>\n          \u003c/table>\n        \u003c/div>\n      \u003c/div>\n    \u003c/div>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Product screenshot hero Split-screen product hero with semantic CSS-only mock dashboard content. hero product showcase",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/data.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-feature-spotlight-detail",
    "title": "Split feature detail spotlight",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Full split section with illustration, record details and activity timeline.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-feature-spotlight-title\">\n  \u003cdiv class=\"syn-showcase\">\n    \u003cdiv class=\"syn-showcase-copy\">\n      \u003cp class=\"syn-eyebrow\">KEEP EVERYONE ALIGNED\u003c/p>\n      \u003ch2 id=\"syn-feature-spotlight-title\" class=\"syn-heading\">Decisions have context.\u003c/h2>\n      \u003cp>Each update can have an owner, a timestamp and a next action. Bring the details together in a single readable record.\u003c/p>\n      \u003cul>\u003cli>Understand the latest changes.\u003c/li>\u003cli>Locate the next step.\u003c/li>\u003cli>Keep relevant history in view.\u003c/li>\u003c/ul>\n      \u003ca class=\"syn-button syn-button--outline\" href=\"/features/activity\">Learn about activity\u003c/a>\n    \u003c/div>\n    \u003cdiv class=\"syn-showcase-visual\">\n      \u003cdiv class=\"syn-app-card\">\n        \u003cheader class=\"syn-app-card-header\">\u003ch3>Project detail\u003c/h3>\u003cspan class=\"syn-badge\">In progress\u003c/span>\u003c/header>\n        \u003cdl class=\"syn-record-fields\">\n          \u003cdiv>\u003cdt>Owner\u003c/dt>\u003cdd>Operations team\u003c/dd>\u003c/div>\n          \u003cdiv>\u003cdt>Milestone\u003c/dt>\u003cdd>Content review\u003c/dd>\u003c/div>\n          \u003cdiv>\u003cdt>Next step\u003c/dt>\u003cdd>Confirm delivery\u003c/dd>\u003c/div>\n        \u003c/dl>\n        \u003col class=\"syn-activity-timeline\">\n          \u003cli>\u003cstrong>Plan approved\u003c/strong>\u003ctime datetime=\"2026-10-03\">Oct 3\u003c/time>\u003c/li>\n          \u003cli>\u003cstrong>Review requested\u003c/strong>\u003ctime datetime=\"2026-10-04\">Oct 4\u003c/time>\u003c/li>\n        \u003c/ol>\n      \u003c/div>\n    \u003c/div>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Split feature detail spotlight Full split section with illustration, record details and activity timeline. features showcase split",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-customer-case-study",
    "title": "Customer case study detail",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "A complete editorial case-study layout with honest illustrative metrics.",
    "html": "\u003carticle class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-case-study-title\">\n  \u003cheader class=\"syn-site-hero\">\n    \u003cp class=\"syn-eyebrow\">CUSTOMER STORY / ILLUSTRATIVE EXAMPLE\u003c/p>\n    \u003ch2 id=\"syn-case-study-title\" class=\"syn-site-heading\">More clarity in every handoff.\u003c/h2>\n    \u003cp class=\"syn-lede\">How a fictional services team could organize its work in one place.\u003c/p>\n    \u003cp class=\"syn-caption\">This is sample editorial content. Replace it with a verified customer story before publishing.\u003c/p>\n  \u003c/header>\n  \u003csection class=\"syn-region\" aria-labelledby=\"syn-case-results-title\">\n    \u003ch3 id=\"syn-case-results-title\">Illustrative outcomes\u003c/h3>\n    \u003cdiv class=\"syn-kpi-grid\">\n      \u003cdiv class=\"syn-panel\">\u003cp class=\"syn-caption\">Teams in one workspace\u003c/p>\u003cstrong>4\u003c/strong>\u003c/div>\n      \u003cdiv class=\"syn-panel\">\u003cp class=\"syn-caption\">Core handoff stages\u003c/p>\u003cstrong>6\u003c/strong>\u003c/div>\n      \u003cdiv class=\"syn-panel\">\u003cp class=\"syn-caption\">Shared project view\u003c/p>\u003cstrong>1\u003c/strong>\u003c/div>\n    \u003c/div>\n  \u003c/section>\n  \u003cdiv class=\"syn-detail-layout\">\n    \u003cdiv class=\"syn-detail-main\">\n      \u003csection class=\"syn-panel\" aria-labelledby=\"syn-case-challenge-title\">\u003ch3 id=\"syn-case-challenge-title\">The challenge\u003c/h3>\n        \u003cp>Requests arrived through separate channels, leaving project owners without a consistent record of decisions.\u003c/p>\u003c/section>\n      \u003csection class=\"syn-panel\" aria-labelledby=\"syn-case-approach-title\">\u003ch3 id=\"syn-case-approach-title\">The approach\u003c/h3>\n        \u003cp>A single intake, a defined set of milestones and shared status reporting created a repeatable workflow.\u003c/p>\u003c/section>\n    \u003c/div>\n    \u003caside class=\"syn-detail-aside syn-panel\" aria-labelledby=\"syn-case-summary-title\">\n      \u003ch3 id=\"syn-case-summary-title\">Story outline\u003c/h3>\n      \u003cdl class=\"syn-record-fields\">\u003cdiv>\u003cdt>Industry\u003c/dt>\u003cdd>Professional services\u003c/dd>\u003c/div>\n        \u003cdiv>\u003cdt>Use case\u003c/dt>\u003cdd>Cross-team coordination\u003c/dd>\u003c/div>\u003c/dl>\n      \u003ca href=\"/stories\">More customer stories\u003c/a>\n    \u003c/aside>\n  \u003c/div>\n\u003c/article>",
    "keywords": "Customer case study detail A complete editorial case-study layout with honest illustrative metrics. case-study story social-proof",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-pricing-comparison",
    "title": "Pricing and feature comparison",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Plan cards and a keyboard-scrollable semantic comparison table.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-pricing-comparison-title\">\n  \u003cheader>\u003cp class=\"syn-eyebrow\">PLANS AND FEATURES\u003c/p>\u003ch2 id=\"syn-pricing-comparison-title\" class=\"syn-heading\">Choose what fits your team\u003c/h2>\n    \u003cp class=\"syn-muted\">Illustrative monthly prices. Confirm final billing terms with your application.\u003c/p>\u003c/header>\n  \u003cdiv class=\"syn-grid\">\n    \u003carticle class=\"syn-panel\">\u003ch3>Starter\u003c/h3>\u003cp class=\"syn-lede\">$29 \u003csmall>/ month\u003c/small>\u003c/p>\n      \u003cp>For individuals getting organized.\u003c/p>\u003ca class=\"syn-button syn-button--outline\" href=\"/checkout/starter\">Choose Starter\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-panel syn-surface--accent\">\u003ch3>Team\u003c/h3>\u003cp class=\"syn-lede\">$79 \u003csmall>/ month\u003c/small>\u003c/p>\n      \u003cp>For growing teams collaborating daily.\u003c/p>\u003ca class=\"syn-button syn-button--primary\" href=\"/checkout/team\">Choose Team\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-panel\">\u003ch3>Scale\u003c/h3>\u003cp class=\"syn-lede\">Custom\u003c/p>\n      \u003cp>For organizations with broader needs.\u003c/p>\u003ca class=\"syn-button syn-button--outline\" href=\"/contact/sales\">Talk to sales\u003c/a>\u003c/article>\n  \u003c/div>\n  \u003cdiv class=\"syn-table-wrap\" role=\"region\" tabindex=\"0\" aria-label=\"Plan feature comparison, scroll horizontally for additional columns\">\n    \u003ctable class=\"syn-table syn-table--readable\">\n      \u003ccaption>Illustrative feature availability by plan\u003c/caption>\n      \u003cthead>\u003ctr>\u003cth scope=\"col\">Capability\u003c/th>\u003cth scope=\"col\">Starter\u003c/th>\u003cth scope=\"col\">Team\u003c/th>\u003cth scope=\"col\">Scale\u003c/th>\u003c/tr>\u003c/thead>\n      \u003ctbody>\n        \u003ctr>\u003cth scope=\"row\">Projects\u003c/th>\u003ctd>5\u003c/td>\u003ctd>Unlimited\u003c/td>\u003ctd>Unlimited\u003c/td>\u003c/tr>\n        \u003ctr>\u003cth scope=\"row\">Team members\u003c/th>\u003ctd>1\u003c/td>\u003ctd>10\u003c/td>\u003ctd>Custom\u003c/td>\u003c/tr>\n        \u003ctr>\u003cth scope=\"row\">Audit history\u003c/th>\u003ctd>Basic\u003c/td>\u003ctd>Extended\u003c/td>\u003ctd>Extended\u003c/td>\u003c/tr>\n        \u003ctr>\u003cth scope=\"row\">Support\u003c/th>\u003ctd>Help center\u003c/td>\u003ctd>Email\u003c/td>\u003ctd>Dedicated\u003c/td>\u003c/tr>\n      \u003c/tbody>\n    \u003c/table>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Pricing and feature comparison Plan cards and a keyboard-scrollable semantic comparison table. pricing comparison plans",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/data.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-auth-sign-up",
    "title": "Account registration screen",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Native sign-up form and next-step guidance with real host routes.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-signup-title\">\n  \u003cdiv class=\"syn-detail-layout\">\n    \u003cdiv class=\"syn-detail-main syn-panel\">\n      \u003cp class=\"syn-eyebrow\">CREATE YOUR ACCOUNT\u003c/p>\n      \u003ch2 id=\"syn-signup-title\" class=\"syn-heading\">Start your workspace\u003c/h2>\n      \u003cp class=\"syn-muted\">Use your work email to create an account. The server must validate identity and credentials.\u003c/p>\n      \u003cform class=\"syn-form\" method=\"post\" action=\"/auth/register\">\n        \u003cdiv class=\"syn-field\">\u003clabel class=\"syn-label\" for=\"syn-signup-name\">Full name\u003c/label>\n          \u003cinput class=\"syn-input\" id=\"syn-signup-name\" name=\"name\" autocomplete=\"name\" required>\u003c/div>\n        \u003cdiv class=\"syn-field\">\u003clabel class=\"syn-label\" for=\"syn-signup-email\">Work email\u003c/label>\n          \u003cinput class=\"syn-input\" id=\"syn-signup-email\" name=\"email\" type=\"email\" autocomplete=\"email\" required>\u003c/div>\n        \u003cdiv class=\"syn-field\">\u003clabel class=\"syn-label\" for=\"syn-signup-password\">Password\u003c/label>\n          \u003cinput class=\"syn-input\" id=\"syn-signup-password\" name=\"password\" type=\"password\" autocomplete=\"new-password\" minlength=\"12\" aria-describedby=\"syn-signup-password-help\" required>\n          \u003cp id=\"syn-signup-password-help\" class=\"syn-help\">Use at least 12 characters. Configure rate limiting, secure sessions and CSRF protection server-side.\u003c/p>\u003c/div>\n        \u003cdiv class=\"syn-field\">\u003clabel>\u003cinput type=\"checkbox\" name=\"accept_terms\" required> I agree to the \u003ca href=\"/terms\">Terms\u003c/a> and \u003ca href=\"/privacy\">Privacy Policy\u003c/a>.\u003c/label>\u003c/div>\n        \u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Create account\u003c/button>\n      \u003c/form>\n      \u003cp>Already have an account? \u003ca href=\"/auth/sign-in\">Sign in\u003c/a>\u003c/p>\n    \u003c/div>\n    \u003csection class=\"syn-detail-aside syn-panel\" aria-labelledby=\"syn-signup-next-title\">\n      \u003ch3 id=\"syn-signup-next-title\">What comes next\u003c/h3>\n      \u003col>\u003cli>Verify your email.\u003c/li>\u003cli>Name your workspace.\u003c/li>\u003cli>Invite teammates when ready.\u003c/li>\u003c/ol>\n      \u003cp>\u003ca href=\"/auth/verify\">Email verification help\u003c/a>\u003c/p>\n    \u003c/section>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Account registration screen Native sign-up form and next-step guidance with real host routes. auth sign-up forms",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/form-composition.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-resource-crud",
    "title": "Resource create and browse screen",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Filterable records, detail navigation and native create form.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-resource-crud-title\">\n  \u003cheader class=\"syn-page-header\">\n    \u003cdiv>\u003ch2 id=\"syn-resource-crud-title\" class=\"syn-heading\">Manage resources\u003c/h2>\u003cp class=\"syn-muted\">Search, inspect and create records with native links and forms.\u003c/p>\u003c/div>\n    \u003ca class=\"syn-button syn-button--outline\" href=\"/resources/export\">Export records\u003c/a>\n  \u003c/header>\n  \u003cdiv class=\"syn-detail-layout\">\n    \u003cdiv class=\"syn-detail-main\">\n      \u003cform class=\"syn-filter-bar\" method=\"get\" action=\"/resources\">\n        \u003cdiv class=\"syn-filter-field syn-filter-field--query\">\u003clabel class=\"syn-label\" for=\"syn-resources-query\">Search resources\u003c/label>\n          \u003cinput id=\"syn-resources-query\" class=\"syn-input\" name=\"q\" type=\"search\" placeholder=\"Name or owner\">\u003c/div>\n        \u003cdiv class=\"syn-filter-actions\">\u003cbutton class=\"syn-button syn-button--outline\" type=\"submit\">Filter\u003c/button>\u003c/div>\n      \u003c/form>\n      \u003cdiv class=\"syn-table-wrap\" role=\"region\" tabindex=\"0\" aria-label=\"Resource records, scroll horizontally for more columns\">\n        \u003ctable class=\"syn-table syn-table--readable\">\u003ccaption>Illustrative resource inventory\u003c/caption>\n          \u003cthead>\u003ctr>\u003cth scope=\"col\">Name\u003c/th>\u003cth scope=\"col\">Owner\u003c/th>\u003cth scope=\"col\">State\u003c/th>\u003cth scope=\"col\">Action\u003c/th>\u003c/tr>\u003c/thead>\n          \u003ctbody>\u003ctr>\u003cth scope=\"row\">Campaign brief\u003c/th>\u003ctd>Creative\u003c/td>\u003ctd>Active\u003c/td>\u003ctd>\u003ca href=\"/resources/brief\">Details\u003c/a>\u003c/td>\u003c/tr>\n            \u003ctr>\u003cth scope=\"row\">Release plan\u003c/th>\u003ctd>Engineering\u003c/td>\u003ctd>Draft\u003c/td>\u003ctd>\u003ca href=\"/resources/release-plan\">Details\u003c/a>\u003c/td>\u003c/tr>\u003c/tbody>\n        \u003c/table>\n      \u003c/div>\n      \u003cp class=\"syn-caption\">Editing and deletion are intentionally delegated to host-owned record routes.\u003c/p>\n    \u003c/div>\n    \u003csection class=\"syn-detail-aside syn-panel\" aria-labelledby=\"syn-resource-add-title\">\n      \u003ch3 id=\"syn-resource-add-title\">Create a resource\u003c/h3>\n      \u003cform class=\"syn-form\" method=\"post\" action=\"/resources\">\n        \u003cdiv class=\"syn-field\">\u003clabel class=\"syn-label\" for=\"syn-resource-name\">Name\u003c/label>\n          \u003cinput class=\"syn-input\" id=\"syn-resource-name\" name=\"name\" required maxlength=\"120\">\u003c/div>\n        \u003cdiv class=\"syn-field\">\u003clabel class=\"syn-label\" for=\"syn-resource-type\">Type\u003c/label>\n          \u003cselect class=\"syn-input\" id=\"syn-resource-type\" name=\"type\" required>\n            \u003coption value=\"document\">Document\u003c/option>\u003coption value=\"task\">Task\u003c/option>\u003coption value=\"asset\">Asset\u003c/option>\u003c/select>\u003c/div>\n        \u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Create resource\u003c/button>\n      \u003c/form>\n      \u003cp class=\"syn-caption\">The backend owns validation, persistence, CSRF protection and permissions.\u003c/p>\n    \u003c/section>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Resource create and browse screen Filterable records, detail navigation and native create form. crud resources table",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/data.css",
      "src/components/form-composition.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-organization-members",
    "title": "Team and invitation management",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Workspace roster, role information and a native invite form.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-org-members-title\">\n  \u003cheader class=\"syn-page-header\">\n    \u003cdiv>\u003cp class=\"syn-eyebrow\">WORKSPACE SETTINGS\u003c/p>\u003ch2 id=\"syn-org-members-title\" class=\"syn-heading\">People and permissions\u003c/h2>\n      \u003cp class=\"syn-muted\">Make membership and role assignments easy to inspect.\u003c/p>\u003c/div>\n    \u003ca class=\"syn-button syn-button--outline\" href=\"/settings/roles\">Role definitions\u003c/a>\n  \u003c/header>\n  \u003cdiv class=\"syn-detail-layout\">\n    \u003cdiv class=\"syn-detail-main\">\n      \u003cdiv class=\"syn-table-wrap\" role=\"region\" tabindex=\"0\" aria-label=\"Workspace members, scroll for additional columns\">\n        \u003ctable class=\"syn-table syn-table--readable\">\u003ccaption>Example workspace membership\u003c/caption>\n          \u003cthead>\u003ctr>\u003cth scope=\"col\">Member\u003c/th>\u003cth scope=\"col\">Email\u003c/th>\u003cth scope=\"col\">Role\u003c/th>\u003cth scope=\"col\">Status\u003c/th>\u003c/tr>\u003c/thead>\n          \u003ctbody>\u003ctr>\u003cth scope=\"row\">Alex Morgan\u003c/th>\u003ctd>alex@example.invalid\u003c/td>\u003ctd>Owner\u003c/td>\u003ctd>Active\u003c/td>\u003c/tr>\n            \u003ctr>\u003cth scope=\"row\">Jordan Lee\u003c/th>\u003ctd>jordan@example.invalid\u003c/td>\u003ctd>Editor\u003c/td>\u003ctd>Invited\u003c/td>\u003c/tr>\u003c/tbody>\n        \u003c/table>\n      \u003c/div>\n      \u003cp>\u003ca href=\"/settings/invitations\">Review pending invitations\u003c/a>\u003c/p>\n    \u003c/div>\n    \u003csection class=\"syn-detail-aside syn-panel\" aria-labelledby=\"syn-org-invite-title\">\n      \u003ch3 id=\"syn-org-invite-title\">Invite someone\u003c/h3>\n      \u003cform class=\"syn-form\" method=\"post\" action=\"/settings/invitations\">\n        \u003cdiv class=\"syn-field\">\u003clabel class=\"syn-label\" for=\"syn-invite-email\">Email address\u003c/label>\n          \u003cinput id=\"syn-invite-email\" class=\"syn-input\" name=\"email\" type=\"email\" autocomplete=\"email\" required>\u003c/div>\n        \u003cdiv class=\"syn-field\">\u003clabel class=\"syn-label\" for=\"syn-invite-role\">Role\u003c/label>\n          \u003cselect class=\"syn-input\" id=\"syn-invite-role\" name=\"role\" required>\n            \u003coption value=\"viewer\">Viewer\u003c/option>\u003coption value=\"editor\">Editor\u003c/option>\u003c/select>\u003c/div>\n        \u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Send invitation\u003c/button>\n      \u003c/form>\n      \u003cp class=\"syn-caption\">Your backend must authorize invitations, enforce role limits and protect mutations against CSRF.\u003c/p>\n    \u003c/section>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Team and invitation management Workspace roster, role information and a native invite form. organization team roles",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/data.css",
      "src/components/form-composition.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-billing-usage",
    "title": "Subscription and usage overview",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Plan details, native metering and invoice history.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-billing-usage-title\">\n  \u003cheader class=\"syn-page-header\">\n    \u003cdiv>\u003cp class=\"syn-eyebrow\">WORKSPACE BILLING\u003c/p>\u003ch2 id=\"syn-billing-usage-title\" class=\"syn-heading\">Subscription and usage\u003c/h2>\n      \u003cp class=\"syn-muted\">Illustrative billing data; payment operations belong to your billing provider and backend.\u003c/p>\u003c/div>\n    \u003ca class=\"syn-button syn-button--outline\" href=\"/billing/payment-method\">Payment methods\u003c/a>\n  \u003c/header>\n  \u003cdiv class=\"syn-grid\">\n    \u003carticle class=\"syn-panel\" aria-labelledby=\"syn-usage-plan-title\">\n      \u003ch3 id=\"syn-usage-plan-title\">Team plan\u003c/h3>\u003cp class=\"syn-lede\">$79 / month\u003c/p>\n      \u003cp>Next scheduled renewal: \u003ctime datetime=\"2027-01-01\">January 1, 2027\u003c/time> (sample)\u003c/p>\n      \u003ca href=\"/billing/plans\">Review plans\u003c/a>\n    \u003c/article>\n    \u003carticle class=\"syn-panel\" aria-labelledby=\"syn-usage-meter-title\">\n      \u003ch3 id=\"syn-usage-meter-title\">Monthly quota\u003c/h3>\n      \u003cp>\u003clabel for=\"syn-usage-meter\">68 of 100 credits used\u003c/label>\u003c/p>\n      \u003cmeter id=\"syn-usage-meter\" min=\"0\" max=\"100\" value=\"68\">68%\u003c/meter>\n      \u003cp class=\"syn-caption\">Resets January 1 (example). The server calculates the authoritative usage.\u003c/p>\n      \u003ca href=\"/billing/usage\">View usage details\u003c/a>\n    \u003c/article>\n  \u003c/div>\n  \u003cdiv class=\"syn-table-wrap\" role=\"region\" tabindex=\"0\" aria-label=\"Billing invoices, scroll horizontally for more columns\">\n    \u003ctable class=\"syn-table syn-table--readable\">\u003ccaption>Example invoice history\u003c/caption>\n      \u003cthead>\u003ctr>\u003cth scope=\"col\">Invoice\u003c/th>\u003cth scope=\"col\">Date\u003c/th>\u003cth scope=\"col\">Amount\u003c/th>\u003cth scope=\"col\">Status\u003c/th>\u003c/tr>\u003c/thead>\n      \u003ctbody>\u003ctr>\u003cth scope=\"row\">\u003ca href=\"/billing/invoices/inv-104\">INV-104\u003c/a>\u003c/th>\u003ctd>\u003ctime datetime=\"2026-11-01\">Nov 1, 2026\u003c/time>\u003c/td>\u003ctd>$79\u003c/td>\u003ctd>Paid\u003c/td>\u003c/tr>\n        \u003ctr>\u003cth scope=\"row\">\u003ca href=\"/billing/invoices/inv-103\">INV-103\u003c/a>\u003c/th>\u003ctd>\u003ctime datetime=\"2026-10-01\">Oct 1, 2026\u003c/time>\u003c/td>\u003ctd>$79\u003c/td>\u003ctd>Paid\u003c/td>\u003c/tr>\u003c/tbody>\n    \u003c/table>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Subscription and usage overview Plan details, native metering and invoice history. billing usage subscription",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/data.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-integration-connection",
    "title": "Integration connection states",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Connection directory with connected, disconnected and error examples.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-integrations-connect-title\">\n  \u003cheader class=\"syn-page-header\">\n    \u003cdiv>\u003ch2 id=\"syn-integrations-connect-title\" class=\"syn-heading\">Connect your tools\u003c/h2>\n      \u003cp class=\"syn-muted\">Connections, permissions and synchronization must be implemented by the host application.\u003c/p>\u003c/div>\n    \u003ca class=\"syn-button syn-button--outline\" href=\"/integrations/logs\">Connection events\u003c/a>\n  \u003c/header>\n  \u003cdiv class=\"syn-grid\">\n    \u003carticle class=\"syn-panel\" aria-labelledby=\"syn-integration-calendar-title\">\n      \u003cheader class=\"syn-app-card-header\">\u003ch3 id=\"syn-integration-calendar-title\">Calendar\u003c/h3>\u003cspan class=\"syn-badge\">Not connected (sample)\u003c/span>\u003c/header>\n      \u003cp>Synchronize project milestones with a calendar provider.\u003c/p>\n      \u003cform method=\"post\" action=\"/integrations/calendar/connect\">\n        \u003cbutton type=\"submit\" class=\"syn-button syn-button--primary\">Connect calendar\u003c/button>\n      \u003c/form>\n    \u003c/article>\n    \u003carticle class=\"syn-panel\" aria-labelledby=\"syn-integration-storage-title\">\n      \u003cheader class=\"syn-app-card-header\">\u003ch3 id=\"syn-integration-storage-title\">File storage\u003c/h3>\u003cspan class=\"syn-badge\">Connected (sample)\u003c/span>\u003c/header>\n      \u003cp>Organize project files beside relevant records.\u003c/p>\n      \u003ca class=\"syn-button syn-button--outline\" href=\"/integrations/storage\">Manage connection\u003c/a>\n    \u003c/article>\n    \u003carticle class=\"syn-panel\" aria-labelledby=\"syn-integration-crm-title\">\n      \u003cheader class=\"syn-app-card-header\">\u003ch3 id=\"syn-integration-crm-title\">CRM\u003c/h3>\u003cspan class=\"syn-badge\">Action required (sample)\u003c/span>\u003c/header>\n      \u003cp>Review the connection scope and any last synchronization failure.\u003c/p>\n      \u003ca class=\"syn-button syn-button--outline\" href=\"/integrations/crm\">Review status\u003c/a>\n    \u003c/article>\n  \u003c/div>\n  \u003cp class=\"syn-caption\">Consent screens, redirects, tokens and real statuses are not implemented by this HTML snippet.\u003c/p>\n\u003c/section>",
    "keywords": "Integration connection states Connection directory with connected, disconnected and error examples. integrations connections status",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-developer-api-settings",
    "title": "API key and webhook settings",
    "module": "syntyr.core.css + syntyr.recipes.css",
    "description": "Masked API-key metadata, secure-endpoint form and documentation routes.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-developer-settings-title\">\n  \u003cheader class=\"syn-page-header\">\n    \u003cdiv>\u003cp class=\"syn-eyebrow\">DEVELOPER WORKSPACE\u003c/p>\u003ch2 id=\"syn-developer-settings-title\" class=\"syn-heading\">API keys and webhooks\u003c/h2>\n      \u003cp class=\"syn-muted\">Manage integration credentials and event delivery from your application.\u003c/p>\u003c/div>\n    \u003ca class=\"syn-button syn-button--outline\" href=\"/docs/api\">API documentation\u003c/a>\n  \u003c/header>\n  \u003cdiv class=\"syn-detail-layout\">\n    \u003cdiv class=\"syn-detail-main syn-panel\">\n      \u003ch3>API keys\u003c/h3>\u003cp class=\"syn-caption\">Masked example identifiers only. Never render live secret values in this table.\u003c/p>\n      \u003cdiv class=\"syn-table-wrap\" role=\"region\" tabindex=\"0\" aria-label=\"API key metadata, scroll for additional columns\">\n        \u003ctable class=\"syn-table syn-table--readable\">\u003ccaption>Example API key metadata\u003c/caption>\n          \u003cthead>\u003ctr>\u003cth scope=\"col\">Name\u003c/th>\u003cth scope=\"col\">Identifier\u003c/th>\u003cth scope=\"col\">Scope\u003c/th>\u003cth scope=\"col\">Created\u003c/th>\u003c/tr>\u003c/thead>\n          \u003ctbody>\u003ctr>\u003cth scope=\"row\">Production sync\u003c/th>\u003ctd>\u003ccode>key_\u20267c2a\u003c/code>\u003c/td>\u003ctd>Read only\u003c/td>\n            \u003ctd>\u003ctime datetime=\"2026-10-15\">Oct 15, 2026\u003c/time>\u003c/td>\u003c/tr>\u003c/tbody>\n        \u003c/table>\n      \u003c/div>\n      \u003cp>\u003ca class=\"syn-button syn-button--primary\" href=\"/settings/api-keys/new\">Create API key\u003c/a>\u003c/p>\n    \u003c/div>\n    \u003csection class=\"syn-detail-aside syn-panel\" aria-labelledby=\"syn-webhook-new-title\">\n      \u003ch3 id=\"syn-webhook-new-title\">New webhook endpoint\u003c/h3>\n      \u003cform class=\"syn-form\" method=\"post\" action=\"/settings/webhooks\">\n        \u003cdiv class=\"syn-field\">\u003clabel class=\"syn-label\" for=\"syn-webhook-url\">HTTPS endpoint URL\u003c/label>\n          \u003cinput class=\"syn-input\" id=\"syn-webhook-url\" name=\"url\" type=\"url\" placeholder=\"Enter an HTTPS endpoint\" pattern=\"https:&#47;&#47;.*\" required>\u003c/div>\n        \u003cdiv class=\"syn-field\">\u003clabel class=\"syn-label\" for=\"syn-webhook-event\">Event\u003c/label>\n          \u003cselect class=\"syn-input\" id=\"syn-webhook-event\" name=\"event\" required>\n            \u003coption value=\"project.created\">project.created\u003c/option>\u003coption value=\"project.updated\">project.updated\u003c/option>\u003c/select>\u003c/div>\n        \u003cbutton class=\"syn-button syn-button--primary\" type=\"submit\">Add endpoint\u003c/button>\n      \u003c/form>\n      \u003cp class=\"syn-caption\">Implement SSRF protections, signing secrets, retries, CSRF defenses and delivery logs server-side.\u003c/p>\n      \u003ca href=\"/settings/webhooks/deliveries\">Review delivery events\u003c/a>\n    \u003c/section>\n  \u003c/div>\n\u003c/section>",
    "keywords": "API key and webhook settings Masked API-key metadata, secure-endpoint form and documentation routes. api-keys webhooks developer",
    "kind": "block",
    "category": "Applications",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/data.css",
      "src/components/form-composition.css",
      "src/components/forms.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css",
      "src/recipes.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-image-gallery",
    "title": "Responsive image gallery",
    "module": "syntyr.core.css",
    "description": "Four original local illustrations in a CSS-only responsive gallery with native full-image links.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-gallery-heading\">\n  \u003cp class=\"syn-eyebrow\">SELECTED IMAGES\u003c/p>\n  \u003ch2 class=\"syn-heading\" id=\"syn-gallery-heading\">A closer look at the work\u003c/h2>\n  \u003cp class=\"syn-muted\">Choose an image to view the full illustration. Replace these original samples with your own optimized photography.\u003c/p>\n  \u003cdiv class=\"syn-image-gallery\">\n    \u003cfigure>\u003ca href=\"../assets/gallery-horizon.svg\" aria-label=\"View coastal horizon at full size\">\u003cimg src=\"../assets/gallery-horizon.svg\" alt=\"Layered coastal hills beneath a warm sunset\" width=\"960\" height=\"640\" loading=\"lazy\" decoding=\"async\">\u003c/a>\u003cfigcaption>01 / Coastal horizon\u003c/figcaption>\u003c/figure>\n    \u003cfigure>\u003ca href=\"../assets/gallery-architecture.svg\" aria-label=\"View architectural study at full size\">\u003cimg src=\"../assets/gallery-architecture.svg\" alt=\"Geometric arches on a sunlit modern building\" width=\"960\" height=\"640\" loading=\"lazy\" decoding=\"async\">\u003c/a>\u003cfigcaption>02 / Architecture study\u003c/figcaption>\u003c/figure>\n    \u003cfigure>\u003ca href=\"../assets/gallery-signal.svg\" aria-label=\"View night skyline at full size\">\u003cimg src=\"../assets/gallery-signal.svg\" alt=\"Illuminated windows in an abstract nighttime city skyline\" width=\"960\" height=\"640\" loading=\"lazy\" decoding=\"async\">\u003c/a>\u003cfigcaption>03 / Night signals\u003c/figcaption>\u003c/figure>\n    \u003cfigure>\u003ca href=\"../assets/gallery-botanical.svg\" aria-label=\"View botanical artwork at full size\">\u003cimg src=\"../assets/gallery-botanical.svg\" alt=\"Overlapping sage green leaves on a dark background\" width=\"960\" height=\"640\" loading=\"lazy\" decoding=\"async\">\u003c/a>\u003cfigcaption>04 / Botanical study\u003c/figcaption>\u003c/figure>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Responsive image gallery Four original local illustrations in a CSS-only responsive gallery with native full-image links. gallery images photography portfolio",
    "kind": "block",
    "category": "Portfolio",
    "source_files": [
      "src/base.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-image-story",
    "title": "Image and story split",
    "module": "syntyr.core.css",
    "description": "A media-and-copy section with semantic figure, responsive image and action.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-image-story-heading\">\n  \u003cdiv class=\"syn-sidecar\">\n    \u003cdiv>\n      \u003cp class=\"syn-eyebrow\">ABOUT THE STUDIO\u003c/p>\n      \u003ch2 class=\"syn-heading\" id=\"syn-image-story-heading\">Thoughtful design for everyday life.\u003c/h2>\n      \u003cp class=\"syn-lede\">We pair clear structure with expressive visuals, so the finished work feels as useful as it looks.\u003c/p>\n      \u003cp class=\"syn-muted\">Start with a narrative, show a real example, and give visitors a destination for more context.\u003c/p>\n      \u003ca class=\"syn-button syn-button--primary\" href=\"/about\">Our approach\u003c/a>\n    \u003c/div>\n    \u003cfigure class=\"syn-media-figure\">\n      \u003cimg src=\"../assets/gallery-architecture.svg\" alt=\"Warm-toned architectural artwork with a pair of arched openings\" width=\"960\" height=\"640\" loading=\"lazy\" decoding=\"async\">\n      \u003cfigcaption>An original illustration; replace with your own project imagery.\u003c/figcaption>\n    \u003c/figure>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Image and story split A media-and-copy section with semantic figure, responsive image and action. image story about feature",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-testimonials-grid",
    "title": "Testimonials grid",
    "module": "syntyr.core.css",
    "description": "Three sample quotation cards with clear demo-only attribution.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-testimonials-heading\">\n  \u003cp class=\"syn-eyebrow\">CUSTOMER STORIES / DEMONSTRATION\u003c/p>\n  \u003ch2 class=\"syn-heading\" id=\"syn-testimonials-heading\">What working together can feel like\u003c/h2>\n  \u003cp class=\"syn-muted\">Sample quotations for layout demonstration only. Use approved, verifiable customer feedback in production.\u003c/p>\n  \u003cdiv class=\"syn-grid\">\n    \u003cfigure class=\"syn-panel\">\u003cblockquote>\u003cp>\u201cThe handoff was clear and the final site was easy to maintain.\u201d\u003c/p>\u003c/blockquote>\u003cfigcaption>\u003ccite>Illustrative quote A\u003c/cite> \u00b7 Sample, not an endorsement\u003c/figcaption>\u003c/figure>\n    \u003cfigure class=\"syn-panel\">\u003cblockquote>\u003cp>\u201cWe could find the information we needed without extra steps.\u201d\u003c/p>\u003c/blockquote>\u003cfigcaption>\u003ccite>Illustrative quote B\u003c/cite> \u00b7 Sample, not an endorsement\u003c/figcaption>\u003c/figure>\n    \u003cfigure class=\"syn-panel\">\u003cblockquote>\u003cp>\u201cEverything was documented, from the first review to launch.\u201d\u003c/p>\u003c/blockquote>\u003cfigcaption>\u003ccite>Illustrative quote C\u003c/cite> \u00b7 Sample, not an endorsement\u003c/figcaption>\u003c/figure>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Testimonials grid Three sample quotation cards with clear demo-only attribution. testimonials reviews social-proof",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-milestone-timeline",
    "title": "Company milestones timeline",
    "module": "syntyr.core.css",
    "description": "A chronological history using native dates and an ordered vertical sequence.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-milestones-heading\">\n  \u003cp class=\"syn-eyebrow\">OUR HISTORY / EXAMPLE DATES\u003c/p>\n  \u003ch2 class=\"syn-heading\" id=\"syn-milestones-heading\">How the work evolved\u003c/h2>\n  \u003col class=\"syn-steps syn-steps--vertical\" role=\"list\">\n    \u003cli class=\"syn-step\">\u003cdiv>\u003ctime datetime=\"2023\">2023\u003c/time>\u003ch3 class=\"syn-step-label\">Started with research\u003c/h3>\u003cp class=\"syn-step-detail\">A small team mapping practical needs and constraints.\u003c/p>\u003c/div>\u003c/li>\n    \u003cli class=\"syn-step\">\u003cdiv>\u003ctime datetime=\"2024\">2024\u003c/time>\u003ch3 class=\"syn-step-label\">Built the first tools\u003c/h3>\u003cp class=\"syn-step-detail\">Shared design patterns and accessible front-end foundations.\u003c/p>\u003c/div>\u003c/li>\n    \u003cli class=\"syn-step\">\u003cdiv>\u003ctime datetime=\"2025\">2025\u003c/time>\u003ch3 class=\"syn-step-label\">Expanded the practice\u003c/h3>\u003cp class=\"syn-step-detail\">More services, clearer documentation and repeatable delivery.\u003c/p>\u003c/div>\u003c/li>\n  \u003c/ol>\n  \u003cp class=\"syn-caption\">Illustrative history; replace dates and claims before publishing.\u003c/p>\n\u003c/section>",
    "keywords": "Company milestones timeline A chronological history using native dates and an ordered vertical sequence. timeline history about milestones",
    "kind": "block",
    "category": "Services",
    "source_files": [
      "src/base.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-event-agenda",
    "title": "Event agenda",
    "module": "syntyr.core.css",
    "description": "A schedule of talks and sessions with native time elements.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-agenda-heading\">\n  \u003cp class=\"syn-eyebrow\">EVENT / EXAMPLE PROGRAM\u003c/p>\n  \u003ch2 class=\"syn-heading\" id=\"syn-agenda-heading\">A day of ideas and practical workshops\u003c/h2>\n  \u003cp class=\"syn-muted\">Example schedule for a fictional event; specify the actual time zone and dates when publishing.\u003c/p>\n  \u003col class=\"syn-grid\">\n    \u003cli class=\"syn-panel\">\u003cp class=\"syn-eyebrow\">\u003ctime datetime=\"09:00\">09:00\u003c/time> \u2013 \u003ctime datetime=\"09:45\">09:45\u003c/time>\u003c/p>\u003ch3>Opening session\u003c/h3>\u003cp>Introduction, context and what to expect.\u003c/p>\u003c/li>\n    \u003cli class=\"syn-panel\">\u003cp class=\"syn-eyebrow\">\u003ctime datetime=\"10:00\">10:00\u003c/time> \u2013 \u003ctime datetime=\"11:30\">11:30\u003c/time>\u003c/p>\u003ch3>Hands-on workshop\u003c/h3>\u003cp>Explore accessible interface patterns with real content.\u003c/p>\u003c/li>\n    \u003cli class=\"syn-panel\">\u003cp class=\"syn-eyebrow\">\u003ctime datetime=\"13:00\">13:00\u003c/time> \u2013 \u003ctime datetime=\"14:00\">14:00\u003c/time>\u003c/p>\u003ch3>Open questions\u003c/h3>\u003cp>Discuss practical constraints and the next steps.\u003c/p>\u003c/li>\n  \u003c/ol>\n  \u003ca class=\"syn-button syn-button--primary\" href=\"/events/register\">Event registration\u003c/a>\n\u003c/section>",
    "keywords": "Event agenda A schedule of talks and sessions with native time elements. events agenda schedule conference",
    "kind": "block",
    "category": "Services",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-company-story",
    "title": "Company story and milestones",
    "module": "syntyr.core.css",
    "description": "An accessible company introduction with mission copy and an ordered story timeline.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"company-story-heading\">\n  \u003cp class=\"syn-eyebrow\">ABOUT / OUR STORY\u003c/p>\n  \u003cdiv class=\"syn-sidecar\">\n    \u003cdiv class=\"syn-stack\">\n      \u003ch2 id=\"company-story-heading\" class=\"syn-heading\">Built around the work that matters.\u003c/h2>\n      \u003cp class=\"syn-lede\">Explain why your organization exists, the people it serves, and what makes its approach distinct.\u003c/p>\n      \u003cp class=\"syn-muted\">Replace this illustrative copy and milestones with your own verified history, mission, and values.\u003c/p>\n      \u003ca class=\"syn-button syn-button--primary\" href=\"/about\">Meet the company\u003c/a>\n    \u003c/div>\n    \u003cdiv class=\"syn-panel\">\n      \u003ch3 class=\"syn-heading\">Our journey\u003c/h3>\n      \u003col class=\"syn-stack\">\n        \u003cli>\u003cstrong>The beginning\u003c/strong>\u003cp class=\"syn-muted\">Describe the customer problem that motivated your team.\u003c/p>\u003c/li>\n        \u003cli>\u003cstrong>The breakthrough\u003c/strong>\u003cp class=\"syn-muted\">Explain an actual product milestone or meaningful change.\u003c/p>\u003c/li>\n        \u003cli>\u003cstrong>What comes next\u003c/strong>\u003cp class=\"syn-muted\">Share a concrete commitment to customers and partners.\u003c/p>\u003c/li>\n      \u003c/ol>\n    \u003c/div>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Company story and milestones An accessible company introduction with mission copy and an ordered story timeline. about story company mission",
    "kind": "block",
    "category": "Company",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-customer-reviews",
    "title": "Customer review grid",
    "module": "syntyr.core.css",
    "description": "Original attributed review cards with an explicit sample-content disclosure.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"customer-reviews-heading\">\n  \u003cp class=\"syn-eyebrow\">CUSTOMER VOICES\u003c/p>\n  \u003ch2 id=\"customer-reviews-heading\" class=\"syn-heading\">What customers are saying\u003c/h2>\n  \u003cp class=\"syn-muted\">Illustrative feedback only. Replace with authentic, permission-based reviews and accurately attributed sources.\u003c/p>\n  \u003cdiv class=\"syn-grid\">\n    \u003cfigure class=\"syn-panel\">\n      \u003cblockquote>\u003cp>\u201cThe onboarding was clear, and the team knew what to do next.\u201d\u003c/p>\u003c/blockquote>\n      \u003cfigcaption class=\"syn-muted\">Illustrative review \u2014 Customer role, organization\u003c/figcaption>\n    \u003c/figure>\n    \u003cfigure class=\"syn-panel\">\n      \u003cblockquote>\u003cp>\u201cWe have a much better view of projects and follow-ups.\u201d\u003c/p>\u003c/blockquote>\n      \u003cfigcaption class=\"syn-muted\">Illustrative review \u2014 Customer role, organization\u003c/figcaption>\n    \u003c/figure>\n    \u003cfigure class=\"syn-panel\">\n      \u003cblockquote>\u003cp>\u201cA simpler workflow made the handoffs easier to manage.\u201d\u003c/p>\u003c/blockquote>\n      \u003cfigcaption class=\"syn-muted\">Illustrative review \u2014 Customer role, organization\u003c/figcaption>\n    \u003c/figure>\n  \u003c/div>\n  \u003cp>\u003ca class=\"syn-button\" href=\"/reviews\">Read customer stories\u003c/a>\u003c/p>\n\u003c/section>",
    "keywords": "Customer review grid Original attributed review cards with an explicit sample-content disclosure. reviews testimonials social proof",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-use-case-showcase",
    "title": "Industry and use-case showcase",
    "module": "syntyr.core.css",
    "description": "Audience-specific benefits with real destination links and honest example content.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"use-cases-heading\">\n  \u003cp class=\"syn-eyebrow\">USE CASES / WHO IT HELPS\u003c/p>\n  \u003ch2 id=\"use-cases-heading\" class=\"syn-heading\">One workspace, different ways of working.\u003c/h2>\n  \u003cp class=\"syn-lede\">Show the specific problem each audience can solve without assuming one workflow fits everyone.\u003c/p>\n  \u003cdiv class=\"syn-grid\">\n    \u003carticle class=\"syn-panel\">\n      \u003cp class=\"syn-badge\">Operations\u003c/p>\n      \u003ch3 class=\"syn-heading\">Coordinate delivery\u003c/h3>\n      \u003cp>Keep ownership, deadlines, and project handoffs visible across the team.\u003c/p>\n      \u003ca href=\"/solutions/operations\">Explore operations use cases\u003c/a>\n    \u003c/article>\n    \u003carticle class=\"syn-panel\">\n      \u003cp class=\"syn-badge\">Sales\u003c/p>\n      \u003ch3 class=\"syn-heading\">Follow the opportunity\u003c/h3>\n      \u003cp>Organize prospects and next steps without losing account context.\u003c/p>\n      \u003ca href=\"/solutions/sales\">Explore sales use cases\u003c/a>\n    \u003c/article>\n    \u003carticle class=\"syn-panel\">\n      \u003cp class=\"syn-badge\">Customer teams\u003c/p>\n      \u003ch3 class=\"syn-heading\">Serve customers clearly\u003c/h3>\n      \u003cp>Provide a shared record of requests, decisions, and outstanding work.\u003c/p>\n      \u003ca href=\"/solutions/customer-teams\">Explore customer team use cases\u003c/a>\n    \u003c/article>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Industry and use-case showcase Audience-specific benefits with real destination links and honest example content. solutions industries use cases cards",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-locations-hours",
    "title": "Locations and opening hours",
    "module": "syntyr.core.css",
    "description": "Semantic multi-location contacts with structured hours and accessibility links.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"locations-hours-heading\">\n  \u003cp class=\"syn-eyebrow\">VISIT / CONTACT\u003c/p>\n  \u003ch2 id=\"locations-hours-heading\" class=\"syn-heading\">Find a location near you.\u003c/h2>\n  \u003cp class=\"syn-muted\">Example addresses and hours below are placeholders; publish only verified business details and local time zones.\u003c/p>\n  \u003cdiv class=\"syn-grid\">\n    \u003carticle class=\"syn-panel\">\n      \u003ch3 class=\"syn-heading\">Central office\u003c/h3>\n      \u003caddress>100 Example Street, Suite 100\u003cbr>Sample City, ST 00000\u003c/address>\n      \u003cdl>\n        \u003cdt>Monday\u2013Friday\u003c/dt>\u003cdd>9:00 AM\u20135:00 PM (local time)\u003c/dd>\n        \u003cdt>Saturday\u2013Sunday\u003c/dt>\u003cdd>Closed\u003c/dd>\n      \u003c/dl>\n      \u003ca href=\"/locations/central\">Directions and accessibility details\u003c/a>\n    \u003c/article>\n    \u003carticle class=\"syn-panel\">\n      \u003ch3 class=\"syn-heading\">North office\u003c/h3>\n      \u003caddress>200 Sample Avenue\u003cbr>Sample City, ST 00000\u003c/address>\n      \u003cdl>\n        \u003cdt>Monday\u2013Friday\u003c/dt>\u003cdd>10:00 AM\u20136:00 PM (local time)\u003c/dd>\n        \u003cdt>Saturday\u2013Sunday\u003c/dt>\u003cdd>Closed\u003c/dd>\n      \u003c/dl>\n      \u003ca href=\"/locations/north\">Directions and accessibility details\u003c/a>\n    \u003c/article>\n  \u003c/div>\n  \u003cp>\u003ca class=\"syn-button syn-button--primary\" href=\"/locations\">View all locations\u003c/a>\u003c/p>\n\u003c/section>",
    "keywords": "Locations and opening hours Semantic multi-location contacts with structured hours and accessibility links. locations hours local business contact",
    "kind": "block",
    "category": "Services",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-decision-guide",
    "title": "Three-path decision guide",
    "module": "syntyr.core.css",
    "description": "A responsive choice of three service approaches with visible criteria and tradeoffs.",
    "html": "\u003csection class=\"syn-root syn-region syn-stack\" data-syn-theme=\"studio\" aria-labelledby=\"syn-layout-decision-heading\">\n  \u003cp class=\"syn-eyebrow\">FIND YOUR STARTING POINT\u003c/p>\n  \u003ch2 class=\"syn-heading\" id=\"syn-layout-decision-heading\">Choose the approach that fits your next goal.\u003c/h2>\n  \u003cp class=\"syn-lede\">Three paths with explicit tradeoffs, not a simulated selector.\u003c/p>\n  \u003cdiv class=\"syn-grid\" style=\"--syn-grid-min:15rem\">\n    \u003carticle class=\"syn-panel syn-stack\">\n      \u003ch3 class=\"syn-heading\">Explore\u003c/h3>\n      \u003cp>Useful when requirements are still changing and you need to test an idea.\u003c/p>\n      \u003cul class=\"syn-feature-list\">\u003cli>Small initial scope\u003c/li>\u003cli>Room to learn\u003c/li>\u003c/ul>\n      \u003ca class=\"syn-button syn-button--outline\" href=\"/services/discovery\">Discovery details\u003c/a>\n    \u003c/article>\n    \u003carticle class=\"syn-panel syn-stack\">\n      \u003ch3 class=\"syn-heading\">Build\u003c/h3>\n      \u003cp>Useful when the problem is understood and the workflow is ready to implement.\u003c/p>\n      \u003cul class=\"syn-feature-list\">\u003cli>Defined milestones\u003c/li>\u003cli>Reviewable deliverables\u003c/li>\u003c/ul>\n      \u003ca class=\"syn-button syn-button--outline\" href=\"/services/build\">Build details\u003c/a>\n    \u003c/article>\n    \u003carticle class=\"syn-panel syn-stack\">\n      \u003ch3 class=\"syn-heading\">Improve\u003c/h3>\n      \u003cp>Useful when an existing service needs fewer bottlenecks and clearer feedback.\u003c/p>\n      \u003cul class=\"syn-feature-list\">\u003cli>Baseline first\u003c/li>\u003cli>Measured iteration\u003c/li>\u003c/ul>\n      \u003ca class=\"syn-button syn-button--outline\" href=\"/services/improve\">Improvement details\u003c/a>\n    \u003c/article>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Three-path decision guide A responsive choice of three service approaches with visible criteria and tradeoffs. decision comparison services paths",
    "kind": "block",
    "category": "Services",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-faq-sidecar",
    "title": "FAQs with a contact sidebar",
    "module": "syntyr.core.css",
    "description": "Native expandable answers alongside a clear contact path.",
    "html": "\u003csection class=\"syn-root syn-region syn-stack\" data-syn-theme=\"studio\" aria-labelledby=\"syn-layout-faq-heading\">\n  \u003cp class=\"syn-eyebrow\">COMMON QUESTIONS\u003c/p>\n  \u003ch2 class=\"syn-heading\" id=\"syn-layout-faq-heading\">Answers, with a direct way to ask more.\u003c/h2>\n  \u003cdiv class=\"syn-sidecar\">\n    \u003cdiv class=\"syn-stack\">\n      \u003cdetails class=\"syn-details\">\n        \u003csummary>What belongs in the initial brief?\u003c/summary>\n        \u003cp>A concise description of the audience, the problem, constraints and a useful definition of success.\u003c/p>\n      \u003c/details>\n      \u003cdetails class=\"syn-details\">\n        \u003csummary>Can we begin with a small scope?\u003c/summary>\n        \u003cp>A narrowly defined first step can make assumptions easier to verify. Agree on boundaries before implementation.\u003c/p>\n      \u003c/details>\n      \u003cdetails class=\"syn-details\">\n        \u003csummary>How should progress be communicated?\u003c/summary>\n        \u003cp>Use a predictable review rhythm, explicit owners and documented decisions so context is not lost.\u003c/p>\n      \u003c/details>\n    \u003c/div>\n    \u003caside class=\"syn-panel syn-stack\" aria-labelledby=\"syn-layout-faq-contact\">\n      \u003ch3 class=\"syn-heading\" id=\"syn-layout-faq-contact\">Still have a question?\u003c/h3>\n      \u003cp>Share the outcome you need and the constraints that matter most.\u003c/p>\n      \u003ca class=\"syn-button syn-button--primary\" href=\"/contact\">Contact the team\u003c/a>\n      \u003cp class=\"syn-caption\">Replace the example contact route before publishing.\u003c/p>\n    \u003c/aside>\n  \u003c/div>\n\u003c/section>",
    "keywords": "FAQs with a contact sidebar Native expandable answers alongside a clear contact path. faq questions sidebar contact",
    "kind": "block",
    "category": "Services",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/overlays.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-careers-listings",
    "title": "Careers and open positions",
    "module": "syntyr.core.css",
    "description": "Readable role summaries with clear application routes and example-data disclosure.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"careers-heading\">\n  \u003cp class=\"syn-eyebrow\">CAREERS / OPEN ROLES\u003c/p>\n  \u003ch2 id=\"careers-heading\" class=\"syn-heading\">Do meaningful work with us.\u003c/h2>\n  \u003cp class=\"syn-muted\">Illustrative roles only. Replace with actual openings, location or remote policy, and transparent employment details.\u003c/p>\n  \u003cul class=\"syn-stack\">\n    \u003cli class=\"syn-panel\">\n      \u003cdiv class=\"syn-sidecar\">\n        \u003cdiv>\u003ch3 class=\"syn-heading\">Product designer\u003c/h3>\u003cp class=\"syn-muted\">Design \u00b7 Remote eligible \u00b7 Full-time\u003c/p>\u003c/div>\n        \u003ca class=\"syn-button\" href=\"/careers/product-designer\">View role details\u003c/a>\n      \u003c/div>\n    \u003c/li>\n    \u003cli class=\"syn-panel\">\n      \u003cdiv class=\"syn-sidecar\">\n        \u003cdiv>\u003ch3 class=\"syn-heading\">Customer success specialist\u003c/h3>\u003cp class=\"syn-muted\">Customer success \u00b7 Hybrid \u00b7 Full-time\u003c/p>\u003c/div>\n        \u003ca class=\"syn-button\" href=\"/careers/customer-success-specialist\">View role details\u003c/a>\n      \u003c/div>\n    \u003c/li>\n    \u003cli class=\"syn-panel\">\n      \u003cdiv class=\"syn-sidecar\">\n        \u003cdiv>\u003ch3 class=\"syn-heading\">Software engineer\u003c/h3>\u003cp class=\"syn-muted\">Engineering \u00b7 Remote eligible \u00b7 Full-time\u003c/p>\u003c/div>\n        \u003ca class=\"syn-button\" href=\"/careers/software-engineer\">View role details\u003c/a>\n      \u003c/div>\n    \u003c/li>\n  \u003c/ul>\n  \u003cp>\u003ca href=\"/careers\">Browse all open positions\u003c/a>\u003c/p>\n\u003c/section>",
    "keywords": "Careers and open positions Readable role summaries with clear application routes and example-data disclosure. careers jobs recruiting hiring",
    "kind": "block",
    "category": "Company",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-principles-columns",
    "title": "Three-column principles section",
    "module": "syntyr.core.css",
    "description": "Organizational principles with concrete explanations in a responsive grid.",
    "html": "\u003csection class=\"syn-root syn-region syn-stack\" data-syn-theme=\"studio\" aria-labelledby=\"syn-layout-principles-heading\">\n  \u003cp class=\"syn-eyebrow\">WHAT GUIDES OUR WORK\u003c/p>\n  \u003ch2 class=\"syn-heading\" id=\"syn-layout-principles-heading\">Three principles, one consistent standard.\u003c/h2>\n  \u003cp class=\"syn-lede\">Give organizational values substance with practical descriptions, not abstract slogans.\u003c/p>\n  \u003col class=\"syn-grid\" style=\"--syn-grid-min:16rem\">\n    \u003cli class=\"syn-panel syn-stack\">\n      \u003ch3 class=\"syn-heading\">Understand first\u003c/h3>\n      \u003cp>Map the real problem, constraints and affected people before committing to a solution.\u003c/p>\n    \u003c/li>\n    \u003cli class=\"syn-panel syn-stack\">\n      \u003ch3 class=\"syn-heading\">Favor clear systems\u003c/h3>\n      \u003cp>Choose accessible interfaces and maintainable components over short-lived decoration.\u003c/p>\n    \u003c/li>\n    \u003cli class=\"syn-panel syn-stack\">\n      \u003ch3 class=\"syn-heading\">Improve deliberately\u003c/h3>\n      \u003cp>Document outcomes and change direction when evidence suggests a better approach.\u003c/p>\n    \u003c/li>\n  \u003c/ol>\n  \u003cdiv class=\"syn-inline\">\n    \u003ca class=\"syn-button syn-button--outline\" href=\"/company/about\">More about the company\u003c/a>\n    \u003ca class=\"syn-button\" href=\"/company/team\">Meet the team\u003c/a>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Three-column principles section Organizational principles with concrete explanations in a responsive grid. principles values company columns",
    "kind": "block",
    "category": "Company",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-feature-disclosures",
    "title": "Native feature switcher",
    "module": "syntyr.core.css",
    "description": "Exclusive browser-native disclosures for feature storytelling without a script.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"feature-disclosures-heading\">\n  \u003cp class=\"syn-eyebrow\">PRODUCT / CAPABILITIES\u003c/p>\n  \u003ch2 id=\"feature-disclosures-heading\" class=\"syn-heading\">Explore what each feature does.\u003c/h2>\n  \u003cp class=\"syn-muted\">Native, exclusive disclosures offer keyboard-accessible content switching without requiring JavaScript. This is an accordion, not an ARIA tabs widget.\u003c/p>\n  \u003cdiv class=\"syn-stack\">\n    \u003cdetails class=\"syn-details syn-panel\" name=\"syntyr-features\" open>\n      \u003csummary>\u003cstrong>Plan with clarity\u003c/strong>\u003c/summary>\n      \u003cp>Review scope, owners, and dependencies in one place before work begins.\u003c/p>\n      \u003cp>\u003ca href=\"/features/planning\">Explore planning\u003c/a>\u003c/p>\n    \u003c/details>\n    \u003cdetails class=\"syn-details syn-panel\" name=\"syntyr-features\">\n      \u003csummary>\u003cstrong>Track progress\u003c/strong>\u003c/summary>\n      \u003cp>See what has been completed and what still requires attention.\u003c/p>\n      \u003cp>\u003ca href=\"/features/progress\">Explore progress tracking\u003c/a>\u003c/p>\n    \u003c/details>\n    \u003cdetails class=\"syn-details syn-panel\" name=\"syntyr-features\">\n      \u003csummary>\u003cstrong>Share the outcome\u003c/strong>\u003c/summary>\n      \u003cp>Capture decisions and provide updates to the people who need them.\u003c/p>\n      \u003cp>\u003ca href=\"/features/reporting\">Explore reporting\u003c/a>\u003c/p>\n    \u003c/details>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Native feature switcher Exclusive browser-native disclosures for feature storytelling without a script. features accordion progressive enhancement no javascript",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/overlays.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-hero-photo",
    "title": "Photographic hero section",
    "module": "syntyr.core.css",
    "description": "An image-led introduction with a meaningful action and figure caption.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-photo-hero\">\n  \u003cdiv class=\"syn-sidecar\">\n    \u003cdiv>\n      \u003cp class=\"syn-eyebrow\">A PLACE TO EXPLORE\u003c/p>\n      \u003ch2 class=\"syn-heading\" id=\"syn-photo-hero\">A visual introduction worth exploring.\u003c/h2>\n      \u003cp class=\"syn-lede\">Pair your main message with real photography or product imagery.\u003c/p>\n      \u003cp class=\"syn-muted\">Responsive, semantic, and ready for your own story.\u003c/p>\n      \u003ca class=\"syn-button syn-button--primary\" href=\"/explore\">Explore the collection\u003c/a>\n    \u003c/div>\n    \u003cfigure class=\"syn-media-figure\">\n      \u003cimg src=\"../assets/gallery-horizon.svg\" alt=\"Original illustration of layered coastal hills at sunset\" width=\"960\" height=\"640\" loading=\"lazy\" decoding=\"async\">\n      \u003cfigcaption>Example image; replace with your own licensed photography.\u003c/figcaption>\n    \u003c/figure>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Photographic hero section An image-led introduction with a meaningful action and figure caption. hero image landing photography",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-before-after",
    "title": "Before and after image comparison",
    "module": "syntyr.core.css",
    "description": "Two semantic, responsive photos with accessible full-image links; no scripted comparison slider.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-compare-images\">\n  \u003cp class=\"syn-eyebrow\">PROJECT COMPARISON\u003c/p>\n  \u003ch2 class=\"syn-heading\" id=\"syn-compare-images\">See the change side by side.\u003c/h2>\n  \u003cp class=\"syn-muted\">Use two real photos to show a process or transformation. These unrelated illustrations are layout placeholders, not a factual before-and-after claim.\u003c/p>\n  \u003cdiv class=\"syn-image-gallery\">\n    \u003cfigure>\u003ca href=\"../assets/gallery-architecture.svg\" aria-label=\"View example before artwork\">\u003cimg src=\"../assets/gallery-architecture.svg\" alt=\"Warm building arches in an abstract illustration\" width=\"960\" height=\"640\" loading=\"lazy\" decoding=\"async\">\u003c/a>\u003cfigcaption>Before / illustrative artwork\u003c/figcaption>\u003c/figure>\n    \u003cfigure>\u003ca href=\"../assets/gallery-botanical.svg\" aria-label=\"View example after artwork\">\u003cimg src=\"../assets/gallery-botanical.svg\" alt=\"Abstract study of overlapping green leaves\" width=\"960\" height=\"640\" loading=\"lazy\" decoding=\"async\">\u003c/a>\u003cfigcaption>After / illustrative artwork\u003c/figcaption>\u003c/figure>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Before and after image comparison Two semantic, responsive photos with accessible full-image links; no scripted comparison slider. before after portfolio images",
    "kind": "block",
    "category": "Portfolio",
    "source_files": [
      "src/base.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-resource-downloads",
    "title": "Free resources and downloads",
    "module": "syntyr.core.css",
    "description": "Native download links to reusable illustrations in a flexible resource grid.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-free-resources\">\n  \u003cp class=\"syn-eyebrow\">FREE DOWNLOADS\u003c/p>\n  \u003ch2 class=\"syn-heading\" id=\"syn-free-resources\">Useful resources to take with you.\u003c/h2>\n  \u003cp class=\"syn-muted\">Example downloadable SVG artwork; replace these with your own guides, reports, templates or product downloads.\u003c/p>\n  \u003cul class=\"syn-grid\">\n    \u003cli class=\"syn-panel\">\u003ch3>Coastal illustration\u003c/h3>\u003cp>Original SVG artwork for layouts and prototypes.\u003c/p>\u003ca class=\"syn-button\" href=\"../assets/gallery-horizon.svg\" download=\"coastal-illustration.svg\">Download SVG\u003c/a>\u003c/li>\n    \u003cli class=\"syn-panel\">\u003ch3>Architectural illustration\u003c/h3>\u003cp>A simple geometric artwork for a portfolio or landing page.\u003c/p>\u003ca class=\"syn-button\" href=\"../assets/gallery-architecture.svg\" download=\"architectural-illustration.svg\">Download SVG\u003c/a>\u003c/li>\n    \u003cli class=\"syn-panel\">\u003ch3>Botanical illustration\u003c/h3>\u003cp>Lightweight visual art for editorial content.\u003c/p>\u003ca class=\"syn-button\" href=\"../assets/gallery-botanical.svg\" download=\"botanical-illustration.svg\">Download SVG\u003c/a>\u003c/li>\n  \u003c/ul>\n\u003c/section>",
    "keywords": "Free resources and downloads Native download links to reusable illustrations in a flexible resource grid. resources downloads files library",
    "kind": "block",
    "category": "Publishing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-resource-index",
    "title": "Grouped resource topic index",
    "module": "syntyr.core.css",
    "description": "A documentation and resource hub with grouped descriptive navigation links.",
    "html": "\u003csection class=\"syn-root syn-region syn-stack\" data-syn-theme=\"studio\" aria-labelledby=\"syn-layout-resource-heading\">\n  \u003cp class=\"syn-eyebrow\">LEARN AT YOUR PACE\u003c/p>\n  \u003ch2 class=\"syn-heading\" id=\"syn-layout-resource-heading\">Resources organized by what you want to do.\u003c/h2>\n  \u003cp class=\"syn-lede\">A grouped topic index using real links, without a pretend search box or client-side filtering.\u003c/p>\n  \u003cdiv class=\"syn-grid\" style=\"--syn-grid-min:16rem\">\n    \u003cnav class=\"syn-panel syn-stack\" aria-label=\"Getting started resources\">\n      \u003ch3 class=\"syn-heading\">Get started\u003c/h3>\n      \u003cp>Start with the fundamentals and the quickest path to a first result.\u003c/p>\n      \u003ca class=\"syn-list-row\" href=\"/guides/quickstart\">Quickstart guide\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/guides/basics\">Core concepts\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/guides/checklist\">Launch checklist\u003c/a>\n    \u003c/nav>\n    \u003cnav class=\"syn-panel syn-stack\" aria-label=\"Best practice resources\">\n      \u003ch3 class=\"syn-heading\">Go deeper\u003c/h3>\n      \u003cp>Patterns for teams ready to refine existing workflows.\u003c/p>\n      \u003ca class=\"syn-list-row\" href=\"/guides/accessibility\">Accessibility practices\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/guides/performance\">Performance guide\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/guides/maintenance\">Maintenance notes\u003c/a>\n    \u003c/nav>\n    \u003cnav class=\"syn-panel syn-stack\" aria-label=\"Support resources\">\n      \u003ch3 class=\"syn-heading\">Find help\u003c/h3>\n      \u003cp>Get unblocked using real documentation or a human support path.\u003c/p>\n      \u003ca class=\"syn-list-row\" href=\"/support/questions\">Common questions\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/support/contact\">Contact support\u003c/a>\n      \u003ca class=\"syn-list-row\" href=\"/updates\">Product updates\u003c/a>\n    \u003c/nav>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Grouped resource topic index A documentation and resource hub with grouped descriptive navigation links. resources index documentation navigation",
    "kind": "block",
    "category": "Publishing",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-press-highlights",
    "title": "News and press highlights",
    "module": "syntyr.core.css",
    "description": "A dated editorial summary grid with descriptive story destinations.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-press-highlights\">\n  \u003cp class=\"syn-eyebrow\">FROM THE JOURNAL / EXAMPLES\u003c/p>\n  \u003ch2 class=\"syn-heading\" id=\"syn-press-highlights\">Recent stories and announcements\u003c/h2>\n  \u003cp class=\"syn-muted\">These are fictional editorial examples, not actual press mentions or endorsements.\u003c/p>\n  \u003cdiv class=\"syn-grid\">\n    \u003carticle class=\"syn-panel\">\u003cp class=\"syn-caption\">\u003ctime datetime=\"2026-09-15\">September 15, 2026\u003c/time>\u003c/p>\u003ch3>Why readable layouts matter\u003c/h3>\u003cp>Practical notes on clarity, hierarchy and useful content.\u003c/p>\u003ca href=\"/news/layout-clarity\">Read sample story\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-panel\">\u003cp class=\"syn-caption\">\u003ctime datetime=\"2026-10-02\">October 2, 2026\u003c/time>\u003c/p>\u003ch3>Building better resource pages\u003c/h3>\u003cp>Make helpful information easy to discover and keep current.\u003c/p>\u003ca href=\"/news/resource-pages\">Read sample story\u003c/a>\u003c/article>\n    \u003carticle class=\"syn-panel\">\u003cp class=\"syn-caption\">\u003ctime datetime=\"2026-10-23\">October 23, 2026\u003c/time>\u003c/p>\u003ch3>Creating an accessible launch\u003c/h3>\u003cp>Use native controls, tested navigation and clear feedback.\u003c/p>\u003ca href=\"/news/accessible-launch\">Read sample story\u003c/a>\u003c/article>\n  \u003c/div>\n\u003c/section>",
    "keywords": "News and press highlights A dated editorial summary grid with descriptive story destinations. press mentions news announcements",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-feature-rows",
    "title": "Stacked feature story rows",
    "module": "syntyr.core.css",
    "description": "Two narrative feature rows with contextual detail cards and destination links.",
    "html": "\u003csection class=\"syn-root syn-region syn-stack\" data-syn-theme=\"studio\" aria-labelledby=\"syn-layout-feature-rows-heading\">\n  \u003cp class=\"syn-eyebrow\">HOW THE WORK FLOWS\u003c/p>\n  \u003ch2 class=\"syn-heading\" id=\"syn-layout-feature-rows-heading\">One story, two complementary capabilities\u003c/h2>\n  \u003cdiv class=\"syn-stack\">\n    \u003carticle class=\"syn-sidecar\">\n      \u003cdiv class=\"syn-stack\">\n        \u003ch3 class=\"syn-heading\">01 / Plan with context\u003c/h3>\n        \u003cp>Bring the brief, relevant decisions and open questions together before work begins.\u003c/p>\n        \u003ca href=\"/features/planning\">Explore planning features\u003c/a>\n      \u003c/div>\n      \u003cdiv class=\"syn-panel syn-stack\">\n        \u003cstrong>Planning checklist\u003c/strong>\n        \u003cul class=\"syn-feature-list\">\u003cli>Define the outcome\u003c/li>\u003cli>Capture requirements\u003c/li>\u003cli>Assign next steps\u003c/li>\u003c/ul>\n      \u003c/div>\n    \u003c/article>\n    \u003carticle class=\"syn-sidecar\">\n      \u003cdiv class=\"syn-stack\">\n        \u003ch3 class=\"syn-heading\">02 / Report what changed\u003c/h3>\n        \u003cp>Present progress as a readable narrative, with evidence and next actions close at hand.\u003c/p>\n        \u003ca href=\"/features/reporting\">Explore reporting features\u003c/a>\n      \u003c/div>\n      \u003cdiv class=\"syn-panel syn-stack\">\n        \u003cstrong>Update summary\u003c/strong>\n        \u003cul class=\"syn-feature-list\">\n          \u003cli>Progress: example review\u003c/li>\n          \u003cli>Next step: share findings\u003c/li>\n        \u003c/ul>\n      \u003c/div>\n    \u003c/article>\n  \u003c/div>\n  \u003cp class=\"syn-caption\">Illustrative workflow and sample labels; connect real data where appropriate.\u003c/p>\n\u003c/section>",
    "keywords": "Stacked feature story rows Two narrative feature rows with contextual detail cards and destination links. features story rows content",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-impact-narrative",
    "title": "Metrics with explanatory narrative",
    "module": "syntyr.core.css",
    "description": "Contextualized illustrative metrics paired with interpretation and source guidance.",
    "html": "\u003csection class=\"syn-root syn-region syn-stack\" data-syn-theme=\"studio\" aria-labelledby=\"syn-layout-impact-heading\">\n  \u003cp class=\"syn-eyebrow\">MEASURING IMPACT\u003c/p>\n  \u003ch2 class=\"syn-heading\" id=\"syn-layout-impact-heading\">Put numbers next to their meaning.\u003c/h2>\n  \u003cdiv class=\"syn-sidecar\">\n    \u003cdiv class=\"syn-stack\">\n      \u003ch3 class=\"syn-heading\">From observation to a useful decision\u003c/h3>\n      \u003cp>Strong reporting combines a small set of measures with the context needed to interpret them. Explain the source, the time period and what happens next.\u003c/p>\n      \u003cp class=\"syn-muted\">The figures in this demo are hypothetical; they are not customer results or product performance claims.\u003c/p>\n      \u003ca class=\"syn-button syn-button--outline\" href=\"/methods\">Learn about measurement\u003c/a>\n    \u003c/div>\n    \u003cdiv class=\"syn-panel syn-stack\">\n      \u003cdiv class=\"syn-grid\" style=\"--syn-grid-min:9rem\">\n        \u003cdiv class=\"syn-stat\">\u003cp class=\"syn-stat-label\">Example tasks\u003c/p>\u003cp class=\"syn-stat-value\">24\u003c/p>\u003c/div>\n        \u003cdiv class=\"syn-stat\">\u003cp class=\"syn-stat-label\">Example reviewed\u003c/p>\u003cp class=\"syn-stat-value\">18\u003c/p>\u003c/div>\n        \u003cdiv class=\"syn-stat\">\u003cp class=\"syn-stat-label\">Example remaining\u003c/p>\u003cp class=\"syn-stat-value\">6\u003c/p>\u003c/div>\n      \u003c/div>\n      \u003cp class=\"syn-caption\">Illustrative numbers only. Replace with sourced, dated data.\u003c/p>\n    \u003c/div>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Metrics with explanatory narrative Contextualized illustrative metrics paired with interpretation and source guidance. metrics story stats explanation",
    "kind": "block",
    "category": "Marketing",
    "source_files": [
      "src/base.css",
      "src/components/buttons.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-social-links",
    "title": "Community and social links",
    "module": "syntyr.core.css",
    "description": "A semantic link directory for communities, updates and contact channels.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-social-links\">\n  \u003cp class=\"syn-eyebrow\">STAY CONNECTED\u003c/p>\n  \u003ch2 class=\"syn-heading\" id=\"syn-social-links\">Find the right place to connect.\u003c/h2>\n  \u003cp class=\"syn-muted\">Example destinations: replace these routes with your organization's actual public profiles.\u003c/p>\n  \u003cnav aria-label=\"Example community destinations\">\n    \u003cul class=\"syn-grid\">\n      \u003cli class=\"syn-panel\">\u003ch3>Community\u003c/h3>\u003cp>Questions, conversation and shared ideas.\u003c/p>\u003ca href=\"/community\">Visit community\u003c/a>\u003c/li>\n      \u003cli class=\"syn-panel\">\u003ch3>Updates\u003c/h3>\u003cp>Announcements and product notes.\u003c/p>\u003ca href=\"/updates\">Read updates\u003c/a>\u003c/li>\n      \u003cli class=\"syn-panel\">\u003ch3>Contact\u003c/h3>\u003cp>Reach our team directly.\u003c/p>\u003ca href=\"/contact\">Get in touch\u003c/a>\u003c/li>\n    \u003c/ul>\n  \u003c/nav>\n\u003c/section>",
    "keywords": "Community and social links A semantic link directory for communities, updates and contact channels. social community links follow",
    "kind": "block",
    "category": "Navigation",
    "source_files": [
      "src/base.css",
      "src/components/layout.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  },
  {
    "id": "block-product-specifications",
    "title": "Product specifications table",
    "module": "syntyr.core.css",
    "description": "Accessible product details in a named, keyboard-scrollable semantic table.",
    "html": "\u003csection class=\"syn-root syn-region\" data-syn-theme=\"studio\" aria-labelledby=\"syn-specs-heading\">\n  \u003cp class=\"syn-eyebrow\">PRODUCT DETAILS / EXAMPLE\u003c/p>\n  \u003ch2 class=\"syn-heading\" id=\"syn-specs-heading\">Specifications at a glance\u003c/h2>\n  \u003cp class=\"syn-muted\">Illustrative specifications for a fictional desk notebook. Replace with verified product data.\u003c/p>\n  \u003cdiv class=\"syn-table-wrap\" role=\"region\" tabindex=\"0\" aria-label=\"Example notebook specifications\">\n    \u003ctable class=\"syn-table\">\n      \u003ccaption>Example notebook specification table\u003c/caption>\n      \u003ctbody>\n        \u003ctr>\u003cth scope=\"row\">Size\u003c/th>\u003ctd>A5 (148 \u00d7 210 mm)\u003c/td>\u003c/tr>\n        \u003ctr>\u003cth scope=\"row\">Pages\u003c/th>\u003ctd>128\u003c/td>\u003c/tr>\n        \u003ctr>\u003cth scope=\"row\">Paper\u003c/th>\u003ctd>Uncoated, blank\u003c/td>\u003c/tr>\n        \u003ctr>\u003cth scope=\"row\">Binding\u003c/th>\u003ctd>Stitched\u003c/td>\u003c/tr>\n      \u003c/tbody>\n    \u003c/table>\n  \u003c/div>\n\u003c/section>",
    "keywords": "Product specifications table Accessible product details in a named, keyboard-scrollable semantic table. product details specifications commerce",
    "kind": "block",
    "category": "Commerce",
    "source_files": [
      "src/base.css",
      "src/components/data.css",
      "src/components/patterns.css",
      "src/components/typography.css"
    ],
    "guidance": "Illustrative, MIT-licensed presentation. Use the required CSS modules; your application supplies actions, validation, real data and permissions."
  }
];
