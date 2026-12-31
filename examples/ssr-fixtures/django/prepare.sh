#!/bin/sh
set -eu
root=${1:?Pass canonical Syntyr public checkout}
test -f "$root/LICENSE"
cd "$(dirname "$0")"
mkdir -p templates/syntyr static/css
cp "$root/examples/server-rendered/django/views.py" views.py
cp "$root/examples/server-rendered/django/templates/projects.html" "$root/examples/server-rendered/django/templates/button.html" templates/syntyr/
cp "$root/dist/syntyr.core.css" static/css/
