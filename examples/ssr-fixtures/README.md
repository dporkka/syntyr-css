# Optional native SSR acceptance

These MIT source fixtures are development-only and use synthetic records.
Prepare each fixture according to its README. Each uses the canonical
public source templates and CSS, not copies in the package distribution.

For a state-specific automated accessibility probe, run the fixture on
an isolated loopback listener and use the locally installed Playwright
Chromium and a developer-supplied, trusted local axe-core script:

```sh
python3 examples/ssr-fixtures/native-a11y.py django http://127.0.0.1:8123 \
  --axe /path/to/axe.min.js --output /tmp/django-axe.json
```

Select `django`, `laravel`, `phoenix`, or `rails`. The harness accepts only
loopback origins, blocks other origins, checks real keyboard submission
and result/validation semantics at 390 and 1280 CSS pixels, and retains
both WCAG-tagged axe violations and inconclusive targets as JSON.
Confirmed violations cause a nonzero exit. Inconclusive findings are not
certified passes. The probe is not a full WCAG audit, does not substitute
for screen-reader, keyboard-only, zoom and forced-colors manual testing,
and does not replace each fixture's multi-engine and no-JS acceptance.
Axe and Playwright are developer-only test dependencies.

## Deterministic starter archives

From the source checkout, run
`python3 scripts/export_ssr_starter.py django --output /tmp/django.zip`
(or select `laravel`, `phoenix`, or `rails`). The output must not exist.
Each ZIP contains a reviewed fixture directory, canonical source and CSS,
MIT license, and a SHA256 file manifest. Extract it into a new directory,
install the fixture's locked dependencies, then run its prepare script with
the absolute path to the sibling source directory. No package dependencies
or credentials are bundled. The archives are source candidates, not
production deployments or signed releases.

The separate Woodpecker `native-ssr.yaml` workflow runs on an explicit manual
event only, with pinned public runtime images. It is not a required PR gate
and does not replace the separate three-engine browser acceptance.
