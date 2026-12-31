package main

import (
	"bytes"
	"crypto/sha256"
	"fmt"
	"strings"
	"testing"
)

const testCatalogSnapshot = `{"schema_version":1,"release":"0.3.0-alpha.5","release_status":"unreleased_candidate","entries":{"syn-root":{"name":"syn-root","kind":"class","stylesheet":"syntyr.core.css","description":"Root"}},"registry":{"core":{"id":"core","host":"html","dependencies":[]},"native":{"id":"native","host":"livewire","dependencies":["core"]}},"hosts":["html","livewire"]}`

func TestNativeCatalogSnapshotResolvesOrderedDependencies(t *testing.T) {
	digest := fmt.Sprintf("%x", sha256.Sum256([]byte(testCatalogSnapshot)))
	var out bytes.Buffer
	err := runWithInput([]string{"--catalog-query", "0.3.0-alpha.5", digest, "resolve", "native", "livewire"}, strings.NewReader(testCatalogSnapshot), &out, &bytes.Buffer{})
	if err != nil || !strings.Contains(out.String(), `"order":["core","native"]`) {
		t.Fatalf("%v %s", err, out.String())
	}
}
func TestNativeCatalogSnapshotRejectsWrongReleaseDigestHostAndUnknown(t *testing.T) {
	digest := fmt.Sprintf("%x", sha256.Sum256([]byte(testCatalogSnapshot)))
	for _, args := range [][]string{
		{"0.3.0-alpha.4", digest, "resolve", "native", "livewire"},
		{"0.3.0-alpha.5", strings.Repeat("0", 64), "lookup", "syn-root"},
		{"0.3.0-alpha.5", digest, "resolve", "native", "html"},
		{"0.3.0-alpha.5", digest, "resolve", "../private", "livewire"},
	} {
		var out bytes.Buffer
		if err := runWithInput(append([]string{"--catalog-query"}, args...), strings.NewReader(testCatalogSnapshot), &out, &bytes.Buffer{}); err == nil || out.Len() != 0 {
			t.Fatalf("accepted %v: %v %s", args, err, out.String())
		}
	}
}
