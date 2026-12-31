# Phoenix / LiveView native SSR acceptance fixture

Optional MIT, synthetic source fixture. No database, real records, or new
Syntyr core runtime. The host owns LiveView events, validation, CSRF, client
socket, and session. The canonical HEEx sources and CSS are staged without
editing them; the host's local client scripts come from its locked Hex packages.

## Reproduce

From the public Syntyr repository root, use a disposable directory. The tested
runtime was Elixir 1.19.7 / OTP 28 with Phoenix 1.8.17 and LiveView 1.2.15.

```sh
root="$(pwd -P)"
work="$(mktemp -d)"
cp -R examples/ssr-fixtures/phoenix/. "$work/"
cd "$work"
mix local.hex --force
MIX_ENV=test mix deps.get
mix hex.audit
sh prepare.sh "$root"
MIX_ENV=test mix test
```

The lock includes the test-only lazy_html native package. Use a supported
precompiled NIF platform or an isolated compiler environment. Do not disable
advisory checks. All sessions use disposable generated signing material.

## Actual browser checks

In the prepared copy, start a development-only listener on loopback:

```sh
FIXTURE_SERVER=1 MIX_ENV=test mix phx.server
```

In a separate test shell with compatible Playwright browsers, run
`python3 test/browser.py http://127.0.0.1:8123`, then stop the fixture.
The browser harness accepts only loopback origins and blocks other origins.
It tests actual connected LiveView validation and save events, escaped
status rendering, accessible error associations and tokenless HTTP POST
rejection on a synthetic read-only route. Three native ExUnit tests and
Chromium, Firefox, and WebKit browser flows passed on the exact fixture.
This is focused version-specific evidence, not production certification,
a comprehensive authorization model, or full accessibility review.
