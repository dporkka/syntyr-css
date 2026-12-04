package main

import (
	"fmt"
	"strings"
)

// Literal-source semantics intentionally follow the Python stack, rather than
// HTML5 DOM repair. This is not an accessibility-tree implementation.
type semanticNode struct {
	tag       string
	attrs     map[string]string
	bare      map[string]bool
	parent    *semanticNode
	line, col int
}
type semanticState struct {
	nodes []*semanticNode
	stack []*semanticNode
}

func (s *semanticState) open(tag string, a map[string]string, bare map[string]bool, l, c int, void bool) {
	n := &semanticNode{tag: tag, attrs: a, bare: bare, line: l, col: c}
	if len(s.stack) > 0 {
		n.parent = s.stack[len(s.stack)-1]
	}
	inert := tag == "template"
	for p := n.parent; p != nil; p = p.parent {
		if p.tag == "template" {
			inert = true
			break
		}
	}
	if !inert {
		s.nodes = append(s.nodes, n)
	}
	if !void {
		s.stack = append(s.stack, n)
	}
}
func (s *semanticState) close(tag string) {
	for i := len(s.stack) - 1; i >= 0; i-- {
		if s.stack[i].tag == tag {
			s.stack = s.stack[:i]
			return
		}
	}
}
func hasAttr(n *semanticNode, k string) bool { _, ok := n.attrs[k]; return ok }
func labelable(n *semanticNode) bool {
	if strings.Contains(n.tag, "-") || hasAttr(n, "is") {
		return true
	}
	return probeContains([]string{"button", "input", "meter", "output", "progress", "select", "textarea"}, n.tag) && !(n.tag == "input" && strings.ToLower(n.attrs["type"]) == "hidden")
}
func (s *semanticState) findings(complete bool) []map[string]any {
	out := []map[string]any{}
	add := func(n *semanticNode, code, msg, severity string) {
		out = append(out, map[string]any{"line": n.line, "column": n.col, "code": code, "message": msg, "severity": severity})
	}
	err := func(n *semanticNode, code, msg string) { add(n, code, msg, "error") }
	ids := map[string]*semanticNode{}
	labels := map[string]bool{}
	for _, n := range s.nodes {
		id := n.attrs["id"]
		if id != "" && !dynamicProbe(id) {
			if ids[id] != nil {
				err(n, "duplicate-id", fmt.Sprintf("Duplicate id='%s'.", id))
			} else {
				ids[id] = n
			}
		}
		if n.tag == "label" {
			t := n.attrs["for"]
			if t != "" && !dynamicProbe(t) {
				labels[t] = true
			}
		}
	}
	// Accumulate table descendant flags in one traversal. Nearest-table
	// attribution would lose nested-table descendants relative to Python.
	type tableFlags struct{ th, caption bool }
	tables := map[*semanticNode]tableFlags{}
	for _, n := range s.nodes {
		if n.tag != "th" && n.tag != "caption" {
			continue
		}
		for p := n.parent; p != nil; p = p.parent {
			if p.tag == "table" {
				f := tables[p]
				f.th = f.th || n.tag == "th"
				f.caption = f.caption || n.tag == "caption"
				tables[p] = f
			}
		}
	}
	for _, n := range s.nodes {
		a, tag := n.attrs, n.tag
		id := a["id"]
		if tag == "summary" && (n.parent == nil || n.parent.tag != "details") {
			err(n, "summary-outside-details", "summary must be a direct child of details to be an interactive disclosure.")
		}
		if complete && tag == "input" {
			if t, ok := a["list"]; ok && !n.bare["list"] && !dynamicProbe(t) {
				dest := ids[t]
				if dest == nil {
					err(n, "missing-native-target", fmt.Sprintf("input list='%s' does not reference an element.", t))
				} else if dest.tag != "datalist" {
					err(n, "invalid-datalist-target", fmt.Sprintf("input list='%s' must reference a datalist element.", t))
				}
			}
		}
		if complete {
			for _, k := range []string{"popovertarget", "commandfor"} {
				t, ok := a[k]
				if !ok || n.bare[k] || dynamicProbe(t) {
					continue
				}
				dest := ids[t]
				if dest == nil {
					err(n, "missing-native-target", fmt.Sprintf("%s references missing id='%s'.", k, t))
				} else if k == "popovertarget" && !hasAttr(dest, "popover") {
					err(n, "invalid-popover-target", fmt.Sprintf("popovertarget='%s' must point to an element with a popover attribute.", t))
				} else if k == "commandfor" && tag == "button" {
					cmd := strings.ToLower(a["command"])
					if probeContains([]string{"show-modal", "close", "request-close"}, cmd) && dest.tag != "dialog" {
						err(n, "invalid-dialog-target", fmt.Sprintf("command='%s' requires a dialog target.", cmd))
					}
				}
			}
		}
		if probeContains([]string{"input", "textarea", "select"}, tag) {
			typ := ""
			if tag == "input" {
				typ = strings.ToLower(a["type"])
				if typ == "" {
					typ = "text"
				}
			}
			hidden := hasAttr(n, "hidden")
			wrapped := false
			for p := n.parent; p != nil; p = p.parent {
				hidden = hidden || hasAttr(p, "hidden")
				if p.tag == "label" && (p.attrs["for"] == "" || p.attrs["for"] == id) {
					wrapped = true
				}
			}
			dynamic := dynamicProbe(id) || dynamicProbe(a["aria-label"]) || dynamicProbe(a["aria-labelledby"])
			if !hidden && !dynamic && !probeContains([]string{"hidden", "submit", "reset"}, typ) {
				native := ""
				if typ == "image" {
					native = a["alt"]
				} else if typ == "button" {
					native = a["value"]
				}
				named := wrapped || (id != "" && labels[id]) || strings.TrimSpace(native) != "" || strings.TrimSpace(a["aria-label"]) != "" || strings.TrimSpace(a["aria-labelledby"]) != "" || strings.TrimSpace(a["title"]) != ""
				if !named {
					err(n, "missing-form-label", fmt.Sprintf("%s needs a visible label or accessible name.", tag))
				}
			}
		}
		if complete && tag == "label" {
			t := a["for"]
			if t != "" && !dynamicProbe(t) {
				dest := ids[t]
				if dest == nil {
					err(n, "missing-label-target", fmt.Sprintf("label for='%s' has no matching id.", t))
				} else if !labelable(dest) {
					err(n, "invalid-label-target", fmt.Sprintf("label for='%s' does not reference a labelable element.", t))
				}
			}
		}
		if complete {
			for _, k := range []string{"aria-labelledby", "aria-describedby"} {
				refs := a[k]
				if refs == "" || dynamicProbe(refs) {
					continue
				}
				for _, t := range strings.Fields(refs) {
					if ids[t] == nil {
						err(n, "missing-aria-reference", fmt.Sprintf("%s references missing id='%s'.", k, t))
					}
				}
			}
		}
		if tag == "tr" && hasAttr(n, "aria-selected") && !n.bare["aria-selected"] {
			for p := n.parent; p != nil; p = p.parent {
				if p.tag == "table" {
					if !probeContains([]string{"grid", "treegrid"}, p.attrs["role"]) {
						add(n, "aria-selected-static-table", "Ordinary table rows cannot model interactive selection; use data-syn-state for visual highlighting or implement a real grid.", "warning")
					}
					break
				}
			}
		}
		if tag == "table" && a["aria-label"] == "" && a["aria-labelledby"] == "" {
			f := tables[n]
			if f.th && !f.caption {
				add(n, "table-missing-name", "Data table has no caption or accessible name; consider a caption.", "warning")
			}
		}
	}
	return out
}
