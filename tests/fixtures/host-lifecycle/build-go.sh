#!/bin/sh
set -eu
root=$(CDPATH= cd -- "$(dirname "$0")/../../.." && pwd)
output="${1:?Specify a binary destination}"
case "$output" in /*) ;; *) output="$root/$output";; esac
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp "$root/examples/server-components-templ/go.mod" "$root/examples/server-components-templ/go.sum" "$work/"
cp "$root/tests/fixtures/host-lifecycle/go/main.go" "$root/tests/fixtures/host-lifecycle/go/choice.templ" "$work/"
cd "$work"
go tool templ generate
CGO_ENABLED=0 go build -trimpath -o "$output" .
go vet ./...
