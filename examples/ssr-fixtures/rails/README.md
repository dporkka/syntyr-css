# Rails / Hotwire native SSR acceptance fixture

Optional MIT source fixture. No database, production records or required
Syntyr JavaScript. Rails owns routing, escaping and CSRF; Turbo is an optional
host-owned enhancement. The fixture stages the canonical ERB search and
button and the matching core/server CSS.

Tested with Ruby 3.4.13, Rails 8.1.4.1, turbo-rails 2.0.23 (Turbo 8.0.23)
and Bundler 2.6.9 on Linux x86_64. Native gem builds require a compiler and
Make; the isolated ruby:3.4-bookworm image has both. Do not install build
tools globally merely to qualify this fixture.

From the public repository root, use a disposable directory:

```sh
root="$(pwd -P)"
work="$(mktemp -d)"
cp -R examples/ssr-fixtures/rails/. "$work/"
cd "$work"
export BUNDLE_PATH="$work/vendor/bundle" BUNDLE_FROZEN=true RAILS_ENV=test
bundle install
sh prepare.sh "$root"
bundle exec ruby test/native_test.rb
```

Use only an isolated loopback development listener for the actual browser test:

```sh
bundle exec puma -b tcp://127.0.0.1:8123 -t 1:2 config.ru
```

From a separate shell, with compatible Playwright browsers, run
`python3 test/browser.py http://127.0.0.1:8123` and stop the fixture afterwards.
The harness rejects non-loopback origins and external requests. It checks the
actual Turbo-Frame header, unchanged URL and retained keyboard focus; with
JavaScript disabled, the same GET form performs native full-page navigation.
Both modes cover filtering, escaping and clearing results in all three engines.

The native tests verify bounded and non-string queries, escaped attributes,
native button semantics, GET-only routing, and a tokenless POST rejected by
Rails CSRF middleware. This synthetic read-only fixture is not a production
authorization model, a full WCAG certification or a general Rails-version
compatibility guarantee.
