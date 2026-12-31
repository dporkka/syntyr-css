# Syntyr + Astro Starlight

A native Starlight documentation example with Studio (light) and Noir (dark)
palettes. The opt-in stylesheet maps Syntyr's canonical color roles to
Starlight's documented custom properties. No core CSS, JavaScript dependency,
or component override is needed to use the palette bridge.

## Run the isolated fixture

Node.js 22.23.4 or newer is required. The fixture has its own pinned lockfile.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm run preview
```

The example builds for `/syntyr-starlight/`. Open the preview URL at that
prefix. Change the Astro `site` and `base` options for a real deployment.
The example content is fictional and deliberately marked noindex; replace
it before removing that setting.

## Use the stylesheet in another Starlight project

Copy `src/styles/syntyr.css` into your project and add its path to
`customCss` in the Starlight integration configuration. Keep the upstream
theme selector, sidebar and Pagefind integration. This is an optional source
fixture, not an additional published `@syntyr/css` package export.

The bridge adds no browser JavaScript. Starlight itself includes scripts
for search, navigation and theme selection. Do not use the repository's
zero-executable-JavaScript verifier for this fixture.

See [Starlight styling documentation](https://starlight.astro.build/guides/css-and-tailwind/).

## Acceptance

From the Syntyr repository root, use an existing Playwright installation:

```sh
python3 -m unittest discover -s tests -p test_starlight_integration.py -v
SYNTYR_STARLIGHT_BROWSER=chromium node tests/starlight_browser.cjs examples/astro-starlight/dist
```

Run the browser test with chromium, firefox and webkit. Each executes
six cases (320, 768, 1280 CSS pixels, two themes), testing the palette,
reflow, body/current-navigation contrast, mobile navigation, native skip
link, persisted theme choice and desktop Pagefind search. Asset requests
are fulfilled from local build output; external requests and page errors
fail the test. The browser module and executable may be selected using
SYNTYR_PLAYWRIGHT_MODULE and SYNTYR_STARLIGHT_EXECUTABLE.
This is targeted fixture evidence, not a comprehensive accessibility audit.
