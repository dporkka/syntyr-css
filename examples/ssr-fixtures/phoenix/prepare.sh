#!/bin/sh
set -eu
root=${1:?Pass canonical public Syntyr checkout}
test -f "$root/LICENSE"
cd "$(dirname "$0")"
mkdir -p lib/templates priv/static/assets
cp "$root/examples/server-rendered/liveview.heex" lib/templates/campaign.html.heex
cp "$root/examples/server-rendered/liveview_components.ex" lib/server_components.ex
cp "$root/dist/syntyr.core.css" "$root/dist/syntyr.server.css" priv/static/assets/
cp deps/phoenix/priv/static/phoenix.js priv/static/assets/
cp deps/phoenix_live_view/priv/static/phoenix_live_view.js priv/static/assets/
