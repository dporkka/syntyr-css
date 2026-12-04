package main

// Experimental literal validator in the existing Go inspector module.
// Not a replacement for the canonical Python validator. Ambiguous syntax
// defers rather than returning incomplete diagnostics.
import (
	"errors"
	"fmt"
	"golang.org/x/net/html"
	"io"
	"net/url"
	"sort"
	"strings"
	"unicode/utf8"
)

type probeClass struct {
	Name        string
	Stylesheets []string
}
type probeContract struct {
	Classes        []probeClass
	Stylesheets    []string
	Attributes     map[string][]string
	AttributeOrder []string `json:"attribute_order"`
	Components     []struct{ Classes []string }
}
type probe struct {
	classes  map[string][]string
	sheets   []string
	attrs    map[string][]string
	keys     []string
	variants map[string]string
}

func newProbe(c probeContract) *probe {
	p := &probe{classes: map[string][]string{}, sheets: append([]string{}, c.Stylesheets...), attrs: map[string][]string{}}
	for _, cl := range c.Classes {
		a := append([]string{}, cl.Stylesheets...)
		sort.Strings(a)
		p.classes[cl.Name] = a
	}
	for k, v := range c.Attributes {
		p.keys = append(p.keys, k)
		p.attrs[k] = append([]string{}, v...)
	}
	p.variants = map[string]string{}
	for _, component := range c.Components {
		for _, base := range component.Classes {
			for _, modifier := range component.Classes {
				if strings.HasPrefix(modifier, base+"--") {
					p.variants[modifier] = base
				}
			}
		}
	}
	sort.Strings(p.keys)
	if len(c.AttributeOrder) == len(p.keys) {
		seen := map[string]bool{}
		valid := true
		for _, key := range c.AttributeOrder {
			if _, ok := p.attrs[key]; !ok || seen[key] {
				valid = false
			}
			seen[key] = true
		}
		if valid {
			p.keys = append([]string{}, c.AttributeOrder...)
		}
	}
	sort.Slice(p.sheets, func(i, j int) bool {
		if len(p.sheets[i]) != len(p.sheets[j]) {
			return len(p.sheets[i]) > len(p.sheets[j])
		}
		return p.sheets[i] < p.sheets[j]
	})
	return p
}

var errDeferred = errors.New("requires canonical Python validator")

