package main

import (
	"encoding/json"
	"fmt"
	"strings"
	"unicode/utf8"
)

type componentSearchEntry struct {
	Name    string   `json:"name"`
	Notes   string   `json:"notes"`
	Classes []string `json:"classes"`
}
type commandIndex struct {
	Search   map[string]json.RawMessage `json:"search"`
	Manuals  map[string]json.RawMessage `json:"manuals"`
	Examples map[string]json.RawMessage `json:"examples"`
}

func embeddedCommands(release string) (commandIndex, error) {
	var result commandIndex
	if release != "0.3.0-alpha.4" && release != "0.3.0-alpha.5" {
		return result, fmt.Errorf("unsupported public release")
	}
	raw, err := nativeSnapshots.ReadFile("snapshots/commands-" + release + ".json")
	if err != nil {
		return result, err
	}
	err = json.Unmarshal(raw, &result)
	return result, err
}
func nativeDiscovery(command, release, name string) (map[string]any, error) {
	if !utf8.ValidString(name) || utf8.RuneCountInString(name) > 256 {
		return nil, fmt.Errorf("query exceeds limit")
	}
	if command == "man" && (strings.HasPrefix(name, "syn-") || strings.HasPrefix(name, "--syn-")) {
		c, err := embeddedCatalog(release)
		if err != nil {
			return nil, err
		}
		return c.lookup(name)
	}
	index, err := embeddedCommands(release)
	if err != nil {
		return nil, err
	}
	var raw json.RawMessage
	switch command {
	case "search":
		fold, err := loadPythonFold()
		if err != nil {
			return nil, err
		}
		term := fold.query(name)
		var rows []json.RawMessage
		if err := json.Unmarshal(index.Search["components"], &rows); err != nil {
			return nil, err
		}
		matches := []json.RawMessage{}
		for _, row := range rows {
			var e componentSearchEntry
			if err := json.Unmarshal(row, &e); err != nil {
				return nil, err
			}
			if strings.Contains(fold.fold(e.Name+" "+e.Notes+" "+strings.Join(e.Classes, " ")), term) {
				matches = append(matches, row)
			}
			if len(matches) == 40 {
				break
			}
		}
		result := map[string]any{}
		for k, v := range index.Search {
			result[k] = v
		}
		result["components"] = matches
		return result, nil
	case "man":
		if strings.HasPrefix(name, "catalog-") {
			raw = index.Manuals[name]
		} else {
			fold, err := loadPythonFold()
			if err != nil {
				return nil, err
			}
			key := fold.query(name)
			// Canonical catalog IDs require the raw, exact catalog- prefix.
			// Casefold and strip apply only to curated component names.
			if !strings.HasPrefix(key, "catalog-") {
				raw = index.Manuals[key]
			}
		}
	case "show", "deps":
		raw = index.Examples[name]
	default:
		return nil, fmt.Errorf("unknown discovery command")
	}
	if len(raw) == 0 {
		return nil, fmt.Errorf("unknown or unavailable public entry %q", name)
	}
	var result map[string]any
	if err := json.Unmarshal(raw, &result); err != nil {
		return nil, err
	}
	if command == "deps" {
		e, ok := result["example"].(map[string]any)
		if !ok {
			return nil, fmt.Errorf("invalid embedded example")
		}
		for _, key := range []string{"id", "required_stylesheets", "native_feature_requirements"} {
			result[key] = e[key]
		}
		delete(result, "example")
	}
	return result, nil
}
