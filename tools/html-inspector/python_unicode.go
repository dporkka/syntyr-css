package main

import (
	"encoding/json"
	"fmt"
	"strings"
)

type pythonFold struct {
	Version    string            `json:"unicode_version"`
	Casefold   map[string]string `json:"casefold"`
	Whitespace []string          `json:"whitespace"`
}

func loadPythonFold() (pythonFold, error) {
	var table pythonFold
	raw, err := nativeSnapshots.ReadFile("snapshots/unicode-fold.json")
	if err != nil {
		return table, err
	}
	if err = json.Unmarshal(raw, &table); err != nil {
		return table, err
	}
	if table.Version != "16.0.0" || len(table.Casefold) == 0 || len(table.Whitespace) == 0 {
		return table, fmt.Errorf("invalid Unicode snapshot")
	}
	return table, nil
}
func (p pythonFold) fold(s string) string {
	var out strings.Builder
	for _, r := range s {
		if f, ok := p.Casefold[string(r)]; ok {
			out.WriteString(f)
		} else {
			out.WriteRune(r)
		}
	}
	return out.String()
}
func (p pythonFold) query(s string) string {
	return p.fold(strings.TrimFunc(s, func(r rune) bool { return probeContains(p.Whitespace, string(r)) }))
}
