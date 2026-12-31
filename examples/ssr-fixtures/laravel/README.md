# Laravel / Livewire native SSR acceptance fixture

Optional, MIT, source-only development fixture for Syntyr alpha.5. This is not
a production application or a required dependency of Syntyr CSS. All records
are synthetic and state exists only in the fixture's Livewire component.
The fixture uses the canonical Blade field/button and Livewire form from the
public source checkout and stages matching core/server CSS without editing
those sources. The host owns the form, validation, escaping, CSRF and
Livewire client lifecycle.

## Reproduce

Use a disposable copy with PHP 8.5 (the lock includes Symfony 8), Composer 2
and the usual Laravel/PHPUnit extensions. For example, with the cached Composer
2 image used in qualification, from the repository root:

```sh
root="$(pwd -P)"
work="$(mktemp -d)"
cp -R examples/ssr-fixtures/laravel/. "$work/"
sh "$work/prepare.sh" "$root"
cd "$work"
composer install --no-interaction --no-scripts --no-plugins --prefer-dist
composer audit --locked
sh qualify.sh
```

Keep dependency installation isolated; do not disable security advisory
blocking. The checked-in lock resolves Laravel 13.45.0, Livewire 4.4.11 and
PHPUnit 12.5.47. Earlier Laravel 12.72.0 was rejected by Composer advisories.
No real application key is stored: the qualification script generates a
disposable key each run. HTTP acceptance binds to loopback, starts its own
fixture process and checks exact copied CSS bytes and a tokenless update (419).
Do not run this fixture on a public interface or against real records.

## Optional real browser acceptance

In the prepared disposable copy, use a fresh fixture key and local listener:

```sh
export APP_ENV=local APP_DEBUG=false SESSION_DRIVER=file CACHE_STORE=array
export APP_KEY="base64:$(php -r 'echo base64_encode(random_bytes(32));')"
php -S 127.0.0.1:8123 -t public public/index.php
```

In a separate test shell with compatible Playwright browsers, run
`python3 tests/browser.py http://127.0.0.1:8123 --browsers chromium,firefox`.
Stop the fixture listener afterwards. The browser harness rejects non-loopback
origins and blocks requests to other origins. It exercises invalid and valid
submissions and a hostile status string. PHPUnit additionally verifies that
the server-owned saved state cannot be set by the client. These results are
specific to the tested lock; they do not certify every Laravel or Livewire
version, deployment configuration, or full accessibility/authorization.
