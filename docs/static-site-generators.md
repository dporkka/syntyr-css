# Syntyr with static-site generators

Syntyr's distribution is ordinary, scoped CSS. It does not require a
JavaScript runtime, hydration, Sass, PostCSS, browser-specific components,
or a static-site generator integration package. Generate **semantic HTML**
with your preferred template engine; load one CSS distribution from your
site's assets and put `syn-root` on the intended page or region.

**Version boundary:** the source repository currently contains an
**unreleased** alpha.5 npm package and CSS candidate. The published alpha.4
assets are different. Do not claim `npm install @syntyr/css` will fetch
alpha.5 from the registry; use an actual published, pinned version, a local
package archive, or a self-hosted versioned CSS file.

## Runnable zero-JavaScript marketing site starter

The [Waypoint SaaS marketing starter](https://github.com/dporkka/syntyr-css/blob/6a6c63c6c7de0fcd1b6382d9184f912f548d7f45/examples/site-starters/saas-marketing/README.md)
demonstrates how one Syntyr stylesheet can serve a **complete three-page site**:
a home page with hero, dashboard illustration, feature grid, workflow steps
and native FAQ; a pricing page; and an about page. All content is explicitly
fictional. Unlike a source-only snippet, it includes an offline exporter:

```sh
python3 scripts/export_site_starter.py --output /tmp/waypoint-static
python3 -m http.server 8000 --directory /tmp/waypoint-static
```

Open `http://localhost:8000/`. The export contains its own pinned
`assets/syntyr.core.css`, works offline, and uses **no browser JavaScript**.
The [public preview](https://syntyr-css.pages.dev/examples/site-starters/saas-marketing/)
is available only after the corresponding source change is published.
It is a starting point for Astro, Hugo or Eleventy composition, **not** a
prebuilt adapter for any generator. The source candidate remains unreleased.

The [separate marketing-site deployment guide](https://github.com/dporkka/syntyr-css/blob/main/deploy/saas-marketing/README.md)
adds isolated Vercel and Netlify Git-project settings, plus Render, Cloudflare,
GitHub Pages and ordinary static-server instructions. Build repeatably with
`python3 scripts/build_saas_marketing_site.py`, then publish only
`deploy/saas-marketing/.public` (nine allowlisted files). This is separate
from the repository-root SaaS Admin deployment and does not add a runtime.
The example remains noindexed until its fictional content is replaced.

## Integration matrix

| Generator | Recommended CSS delivery | Base path / deployment concern | Example |
| --- | --- | --- | --- |
| **Astro** | `import '@syntyr/css/core.css'` in an Astro page/layout (local archive or published package) | Astro `base` controls generated asset paths; prefer imported CSS to hardcoded root URLs | [Runnable Astro fixture](https://github.com/dporkka/syntyr-css/tree/main/examples/astro/) |
| **Eleventy (11ty)** | Copy `dist/syntyr.core.css` through `addPassthroughCopy` | Use `pathPrefix` and Eleventy's `url` filter | [Runnable Eleventy fixture](https://github.com/dporkka/syntyr-css/tree/main/examples/eleventy/) |
| **Hugo** | Serve prebuilt CSS from `static/` or a Hugo filesystem mount | Use `relURL` for assets, not a bare `/css/` URL on project subpaths | [Runnable CMS-driven Hugo starter](https://github.com/dporkka/syntyr-css/tree/main/examples/hugo-cms/); [isolated docs proof](https://github.com/dporkka/syntyr-css/tree/main/experiments/hugo/) |
| **Jekyll** | Copy prebuilt CSS into `assets/css/`; do not process it as Sass | Use Liquid `relative_url` and configure `baseurl` for GitHub project pages | Snippet below |
| **Zola** | Export a standalone source starter with local semantic CSS | Use `get_url` and a correctly configured `base_url` | [Zola source starter](https://github.com/dporkka/syntyr-css/tree/main/examples/zola/) |
| **Next.js static export** | Import package CSS once in `app/layout.tsx` or host CSS in `public/` | Configure `output: 'export'` and `basePath` for project subpaths | Notes below |
| **Gatsby, Docusaurus, VitePress** | Import a single local/package stylesheet in the site's global stylesheet entrypoint | Respect each generator's deployment base and output asset resolution | Same HTML and CSS contract |

If you are not using a Node build, **copy the exact released stylesheet into
your static asset directory**. No npm dependency is needed. For pure HTML
and native elements, choose `syntyr.semantic-bundle.css` *instead* of core
and opt in with `class="syn-root syn-semantic"`. For explicit components,
load `syntyr.core.css` once and use classes such as `syn-panel` and
`syn-button`. Do not combine a bundle with its constituent CSS.

## Astro

```astro
---
// examples/astro uses a local file:../.. development dependency.
import '@syntyr/css/core.css';
---
<main class="syn-root syn-page" data-syn-theme="studio">
  <h1 class="syn-heading">Static Astro page</h1>
</main>
```

The import is build-time CSS processing; no Syntyr script is injected.
To publish under a subdirectory, set `base: '/my-project/'` in
`astro.config.mjs`. Do not hardcode `href="/assets/..."` unless you also
account for `import.meta.env.BASE_URL`. See
[Astro's CSS guidance](https://docs.astro.build/en/guides/styling/)
and [base-path configuration](https://docs.astro.build/en/reference/configuration-reference/).

For Markdown pages, use the example's reusable
`src/layouts/Article.astro` layout. It imports
`@syntyr/css/semantic-bundle.css` globally instead of core, and wraps the
Markdown slot in `syn-semantic syn-prose` inside a themed `syn-root`.
The `/guide/` route illustrates headings, lists, quotations, tables and code
without hydration. The dashboard example still uses core CSS alone. The
opt-in prose scope also insets classed syntax-highlighted code blocks without
overriding the highlighter's colors, preserving local horizontal scrolling.

## Eleventy

The [Eleventy example](https://github.com/dporkka/syntyr-css/tree/main/examples/eleventy/) copies the current dist CSS
directly to `_site/assets/syntyr.core.css`; its Nunjucks template uses:

```njk
<link rel="stylesheet" href="{{ '/assets/syntyr.core.css' | url }}">
<main class="syn-root" data-syn-theme="studio">
  <h1 class="syn-heading">Static site</h1>
</main>
```

`pathPrefix: '/syntyr-eleventy/'` deliberately tests a project-pages base
path. Adapt it to your hosting path. No client-side Eleventy JavaScript is
needed. [Eleventy's URL filter](https://www.11ty.dev/docs/filters/url/)
documents subpath behavior.

## Hugo

Copy `dist/syntyr.core.css` to `static/assets/syntyr.core.css`, or use a
filesystem mount as in [the Hugo preview](https://github.com/dporkka/syntyr-css/tree/main/experiments/hugo/). In a Hugo
layout:

```html
<link rel="stylesheet" href="{{ "assets/syntyr.core.css" | relURL }}">
<main class="syn-root" data-syn-theme="studio">...</main>
```

Do not use an unprefixed `/assets/...` URL for GitHub Pages project sites.
For an independent, CMS-driven landing page, the
[runnable Hugo fixture](https://github.com/dporkka/syntyr-css/tree/main/examples/hugo-cms/) renders the **same**
`content/pages/home.json` as the Git-backed CMS starter, with five native
semantic HTML blocks and no browser script:

```sh
python3 scripts/build.py
python3 scripts/build_hugo_cms_starter.py --hugo hugo --output /tmp/syntyr-hugo-site
```

It verifies generated CSS and page URLs under `/syntyr-hugo/` and supports
`--base-url https://example.com/my-project/`. Hugo is a build-time tool,
not a requirement of the Syntyr CSS package.

Hugo's own preview script validates its existing rendered Markdown pages
and local links:

```sh
python3 scripts/verify_hugo_preview.py --hugo /path/to/hugo
```

The CMS starter's single-page template composes
`syn-semantic syn-prose` for readable article measure and vertical rhythm.
Use the existing Hugo personal, business or documentation presets for complete
Markdown content sites, rather than duplicating a theme for each use case.

## Jekyll / GitHub Pages

Jekyll needs only a copied prebuilt asset and native Liquid URL filtering.
In a consumer Jekyll site's root:

```sh
mkdir -p assets/css
cp /path/to/syntyr/dist/syntyr.core.css assets/css/syntyr.core.css
```

In a layout or page (not inside a verbatim Liquid/raw block):

```liquid
<link rel="stylesheet" href="{{ '/assets/css/syntyr.core.css' | relative_url }}">
<main class="syn-root" data-syn-theme="studio">...</main>
```

If the site lives at `https://user.github.io/project/`, set
`baseurl: "/project"` in `_config.yml`. Commit the CSS asset with your
site. Do not put front matter in the CSS file or run it through Jekyll's
Sass compiler. [Jekyll's GitHub Pages guide](https://jekyllrb.com/docs/github-pages/)
explains `relative_url`.

## Astro Starlight

For documentation sites that need native sidebar navigation, a table of
contents, search and a persistent theme preference, use the
[Starlight fixture](https://github.com/dporkka/syntyr-css/tree/main/examples/astro-starlight).
Its optional CSS bridge maps the Studio light and Noir dark palettes onto
Starlight's supported `--sl-*` custom properties. Keep the native components
and add the stylesheet using the integration's `customCss` option.

```js
starlight({
  title: 'My documentation',
  customCss: ['./src/styles/syntyr.css'],
})
```

Copy the fixture's `src/styles/syntyr.css` into an existing Starlight
project. The source fixture has pinned build dependencies and supports
a deployment subdirectory. It does not require adding Syntyr's full CSS
bundle or JavaScript to Starlight. Starlight itself includes browser scripts;
the zero-JavaScript verifier for plain static generators does not apply.

The optional `tests/starlight_browser.cjs` test checks real generated
output with native theme selection, mobile navigation and desktop Pagefind
search. It exercises representative body and active-sidebar contrast,
not every accessibility criterion. See the
[official CSS customization guide](https://starlight.astro.build/guides/css-and-tailwind/).

## Zola

Export a complete Zola content-site starter from the repository:

```sh
python3 scripts/export_zola_starter.py --output /tmp/syntyr-zola
cd /tmp/syntyr-zola
sha256sum -c SHA256SUMS
zola build
```

The export includes native Tera layouts, Markdown content, a 404 page,
the exact local semantic bundle and license. It refuses to overwrite an
existing directory. The default reserved example URL tests a deployment
subpath. Change it before publishing. From the Syntyr checkout, verify:

```sh
python3 scripts/verify_static_generators.py /tmp/syntyr-zola/public --base-path /syntyr-zola/ --site-origin https://example.com
```

Choose a native documentation, blog, portfolio or business preset, plus
the theme and deployment URL at export time (all are checksummed):

```sh
python3 scripts/export_zola_starter.py --output /tmp/syntyr-zola-noir --preset blog --theme noir --base-url https://example.com/docs/
```

The blog preset emits dated posts and a native Atom feed; all four presets
share one Tera layout system and carry only their own Markdown content.

The explicit origin permits Zola's same-origin absolute stylesheet URLs
without allowing external CDN stylesheets. No Node or Sass is needed. Select a Syntyr theme with Zola's
`extra.syntyr_theme` configuration. Replace the fictional content before
disabling the default `demo_noindex` flag.

For manual integration, in the consumer site's root:

```sh
mkdir -p static/assets
cp /path/to/syntyr/dist/syntyr.core.css static/assets/syntyr.core.css
```

In a Tera template:

```tera
<link rel="stylesheet" href="{{ get_url(path='assets/syntyr.core.css') }}">
<main class="syn-root" data-syn-theme="studio">...</main>
```

Set `base_url = "https://example.com/project/"` in `config.toml` for
subpath hosting. This URL is resolved at build time; Syntyr does not need
client JavaScript or a Zola-specific adapter. See [Zola's get_url](https://www.getzola.org/documentation/templates/).

## Next.js export, Gatsby and documentation generators

Next.js supports a static-export deployment using `output: 'export'`
in `next.config.*`. Import one Syntyr CSS file from the top-level App Router
layout and apply `syn-root` in HTML. Adjust `basePath` and static assets
when exporting to a project subpath. **Next.js/Gatsby may ship their own
hydration JavaScript:** "zero Syntyr runtime JS" does *not* mean a zero-JS
site when the generator itself uses client-side code. Gatsby, VitePress
and Docusaurus can consume the same CSS through their respective global
style entrypoints; these are integration instructions, not verified build
fixtures.

## Verification and failure modes

From the Syntyr repository root:

```sh
python3 scripts/build.py --check
python3 -m unittest tests.test_static_site_generators tests.test_adoption_starters
cd examples/eleventy
npm install
npm run build
npm run verify
```

The optional Python verifier checks **generated HTML**, not merely source
templates. It rejects missing/local-unresolvable stylesheets, stylesheet URLs
that ignore the deployment **base path**, unexpected browser scripts, missing
`syn-root` scopes, and CSS output without Syntyr selectors. For a different
generator, point it at its output and pass its exact mount prefix:

```sh
python3 scripts/verify_static_generators.py /path/to/site-output --base-path /my-project/
```

Only run it against pages deliberately built to be JavaScript-free and styled
with Syntyr; it is not a general-purpose validator for unrelated application
routes. It checks output correctness but not browser accessibility, responsive
layout, static exporter security settings, or hosting/CDN rewrite behavior.
For a visual smoke test, serve the generated output at its configured base
path and inspect styles/network requests in an actual browser. The optional
cross-generator Playwright test checks real article output at 320, 768 and
1280 CSS pixels, with browser JavaScript disabled:

```sh
# Build Astro, Zola and Hugo with --preset documentation and their fixture defaults.
# Set SYNTYR_PLAYWRIGHT_MODULE to an existing Playwright installation.
node tests/static_editorial_browser.cjs examples/astro/dist /tmp/syntyr-hugo-site /tmp/syntyr-zola/public
```

For a reproducible two-palette, three-engine run, install the optional
maintainer tools separately, then run:

```sh
python3 scripts/qualify_static_editorial.py --output /tmp/editorial-evidence --hugo hugo --zola zola --browsers chromium firefox webkit
```

The runner builds actual Studio and Noir variants with native generators,
verifies all generated HTML, and stores each browser/theme result separately.
It requires preinstalled Astro dependencies and Playwright browsers and never
downloads tools. Set `SYNTYR_PLAYWRIGHT_MODULE` for a nonstandard installation
and `SYNTYR_FIREFOX_EXECUTABLE`, `SYNTYR_WEBKIT_EXECUTABLE` or
`SYNTYR_CHROMIUM_EXECUTABLE` for explicit cached binaries. Missing browsers
or any failed check produce a nonzero result; no result is silently skipped.
For a narrower local run, explicitly choose the browsers to exercise.

The browser test resolves the fixture deployment URLs to local build files
without contacting external origins. It checks CSS tokens, one H1, a main
landmark, native keyboard skip links, page reflow, and locally scrolling
syntax-highlighted code. It checks the expected native theme, color scheme
and representative body, navigation, code-block and rendered syntax-token
contrast against 4.5:1. Hugo uses its built-in GitHub Dark highlighting style
for readable code in both tested palettes. It does not establish full accessibility compliance.

**Common pitfalls:** using a root-absolute CSS URL on a subpath deployment;
importing core plus the semantic bundle (duplicate styles); applying
`syn-semantic` globally to an existing third-party theme; unpinned remote
CDN URLs; and assuming `file:../..` in a development fixture is a published
npm package. The Syntyr CSS runtime remains zero dependency regardless of
the generator chosen.
