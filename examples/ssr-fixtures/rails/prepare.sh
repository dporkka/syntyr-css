#!/bin/sh
set -eu
root=${1:?Pass canonical public Syntyr checkout}
test -f "$root/LICENSE"
cd "$(dirname "$0")"
mkdir -p app/controllers app/views/syntyr_projects app/views/syntyr public/assets
cp "$root/examples/rails-hotwire/app/controllers/syntyr_projects_controller.rb" app/controllers/
cp "$root/examples/rails-hotwire/app/views/syntyr_projects/index.html.erb" app/views/syntyr_projects/
cp "$root/examples/server-rendered/rails/button.html.erb" app/views/syntyr/_button.html.erb
cp "$root/dist/syntyr.core.css" "$root/dist/syntyr.server.css" public/assets/
turbo=$(bundle show turbo-rails)
cp "$turbo/app/assets/javascripts/turbo.js" public/assets/