func dynamicProbe(s string) bool { return strings.ContainsAny(s, "{}$<>") }
func probeContains(a []string, s string) bool {
	for _, v := range a {
		if v == s {
			return true
		}
	}
	return false
}
func (p *probe) validate(source string) ([]map[string]any, error) {
	return p.validateOptions(source, false, false)
}
func (p *probe) validateOptions(source string, design, semantic bool) ([]map[string]any, error) {
	var sem semanticState
	if !utf8.ValidString(source) || utf8.RuneCountInString(source) > 20000 {
		return nil, errDeferred
	}
	z := html.NewTokenizer(strings.NewReader(source))
	z.SetMaxBuf(80000)
	type frame struct {
		tag            string
		root, possible bool
	}
	type use struct {
		line, col int
		name      string
	}
	stack := []frame{}
	used, unscoped := []use{}, []use{}
	loaded := map[string]bool{}
	out := []map[string]any{}
	complete := false
	line, col := 1, 1
	add := func(l, c int, code, msg string, details map[string]any) {
		m := map[string]any{"line": l, "column": c, "severity": "error", "code": code, "message": msg}
		for k, v := range details {
			m[k] = v
		}
		out = append(out, m)
	}
	closeTag := func(tag string) {
		if semantic {
			sem.close(tag)
		}
		for i := len(stack) - 1; i >= 0; i-- {
			if stack[i].tag == tag {
				stack = stack[:i]
				break
			}
		}
	}
	for {
		kind := z.Next()
		if kind == html.ErrorToken {
			if z.Err() != io.EOF {
				return nil, errDeferred
			}
			break
		}
		l, c := line, col
		raw := z.Raw()
		for _, r := range string(raw) {
			if r == '\n' {
				line++
				col = 1
			} else {
				col++
			}
		}
		if kind != html.StartTagToken && kind != html.SelfClosingTagToken && kind != html.EndTagToken {
			continue
		}
		// HTML5 tokenization discards duplicate attributes; Python's literal
		// parser uses the last one. Do not return a misleading result.
		rawCopy := string(raw)
		tok := z.Token()

		tag := tok.Data
		if kind == html.EndTagToken {
			closeTag(tag)
			continue
		}
		a := map[string]string{}
		for _, v := range tok.Attr {
			if _, exists := a[v.Key]; exists {
				return nil, errDeferred
			}
			a[v.Key] = v.Val
		}
		bare, ordinary := ordinaryAttributes(rawCopy, len(tok.Attr))
		if !ordinary {
			var ok bool
			a, bare, ok = duplicateLiteralAttributes(rawCopy, len(tok.Attr))
			if !ok {
				return nil, errDeferred
			}
		}
		if semantic {
			sem.open(tag, a, bare, l, c, probeContains([]string{"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}, tag))
		}
		if tag == "html" {
			complete = true
		}
		vals := []string{a["class"], a["classname"]}
		if design && !dynamicProbe(vals[0]) && !dynamicProbe(vals[1]) {
			literal := map[string]bool{}
			for _, v := range vals {
				for _, n := range strings.Fields(v) {
					literal[n] = true
				}
			}
			modifiers := []string{}
			for n := range literal {
				if _, ok := p.variants[n]; ok {
					modifiers = append(modifiers, n)
				}
			}
			sort.Strings(modifiers)
			for _, n := range modifiers {
				base := p.variants[n]
				if !literal[base] {
					add(l, c, "missing-variant-base", fmt.Sprintf("'%s' needs '%s' on the same element.", n, base), map[string]any{"class_name": n, "required_base": base})
				}
			}
			shapes := []string{}
			known := true
			for _, suffix := range []string{"bevel", "notch", "bracket", "facet", "step"} {
				n := "syn-frame--" + suffix
				if literal[n] {
					shapes = append(shapes, n)
					if _, ok := p.classes[n]; !ok {
						known = false
					}
				}
			}
			sort.Strings(shapes)
			if len(shapes) > 1 && known {
				add(l, c, "conflicting-frame-shapes", "Choose one frame shape: "+strings.Join(shapes, ", ")+".", map[string]any{"conflicting_classes": shapes})
			}
		}
		root, possible := false, false
		if len(stack) > 0 {
			root = stack[len(stack)-1].root
			possible = stack[len(stack)-1].possible
		}
		for _, v := range vals {
			if dynamicProbe(v) {
				possible = true
			} else if probeContains(strings.Fields(v), "syn-root") {
				root = true
			}
		}
		possible = possible || root
		if !probeContains([]string{"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}, tag) {
			stack = append(stack, frame{tag, root, possible})
		}
		inert := false
		for _, f := range stack {
			if f.tag == "template" {
				inert = true
			}
		}
		if tag == "link" && probeContains(strings.Fields(a["rel"]), "stylesheet") {
			href := a["href"]
			// Python urlsplit accepts percent signs in a local relative path,
			// including literal Django template tags. Preserve raw spelling.
			path := ""
			if strings.HasPrefix(href, "{% ") && strings.HasSuffix(href, " %}") {
				path = href
			} else {
				u, err := url.Parse(href)
				if err != nil {
					return nil, errDeferred
				}
				path = u.EscapedPath()
			}
			path = strings.ReplaceAll(path, "\\", "/")
			for _, name := range p.sheets {
				if path == name || strings.HasSuffix(path, "/"+name) {
					loaded[name] = true
					break
				}
			}
		}
		for _, v := range vals {
			if dynamicProbe(v) {
				continue
			}
			for _, name := range strings.Fields(v) {
				if !strings.HasPrefix(name, "syn-") {
					continue
				}
				if _, ok := p.classes[name]; !ok {
					if utf8.RuneCountInString(name) > 256 {
						return nil, errDeferred
					}
					add(l, c, "unknown-class", fmt.Sprintf("Unknown Syntyr class '%s'.", name), map[string]any{"suggestions": p.suggestions(name)})
					continue
				}
				u := use{l, c, name}
				used = append(used, u)
				if name != "syn-root" && !possible && !inert {
					unscoped = append(unscoped, u)
				}
			}
		}
		for _, k := range p.keys {
			allowed := p.attrs[k]
			if v, ok := a[k]; ok && !bare[k] && !dynamicProbe(v) && len(allowed) > 0 && !probeContains(allowed, v) {
				add(l, c, "invalid-attribute-value", fmt.Sprintf("Invalid %s='%s'; expected one of: %s.", k, v, strings.Join(allowed, ", ")), map[string]any{"attribute": k, "allowed_values": append([]string{}, allowed...)})
			}
		}
		if kind == html.SelfClosingTagToken {
			closeTag(tag)
		}
	}
	if complete {
		for _, u := range unscoped {
			add(u.line, u.col, "unscoped-class", fmt.Sprintf("'%s' is outside .syn-root; wrap it in a Syntyr root.", u.name), map[string]any{"class_name": u.name, "required_root": "syn-root"})
		}
	}
	if len(loaded) > 0 {
		names := []string{}
		for k := range loaded {
			names = append(names, k)
		}
		sort.Strings(names)
		for _, u := range used {
			expected := p.classes[u.name]
			found := false
			for _, v := range expected {
				if loaded[v] {
					found = true
					break
				}
			}
			if found {
				continue
			}
			hints := append([]string{}, expected...)
			sort.Slice(hints, func(i, j int) bool {
				a, b := hints[i], hints[j]
				da, db := strings.Count(a, "/"), strings.Count(b, "/")
				if da != db {
					return da < db
				}
				if len(a) != len(b) {
					return len(a) < len(b)
				}
				return a < b
			})
			if len(hints) > 3 {
				hints = hints[:3]
			}
			add(u.line, u.col, "missing-stylesheet", fmt.Sprintf("'%s' is not in the loaded Syntyr CSS; add %s.", u.name, strings.Join(hints, ", ")), map[string]any{"required_stylesheets": append([]string{}, expected...), "loaded_stylesheets": names})
		}
	}
	if semantic {
		out = append(out, sem.findings(complete)...)
	}
	sort.SliceStable(out, func(i, j int) bool {
		a, b := out[i], out[j]
		if a["line"] != b["line"] {
			return a["line"].(int) < b["line"].(int)
		}
		if a["column"] != b["column"] {
			return a["column"].(int) < b["column"].(int)
		}
		return a["code"] != "missing-stylesheet" && b["code"] == "missing-stylesheet"
	})
	return out, nil
}
