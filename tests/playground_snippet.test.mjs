import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../docs/playground-snippet.js", import.meta.url), "utf8");
const context = { window: {} };
vm.runInNewContext(source, context);
const api = context.window.SYNTYR_PLAYGROUND_SNIPPET;

test("exports only the required Syntyr stylesheets, core first", () => {
  assert.deepEqual(Array.from(api.requiredStylesheets("syntyr.recipes.css")), [
    "syntyr.core.css", "syntyr.recipes.css"
  ]);
  assert.deepEqual(Array.from(api.requiredStylesheets("syntyr.core.css + syntyr.recipes.css")), [
    "syntyr.core.css", "syntyr.recipes.css"
  ]);
  assert.deepEqual(Array.from(api.requiredStylesheets("syntyr.viz.css")), [
    "syntyr.core.css", "syntyr.viz.css"
  ]);
  assert.deepEqual(Array.from(api.requiredStylesheets("syntyr.core.css")), ["syntyr.core.css"]);
});

test("all generated catalog entries produce stylesheets present in the public CSS distribution", () => {
  const catalogCode = readFileSync(new URL("../docs/playground-catalog.js", import.meta.url), "utf8");
  vm.runInNewContext(catalogCode, context);
  const modules = context.window.SYNTYR_PLAYGROUND_CATALOG;
  assert.ok(modules.length > 20);
  for (const item of modules) {
    for (const file of api.requiredStylesheets(item.module)) {
      const css = new URL(`../dist/${file}`, import.meta.url);
      assert.ok(readFileSync(css).length > 0, `${item.id}: ${file}`);
    }
  }
});

test("preview and copy use identical module selections", () => {
  const modules = "syntyr.core.css + syntyr.recipes.css";
  const previewLinks = api.previewStylesheets(modules);
  const snippet = api.configuredSnippet({
    theme: "studio", tokens: "", module: modules, markup: "<p>Preview</p>"
  });
  for (const name of api.requiredStylesheets(modules)) {
    assert.ok(previewLinks.includes(`href="../dist/${name}"`));
    assert.ok(snippet.includes(`href="./${name}"`));
  }
  assert.equal(previewLinks.match(/<link /g).length, 2);
});

test("invalid or invented stylesheet names are never emitted in copied HTML", () => {
  assert.throws(() => api.requiredStylesheets("https://evil.example/foo.css"));
  assert.throws(() => api.requiredStylesheets("syntyr.fake.css"));
  assert.throws(() => api.requiredStylesheets("syntyr.core.css + <script>"));
});

test("copy snippet includes self-hosted links, scoped tokens and complete selected HTML", () => {
  const result = api.configuredSnippet({
    theme: "studio",
    tokens: "--syn-panel-radius: 12px; --syn-panel-padding: 24px;",
    module: "syntyr.core.css + syntyr.recipes.css",
    markup: '<article class="syn-panel syn-kpi-grid">Hello</article>',
  });
  assert.match(result, /<link rel="stylesheet" href="\.\/syntyr\.core\.css">/);
  assert.match(result, /<link rel="stylesheet" href="\.\/syntyr\.recipes\.css">/);
  assert.match(result, /data-syn-theme="studio"/);
  assert.match(result, /--syn-panel-radius: 12px/);
  assert.match(result, /syn-kpi-grid/);
  assert.equal(result.split('href="./syntyr.core.css"').length - 1, 1);
});

test("theme names and override tokens are validated before attribute injection", () => {
  assert.throws(() => api.configuredSnippet({
    theme: 'studio" onfocus="bad', tokens: "", module: "syntyr.core.css", markup: ""
  }));
  assert.throws(() => api.configuredSnippet({
    theme: "studio", tokens: '"><script>', module: "syntyr.core.css", markup: ""
  }));
  assert.doesNotThrow(() => api.configuredSnippet({
    theme: "auto", tokens: "", module: "syntyr.core.css", markup: "<p>OK</p>"
  }));
});

test("accepts every nonaggregate shipped Syntyr stylesheet", () => {
  const shipped = readdirSync(new URL("../dist/", import.meta.url)).filter(
    name => name.startsWith("syntyr.") && name.endsWith(".css") &&
      !["syntyr.all.css", "syntyr.css"].includes(name)
  );
  assert.ok(shipped.length >= 17, "The individual modules must be present in dist");
  for (const stylesheet of shipped) {
    const expected = stylesheet === "syntyr.core.css"
      ? ["syntyr.core.css"] : ["syntyr.core.css", stylesheet];
    assert.deepEqual(Array.from(api.requiredStylesheets(stylesheet)), expected);
    assert.ok(readFileSync(new URL(`../dist/${stylesheet}`, import.meta.url)).length > 0);
  }
  assert.throws(() => api.requiredStylesheets("syntyr.all.css"));
  assert.throws(() => api.requiredStylesheets("syntyr.css"));
});

