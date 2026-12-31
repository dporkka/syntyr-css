# Django native SSR acceptance fixture

Optional MIT source fixture. No database, real records, required JavaScript,
or new Syntyr core dependency. The host owns URL routing, template escaping,
method restrictions and CSRF middleware. The fixture stages exact canonical
Django sources and core CSS from the public checkout.

From the public repository root, use a disposable directory:

```sh
root="$(pwd -P)"
work="$(mktemp -d)"
cp -R examples/ssr-fixtures/django/. "$work/"
sh "$work/prepare.sh" "$root"
cd "$work"
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m django test test_native --settings=settings --verbosity=2
```

The exact pins cover Django 5.2.20 and its tested dependency set on Python
3.14 (Linux). A separate native browser check uses the host-owned development
server exclusively on loopback; staticfiles' development-only `--insecure`
switch serves fixture CSS with DEBUG disabled, not a production server:

```sh
.venv/bin/python -m django runserver 127.0.0.1:8123 --settings=settings --insecure --noreload
```

From another shell in the prepared copy, with a compatible Playwright
installation, run `python3 browser.py http://127.0.0.1:8123`. Stop the fixture
server afterwards. Native tests cover rendered search, escaped attributes,
bounded queries, native disabled controls, GET-only enforcement and tokenless
POST rejection using real Django CSRF middleware. Browser tests exercise
search, reset, escaped input, table and status semantics with JS disabled.
These focused checks do not establish production security or full WCAG
compliance. The fixture contains no write route or authorization model.
