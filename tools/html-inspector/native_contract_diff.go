package main

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"sort"
	"unicode/utf8"
)

var errBreakingContract = errors.New("potentially breaking public API removals")

type contractSet map[string]bool
type contractInventory struct {
	version                     string
	classes, tokens, attributes map[string]contractSet
	sheets, themes              contractSet
}

// Reject duplicate keys at all depths before decoding; limit nesting and input.
func readUniqueJSON(d *json.Decoder, depth int) (any, error) {
	if depth > 64 {
		return nil, fmt.Errorf("contract nesting exceeds limit")
	}
	t, err := d.Token()
	if err != nil {
		return nil, err
	}
	switch t {
	case json.Delim('{'):
		m := map[string]any{}
		for d.More() {
			k, e := d.Token()
			if e != nil {
				return nil, e
			}
			key, ok := k.(string)
			if !ok {
				return nil, fmt.Errorf("invalid key")
			}
			if _, exists := m[key]; exists {
				return nil, fmt.Errorf("duplicate JSON object key: %s", key)
			}
			v, e := readUniqueJSON(d, depth+1)
			if e != nil {
				return nil, e
			}
			m[key] = v
		}
		_, err = d.Token()
		return m, err
	case json.Delim('['):
		a := []any{}
		for d.More() {
			v, e := readUniqueJSON(d, depth+1)
			if e != nil {
				return nil, e
			}
			a = append(a, v)
		}
		_, err = d.Token()
		return a, err
	default:
		return t, nil
	}
}
func parseContractSet(value any) (contractSet, error) {
	a, ok := value.([]any)
	if !ok {
		return nil, fmt.Errorf("expected string list")
	}
	s := contractSet{}
	for _, item := range a {
		v, ok := item.(string)
		if !ok || v == "" || s[v] {
			return nil, fmt.Errorf("invalid or duplicate string")
		}
		s[v] = true
	}
	return s, nil
}
func readContract(filename string, stdin io.Reader) (contractInventory, error) {
	var c contractInventory
	input := stdin
	if filename != "-" {
		infoBefore, err := os.Stat(filename)
		if err != nil || !infoBefore.Mode().IsRegular() {
			return c, fmt.Errorf("contract must be a regular file")
		}
		f, err := os.Open(filename)
		if err != nil {
			return c, err
		}
		defer f.Close()
		info, err := f.Stat()
		if err != nil || !info.Mode().IsRegular() || !os.SameFile(infoBefore, info) {
			return c, fmt.Errorf("contract must be a regular file")
		}
		input = f
	}
	b, err := io.ReadAll(io.LimitReader(input, (4<<20)+1))
	if err != nil {
		return c, err
	}
	if len(b) > 4<<20 || !utf8.Valid(b) {
		return c, fmt.Errorf("invalid contract size or UTF-8")
	}
	d := json.NewDecoder(bytes.NewReader(b))
	d.UseNumber()
	value, err := readUniqueJSON(d, 0)
	if err != nil {
		return c, err
	}
	if _, err = d.Token(); err != io.EOF {
		return c, fmt.Errorf("unexpected trailing contract data")
	}
	m, ok := value.(map[string]any)
	if !ok || m["schema_version"] != json.Number("1") {
		return c, fmt.Errorf("invalid contract schema")
	}
	c.version, ok = m["source_version"].(string)
	if !ok || c.version == "" {
		return c, fmt.Errorf("invalid source version")
	}
	if c.sheets, err = parseContractSet(m["stylesheets"]); err != nil {
		return c, err
	}
	if c.themes, err = parseContractSet(m["themes"]); err != nil {
		return c, err
	}
	for _, field := range []string{"classes", "tokens"} {
		rows, ok := m[field].([]any)
		if !ok {
			return c, fmt.Errorf("invalid %s inventory", field)
		}
		entries := map[string]contractSet{}
		for _, row := range rows {
			r, ok := row.(map[string]any)
			if !ok {
				return c, fmt.Errorf("invalid %s entry", field)
			}
			name, ok := r["name"].(string)
			if !ok || name == "" || entries[name] != nil {
				return c, fmt.Errorf("invalid or duplicate name")
			}
			set, err := parseContractSet(r["stylesheets"])
			if err != nil {
				return c, err
			}
			for k := range set {
				if !c.sheets[k] {
					return c, fmt.Errorf("undeclared stylesheet: %s", k)
				}
			}
			entries[name] = set
		}
		if field == "classes" {
			c.classes = entries
		} else {
			c.tokens = entries
		}
	}
	a, ok := m["attributes"].(map[string]any)
	if !ok {
		return c, fmt.Errorf("invalid attributes")
	}
	c.attributes = map[string]contractSet{}
	for k, v := range a {
		if k == "" {
			return c, fmt.Errorf("invalid attribute name")
		}
		s, err := parseContractSet(v)
		if err != nil {
			return c, err
		}
		c.attributes[k] = s
	}
	return c, nil
}
func contractKeys(m map[string]contractSet) contractSet {
	s := contractSet{}
	for k := range m {
		s[k] = true
	}
	return s
}
func subtractContract(a, b contractSet) []string {
	r := []string{}
	for k := range a {
		if !b[k] {
			r = append(r, k)
		}
	}
	sort.Strings(r)
	return r
}
func contractDelta(a, b contractSet) map[string][]string {
	return map[string][]string{"added": subtractContract(b, a), "removed": subtractContract(a, b)}
}
func providerRemovals(a, b map[string]contractSet) []map[string]any {
	keys := []string{}
	for k := range a {
		if b[k] != nil {
			keys = append(keys, k)
		}
	}
	sort.Strings(keys)
	result := []map[string]any{}
	for _, k := range keys {
		if removed := subtractContract(a[k], b[k]); len(removed) > 0 {
			result = append(result, map[string]any{"name": k, "stylesheets": removed})
		}
	}
	return result
}
func nativeContractDiff(args []string, input io.Reader, output io.Writer) error {
	if len(args) < 2 || len(args) > 3 || (len(args) == 3 && args[2] != "--fail-on-breaking") || (args[0] == "-" && args[1] == "-") {
		return fmt.Errorf("usage: diff OLD NEW [--fail-on-breaking]")
	}
	old, err := readContract(args[0], input)
	if err != nil {
		return err
	}
	next, err := readContract(args[1], input)
	if err != nil {
		return err
	}
	breaking := false
	changes := map[string]any{}
	for _, pair := range []struct {
		name string
		a, b contractSet
	}{{"classes", contractKeys(old.classes), contractKeys(next.classes)}, {"tokens", contractKeys(old.tokens), contractKeys(next.tokens)}, {"themes", old.themes, next.themes}, {"stylesheets", old.sheets, next.sheets}} {
		delta := contractDelta(pair.a, pair.b)
		changes[pair.name] = delta
		breaking = breaking || len(delta["removed"]) > 0
	}
	attr := map[string]map[string][]string{}
	keys := contractKeys(old.attributes)
	for k := range next.attributes {
		keys[k] = true
	}
	for k := range keys {
		d := contractDelta(old.attributes[k], next.attributes[k])
		if len(d["added"])+len(d["removed"]) > 0 {
			attr[k] = d
		}
		breaking = breaking || len(d["removed"]) > 0
	}
	changes["attributes"] = attr
	cr, tr := providerRemovals(old.classes, next.classes), providerRemovals(old.tokens, next.tokens)
	changes["class_stylesheet_removals"] = cr
	changes["token_stylesheet_removals"] = tr
	breaking = breaking || len(cr)+len(tr) > 0
	err = json.NewEncoder(output).Encode(map[string]any{"schema_version": 1, "source_versions": map[string]string{"old": old.version, "new": next.version}, "breaking": breaking, "changes": changes, "limitations": "Name/export-availability diff only; does not check CSS cascade, visual behavior or accessibility."})
	if err != nil {
		return err
	}
	if breaking && len(args) == 3 {
		return errBreakingContract
	}
	return nil
}