test("format registry preserves native HTML by default and opts into self-hosted Datastar Core", () => {
  const config = {theme: "studio", module: "syntyr.core.css", markup: "<p>Hello</p>"};
  assert.deepEqual(Array.from(api.formats, x => x.id), ["html", "datastar"]);
  assert.doesNotMatch(api.configuredSnippet(config), /<script/);
  const exported = api.configuredSnippet({...config, format: "datastar"});
  assert.match(exported, /src="\.\/datastar-v1\.0\.5\.js"/);
  assert.match(exported, /<p>Hello<\/p>/);
  assert.doesNotMatch(exported, /https:\/\/|datastar-pro/);
  assert.throws(() => api.configuredSnippet({...config, format: "unknown"}));
});

test("download produces a complete HTML document with dependencies in head", () => {
  const doc = api.configuredDocument({theme: "studio", module: "syntyr.core.css",
    markup: "<p>Hello</p>", format: "datastar"});
  assert.match(doc, /^<!doctype html>/);
  assert.match(doc, /<head>[\s\S]*datastar-v1\.0\.5\.js[\s\S]*<\/head>/);
  assert.match(doc, /<body>[\s\S]*<p>Hello<\/p>[\s\S]*<\/body>/);
});

test("curated reactive filters use validated, distinct local signal namespaces", () => {
  const one = api.datastarFilter("first");
  const two = api.datastarFilter("second");
  assert.match(one, /data-bind:_syn_first_query/);
  assert.match(one, /\$_syn_first_query/);
  assert.doesNotMatch(two, /_syn_first_query/);
  assert.match(two, /for="syn-second-query"/);
  assert.match(two, /id="syn-second-query"/);
  assert.throws(() => api.datastarFilter('bad" onclick="x'));
});

test("shared format head is deterministic and rejects unknown formats", () => {
  assert.equal(api.formatHead("html"), "");
  assert.match(api.formatHead("datastar"), /datastar-v1\.0\.5\.js/);
  assert.throws(() => api.formatHead("external"));
});

test("reactive recipes preserve native controls and namespace every signal", () => {
  assert.deepEqual(Array.from(api.reactiveRecipes, entry => entry.id),
    ["filter", "disclosure", "toggle", "views"]);
  for (const entry of api.reactiveRecipes) {
    const first = api.reactiveMarkup(entry.id, "alpha");
    const second = api.reactiveMarkup(entry.id, "beta");
    assert.match(first, /_syn_alpha_/);
    assert.doesNotMatch(second, /_syn_alpha_/);
    assert.equal(first, api.reactiveMarkup(entry.id, "alpha"));
    assert.throws(() => api.reactiveMarkup(entry.id, "bad!"));
  }
  assert.match(api.reactiveMarkup("disclosure", "alpha"), /<details/);
  assert.match(api.reactiveMarkup("toggle", "alpha"), /type="checkbox"/);
  assert.match(api.reactiveMarkup("views", "alpha"), /type="radio"/);
  assert.throws(() => api.reactiveMarkup("unregistered", "alpha"));
});

test("button/card studio emits only bounded numeric token overrides", () => {
  const values = {buttonRadius: 18, buttonPadding: 24, buttonBorder: 3, panelBorder: 2};
  assert.equal(api.buttonCardTokens(values), "--syn-button-radius: 18px; --syn-button-padding-inline: 24px; --syn-button-border-width: 3px; --syn-panel-border-width: 2px;");
  assert.equal(api.buttonCardTokens({buttonRadius: 999, buttonPadding: -100, buttonBorder: 0, panelBorder: 999}), "--syn-button-radius: 40px; --syn-button-padding-inline: 8px; --syn-button-border-width: 1px; --syn-panel-border-width: 4px;");
  for (const invalid of ["1; color:red", NaN, Infinity, null]) assert.throws(() => api.buttonCardTokens({...values, buttonRadius: invalid}));
});

test("motion and bento canonical examples export with exact modules and native markup", () => {
  vm.runInNewContext(readFileSync(new URL("../docs/playground-catalog.js", import.meta.url), "utf8"), context);
  for (const [id, module] of [["catalog-button-motion-title","syntyr.motion.css"],["catalog-image-bento-title","syntyr.recipes.css"]]) {
    const entry = context.window.SYNTYR_PLAYGROUND_CATALOG.find(x => x.id === id);
    assert.ok(entry);
    const config = {theme:"studio",module:entry.module,markup:entry.html};
    for (const format of ["html","datastar"]) {
      const result = api.configuredDocument({...config,format});
      assert.ok(result.includes(entry.html));
      assert.ok(result.includes('href="./'+module+'"'));
      assert.equal(result.includes('datastar-v1.0.5.js'),format==="datastar");
      assert.doesNotMatch(result, /datastar-pro|https:\/\//);
    }
  }
});
