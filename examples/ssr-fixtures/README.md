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
