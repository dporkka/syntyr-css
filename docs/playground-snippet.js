/* Documentation-only copy/export logic. Never loaded by Syntyr's distributed CSS. */
(() => {
  "use strict";

  const KNOWN_MODULES = new Set([
    "syntyr.core.css",
    "syntyr.ascii.css",
    "syntyr.recipes.css",
    "syntyr.geometry.css",
    "syntyr.viz.css",
    "syntyr.utilities.css",
    "syntyr.semantic.css",
    "syntyr.effects.css",
    "syntyr.motion.css",
    "syntyr.symbols.css",
    "syntyr.geo.css",
    "syntyr.data-grid.css",
    "syntyr.print.css",
    "syntyr.email.css",
    "syntyr.media.css",
    "syntyr.embed.css",
    "syntyr.native-recipes.css",
    "syntyr.semantic-bundle.css",
    "syntyr.server.css",
    "syntyr.chat.css"
  ]);
  const THEMES = new Set([
    "studio", "grid", "noir", "industrial", "terminal",
    "corporate", "minimal", "auto"
  ]);

  function requiredStylesheets(moduleDescription = "syntyr.core.css") {
    if (typeof moduleDescription !== "string") {
      throw new TypeError("Example stylesheet metadata must be a string");
    }
    const declared = moduleDescription.split(/\s*\+\s*/);
    if (!declared.length || declared.some(name => !KNOWN_MODULES.has(name))) {
      throw new Error("Unsupported Syntyr stylesheet in selected example");
    }
    // Every optional component uses the shared core token/root contract.
    const selected = ["syntyr.core.css"];
    for (const name of declared) {
      if (!selected.includes(name)) selected.push(name);
    }
    return selected;
  }

  function previewStylesheets(module) {
    return requiredStylesheets(module).map(
      name => `<link rel="stylesheet" href="../dist/${name}">`
    ).join("\n");
  }

  // Format adapters share the same canonical HTML, CSS and token contract.
  // Never infer application behavior or rewrite arbitrary user-authored markup.
  const formats = Object.freeze([
    Object.freeze({ id: "html", label: "HTML", head: "" }),
    Object.freeze({ id: "datastar", label: "Datastar Core v1.0.5",
      head: '<!-- Self-host the pinned MIT Datastar Core bundle; review all expressions before use. -->\n<script type="module" src="./datastar-v1.0.5.js"></script>' })
  ]);

  function datastarFilter(instance) {
    if (typeof instance !== "string" || !/^[a-z][a-z0-9]{0,31}$/.test(instance)) {
      throw new Error("Invalid Datastar instance identifier");
    }
    const signal = "_syn_" + instance + "_query";
    const id = "syn-" + instance + "-query";
    return [
      '<section class="syn-panel" data-signals:' + signal + '="&quot;&quot;">',
      '  <h2 class="syn-heading">Local customer filter</h2>',
      '  <label class="syn-label" for="' + id + '">Filter customers (requires Datastar)</label>',
      '  <input class="syn-input" id="' + id + '" type="search" maxlength="120" data-bind:' + signal + '="">',
      '  <ul>',
      ...["Acme", "Globex", "Initech"].map(name =>
        '    <li data-show="&quot;' + name.toLowerCase() + '&quot;.includes($' + signal + '.toLowerCase())">' + name + '</li>'),
      '  </ul>',
      '</section>'
    ].join("\n");
  }

  function exportParts({ theme, tokens = "", module, markup = "", format = "html" }) {
    if (!THEMES.has(theme)) throw new Error("Unsupported Syntyr theme");
    // Values originate from the documentation sliders, not pasted HTML.
    if (typeof tokens !== "string" || !/^[a-zA-Z0-9 ;:%.\-]*$/.test(tokens)) {
      throw new Error("Invalid playground token overrides");
    }
    if (typeof markup !== "string") throw new TypeError("Markup must be text");
    const links = requiredStylesheets(module).map(
      name => `<link rel="stylesheet" href="./${name}">`
    );
    const adapter = formats.find(entry => entry.id === format);
    if (!adapter) throw new Error("Unsupported export format");
    const head = ["<!-- Self-host these files from one pinned Syntyr release. Put links in <head>. -->",
      ...links, adapter.head].filter(Boolean).join("\n");
    const body = '<div class="syn-root" data-syn-theme="' + theme + '" style="' + tokens + '">\n' +
      markup + '\n</div>';
    return { head, body };
  }

  function configuredSnippet(config) {
    const { head, body } = exportParts(config);
    return head + "\n" + body;
  }

  function configuredDocument(config) {
    const { head, body } = exportParts(config);
    return '<!doctype html>\n<html lang="en"><head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<title>Syntyr component</title>\n' + head + '\n</head>\n<body>\n' + body + '\n</body>\n</html>\n';
  }

  window.SYNTYR_PLAYGROUND_SNIPPET = Object.freeze({
    requiredStylesheets,
    previewStylesheets,
    configuredSnippet, configuredDocument, formats, datastarFilter
  });
})();
