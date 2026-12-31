package main

import (
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"io"
	"regexp"
	"strings"
	"unicode/utf8"
)

const maxCatalogSnapshot = 4 << 20

var publicRegistryID = regexp.MustCompile("^[a-z0-9]+(-[a-z0-9]+)*$")

type catalogSnapshot struct {
	Schema   int                        `json:"schema_version"`
	Release  string                     `json:"release"`
	Status   string                     `json:"release_status"`
	Entries  map[string]json.RawMessage `json:"entries"`
	Registry map[string]json.RawMessage `json:"registry"`
	Hosts    []string                   `json:"hosts"`
}
type registryNode struct {
	ID           string   `json:"id"`
	Host         string   `json:"host"`
	Dependencies []string `json:"dependencies"`
}

func loadCatalogSnapshot(input io.Reader, release, digest string) (*catalogSnapshot, error) {
	raw, err := io.ReadAll(io.LimitReader(input, maxCatalogSnapshot+1))
	if err != nil {
		return nil, err
	}
	if len(raw) > maxCatalogSnapshot || !utf8.Valid(raw) || fmt.Sprintf("%x", sha256.Sum256(raw)) != digest {
		return nil, fmt.Errorf("invalid catalog snapshot digest or size")
	}
	var s catalogSnapshot
	if err = decodeWorkerFrame(raw, &s); err != nil {
		return nil, fmt.Errorf("invalid catalog snapshot")
	}
	expected := ""
	switch release {
	case "0.3.0-alpha.4":
		expected = "published"
	case "0.3.0-alpha.5":
		expected = "unreleased_candidate"
	default:
		return nil, fmt.Errorf("unsupported public release")
	}
	if s.Schema != 1 || s.Release != release || s.Status != expected || len(s.Entries) == 0 || len(s.Entries) > 20000 || len(s.Registry) > 1024 || len(s.Hosts) > 64 {
		return nil, fmt.Errorf("invalid catalog release or inventory")
	}
	if expected == "published" && len(s.Registry) != 0 {
		return nil, fmt.Errorf("published registry unavailable")
	}
	return &s, nil
}

func (s *catalogSnapshot) lookup(name string) (map[string]any, error) {
	if len(name) > 256 || !(strings.HasPrefix(name, "syn-") || strings.HasPrefix(name, "--syn-")) {
		return nil, fmt.Errorf("invalid public API name")
	}
	raw, ok := s.Entries[name]
	if !ok {
		return nil, fmt.Errorf("unknown public API name")
	}
	var entry struct{ Name, Kind, Stylesheet, Description string }
	if err := json.Unmarshal(raw, &entry); err != nil || entry.Name != name || entry.Stylesheet == "" || entry.Kind != "class" && entry.Kind != "token" {
		return nil, fmt.Errorf("invalid catalog entry")
	}
	return map[string]any{"release": s.Release, "release_status": s.Status, "curated_catalog": true, "entry": raw}, nil
}

func (s *catalogSnapshot) resolve(name, host string) (map[string]any, error) {
	if s.Status != "unreleased_candidate" || !probeContains(s.Hosts, host) || !publicRegistryID.MatchString(name) || len(name) > 128 {
		return nil, fmt.Errorf("invalid registry release, host or item")
	}
	visiting, visited := map[string]bool{}, map[string]bool{}
	order := []string{}
	items := []json.RawMessage{}
	var visit func(string) error
	visit = func(id string) error {
		if visited[id] {
			return nil
		}
		if visiting[id] {
			return fmt.Errorf("cyclic registry dependency")
		}
		raw, ok := s.Registry[id]
		if !ok || !publicRegistryID.MatchString(id) {
			return fmt.Errorf("unknown public registry item")
		}
		var node registryNode
		if err := json.Unmarshal(raw, &node); err != nil || node.ID != id || len(node.Dependencies) > 1024 || !probeContains(s.Hosts, node.Host) {
			return fmt.Errorf("invalid registry metadata")
		}
		if node.Host != "html" && node.Host != host {
			return fmt.Errorf("registry host mismatch")
		}
		visiting[id] = true
		for _, dep := range node.Dependencies {
			if err := visit(dep); err != nil {
				return err
			}
		}
		delete(visiting, id)
		visited[id] = true
		order = append(order, id)
		items = append(items, raw)
		return nil
	}
	if err := visit(name); err != nil {
		return nil, err
	}
	return map[string]any{"schema_version": 1, "release": s.Release, "release_status": s.Status, "license": "MIT", "visibility": "public", "note": "Local source candidate metadata only; not proof of publication or installation.", "order": order, "items": items}, nil
}

// Local read-only prototype: a caller-pinned public snapshot, no filesystem
// traversal or registry acquisition. The digest proves identity, not publisher authenticity.
func runCatalogQuery(args []string, input io.Reader, output io.Writer) error {
	if len(args) < 4 || len(args) > 5 {
		return fmt.Errorf("expected release digest lookup name OR release digest resolve name host")
	}
	s, err := loadCatalogSnapshot(input, args[0], args[1])
	if err != nil {
		return err
	}
	var result map[string]any
	switch args[2] {
	case "lookup":
		if len(args) != 4 {
			return fmt.Errorf("invalid lookup arguments")
		}
		result, err = s.lookup(args[3])
	case "resolve":
		if len(args) != 5 {
			return fmt.Errorf("invalid resolve arguments")
		}
		result, err = s.resolve(args[3], args[4])
	default:
		return fmt.Errorf("unknown catalog operation")
	}
	if err != nil {
		return err
	}
	return json.NewEncoder(output).Encode(result)
}
