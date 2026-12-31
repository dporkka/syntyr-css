#!/bin/sh
set -eu
root=${1:?Pass the canonical Syntyr public checkout}
test -f "$root/LICENSE"
cd "$(dirname "$0")"
mkdir -p bootstrap/cache storage/framework/views storage/framework/sessions storage/framework/cache/data storage/logs resources/views/components/syntyr public
cp "$root/examples/server-rendered/livewire.blade.php" resources/views/livewire/campaign-source.blade.php
cp "$root/examples/server-rendered/blade/field.blade.php" "$root/examples/server-rendered/blade/button.blade.php" resources/views/components/syntyr/
cp "$root/dist/syntyr.core.css" "$root/dist/syntyr.server.css" public/
