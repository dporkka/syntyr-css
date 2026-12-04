package main

import (
	"encoding/json"
	"os"
	"reflect"
	"testing"
)

func TestNativeLiteralProbe(t *testing.T) {
	c := probeContract{Classes: []probeClass{{"syn-root", []string{"syntyr.css"}}, {"syn-button", []string{"syntyr.css"}}}, Stylesheets: []string{"syntyr.css"}, Attributes: map[string][]string{"data-syn-theme": {"grid"}}}
	p := newProbe(c)
	got, err := p.validate("<html><button class=\"syn-button\" data-syn-theme=\"bad\"></button></html>")
	if err != nil {
		t.Fatal(err)
	}
	if len(got) != 2 || got[0]["code"] != "invalid-attribute-value" || got[1]["code"] != "unscoped-class" {
		t.Fatalf("%v", got)
	}
	got, err = p.validate("<i class=\"syn-buton\"></i>")
	if err != nil || len(got) != 1 || got[0]["code"] != "unknown-class" {
		t.Fatalf("expected structured fuzzy diagnostic, got %v, %v", got, err)
	}
}
func TestProbeCorpusParity(t *testing.T) {
	path := os.Getenv("SYNTYR_PROBE_CORPUS")
	if path == "" {
		t.Skip("corpus not supplied")
	}
	b, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	var input struct {
		Contract probeContract
		Docs     []struct {
			Name, HTML       string
			Design, Semantic bool
			Expected         []map[string]any
		}
	}
	if err = json.Unmarshal(b, &input); err != nil {
		t.Fatal(err)
	}
	p := newProbe(input.Contract)
	matched, deferred, mismatched := 0, 0, 0
	fallback := map[string]bool{
		"semantic/missing-label":                                true,
		"semantic/duplicate-id":                                 true,
		"edge/duplicate-attribute":                              true,
		"examples/go-resource-workbench/templates/page.html":    true,
		"examples/hugo-cms/layouts/baseof.html":                 true,
		"examples/hugo-cms/layouts/home.html":                   true,
		"examples/rust-axum/templates/dashboard.html":           true,
		"examples/server-rendered/django/templates/button.html": true,
	}
	for _, d := range input.Docs {
		got, e := p.validateOptions(d.HTML, d.Design, d.Semantic)
		if e != nil {
			t.Logf("deferred %s", d.Name)
			deferred++
			if !fallback[d.Name] {
				t.Errorf("unexpected deferral %s", d.Name)
			}
			continue
		}
		if fallback[d.Name] {
			t.Errorf("expected fallback %s", d.Name)
		}
		x, _ := json.Marshal(got)
		var norm []map[string]any
		json.Unmarshal(x, &norm)
		if !reflect.DeepEqual(norm, d.Expected) {
			mismatched++
			t.Logf("mismatch %s got=%v expected=%v", d.Name, norm, d.Expected)
		} else {
			matched++
		}
	}
	t.Logf("matched=%d deferred=%d mismatched=%d total=%d", matched, deferred, mismatched, len(input.Docs))
	if mismatched > 0 || deferred > len(fallback) {
		t.Fail()
	}
}
