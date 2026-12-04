#!/bin/sh
set -eu
export APP_ENV=local APP_DEBUG=false SESSION_DRIVER=file CACHE_STORE=array
export APP_KEY=base64:$(php -r 'echo base64_encode(random_bytes(32));')
port=8123
path=$(php -r 'require "vendor/autoload.php"; $app=require "bootstrap/app.php"; $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap(); echo parse_url(route("default-livewire.update"), PHP_URL_PATH);')
case "$path" in /livewire-*/update|/livewire/update) ;; *) echo "Unexpected local update path"; exit 1;; esac
tmp=$(mktemp -d)
php -S 127.0.0.1:$port -t public public/index.php > "$tmp/server.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; rm -rf "$tmp"' EXIT
for i in 1 2 3 4 5; do
  if curl -fsS "http://127.0.0.1:$port/livewire" -o "$tmp/page"; then break; fi
  sleep 1
done
test -s "$tmp/page"
grep -q 'campaign-name' "$tmp/page"
for asset in syntyr.core.css syntyr.server.css; do
  curl -fsS "http://127.0.0.1:$port/$asset" -o "$tmp/$asset"
  cmp "$tmp/$asset" "public/$asset"
done
echo "HTTP CSS assets match canonical fixture copies"
code=$(curl -sS -o "$tmp/rejected" -w '%{http_code}' -H 'Content-Type: application/json' -H 'X-Livewire: true' -d '{}' "http://127.0.0.1:$port$path")
echo "Tokenless Livewire update: HTTP $code"
test "$code" = 419
