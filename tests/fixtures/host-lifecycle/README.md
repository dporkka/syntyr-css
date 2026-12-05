# Optional async host lifecycle qualification
Development-only synthetic fixtures. Use the existing locked React/Vite consumer
dependencies, matching Playwright browsers, and the SHA-256 pinned Datastar runtime.
The runner uses loopback HTTP and denies non-loopback browser network requests.
React uses StrictMode cleanup; HTMX disposes on its cleanup event; Datastar uses
an explicit host-owned replacement boundary. No dependency or transport is added
to the CSS package. This checks replacement, abort, stale results, remount,
keyboard selection, FormData, and a forced-colors context, not manual accessibility.
Run the manual browser pipeline or supply cached dependencies and
`DATASTAR_JS_PATH`, `SYNTYR_PLAYWRIGHT_MODULE` locally.

For Go html/template and templ, build with
`sh tests/fixtures/host-lifecycle/build-go.sh /absolute/path/to/fixture`
and set `SYNTYR_GO_BINARY` to that executable. The browser pipeline builds
this fixture in a separate pinned Go step; the runner owns its process lifetime.
The 320 CSS-pixel viewport checks reflow, not actual browser zoom.
