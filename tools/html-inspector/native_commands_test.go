package main

import (
	"bytes"
	"encoding/json"
	"testing"
)

func TestNativeDiscoveryCommands(t *testing.T) {
	for _, tc := range []struct {
		args  []string
		field string
	}{
		{[]string{"search", "0.3.0-alpha.4", "button"}, "components"},
		{[]string{"man", "0.3.0-alpha.4", "Button"}, "component"},
		{[]string{"man", "0.3.0-alpha.4", "--syn-accent"}, "entry"},
		{[]string{"show", "0.3.0-alpha.4", "catalog-buttons-title"}, "example"},
		{[]string{"deps", "0.3.0-alpha.4", "catalog-buttons-title"}, "required_stylesheets"},
	} {
		var out bytes.Buffer
		if err := runNativeCLI(tc.args, &out); err != nil {
			t.Fatal(tc.args, err)
		}
		var r map[string]any
		if err := json.Unmarshal(out.Bytes(), &r); err != nil || r[tc.field] == nil {
			t.Fatal(tc.args, out.String(), err)
		}
	}
	for _, args := range [][]string{{"show", "0.3.0-alpha.4", "catalog-breadcrumbs-title"}, {"man", "0.3.0-alpha.4", "Content list"}, {"deps", "0.3.0-alpha.5", "../README.md"}} {
		var out bytes.Buffer
		if err := runNativeCLI(args, &out); err == nil || out.Len() != 0 {
			t.Fatal(args, out.String())
		}
	}
}
