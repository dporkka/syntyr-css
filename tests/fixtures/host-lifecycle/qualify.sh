#!/bin/sh
# Development-only; callers provide the locked React consumer dependencies and pinned Datastar.
set -eu
root=$(CDPATH= cd -- "$(dirname "$0")/../../.." && pwd)
cd "$root"
work=$(mktemp -d)
pid=""
cleanup() {
  if [ -n "$pid" ]; then kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true; fi
  rm -rf "$work"
}
trap cleanup EXIT
if [ -n "${SYNTYR_GO_BINARY:-}" ]; then
  "$SYNTYR_GO_BINARY" > "$work/go.log" 2>&1 &
  pid=$!
  i=0
  while [ ! -s "$work/go.log" ]; do
    kill -0 "$pid"
    i=$((i+1)); [ "$i" -lt 100 ]; sleep .05
  done
  export SYNTYR_GO_FIXTURE="http://$(head -n 1 "$work/go.log")"
fi
export DATASTAR_JS_PATH="${DATASTAR_JS_PATH:-$work/datastar.js}"
if [ ! -f "$DATASTAR_JS_PATH" ]; then
  curl --fail --silent --show-error --location --proto '=https' --max-time 60 https://cdn.jsdelivr.net/gh/starfederation/datastar@v1.0.5/bundles/datastar.js -o "$DATASTAR_JS_PATH"
fi
printf '%s  %s\n' '7380e0344b7f937d80ad70ededa1c28578173157ee4748be1850991491d911fd' "$DATASTAR_JS_PATH" | sha256sum -c -
export NODE_PATH="${SYNTYR_REACT_NODE_PATH:-$root/examples/react-vite/node_modules}"
bundler="${SYNTYR_ESBUILD:-$root/examples/react-vite/node_modules/.bin/esbuild}"
export SYNTYR_REACT_BUNDLE="$work/react.mjs"
"$bundler" tests/fixtures/host-lifecycle/react.tsx --bundle --format=esm --external:/controls.mjs --outfile="$SYNTYR_REACT_BUNDLE"
node tests/fixtures/host-lifecycle/host-matrix.cjs
