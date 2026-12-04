package main

import (
	"bytes"
	"crypto/sha256"
	"embed"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"os"
	"path"
	"path/filepath"
	"strings"
)

//go:embed snapshots/*.json
var nativeSnapshots embed.FS

type planAsset struct {
	Path   string `json:"path"`
	SHA256 string `json:"sha256"`
	Bytes  int64  `json:"bytes"`
}
type planItem struct {
	Host  string      `json:"host"`
	Files []planAsset `json:"files"`
}
type planIndex struct {
	Version string              `json:"version"`
	Items   map[string]planItem `json:"items"`
}
type plannedAsset struct {
	planAsset
	Status string `json:"status"`
}

func embeddedCatalog(release string) (*catalogSnapshot, error) {
	if release != "0.3.0-alpha.4" && release != "0.3.0-alpha.5" {
		return nil, fmt.Errorf("unsupported public release")
	}
	raw, err := nativeSnapshots.ReadFile("snapshots/" + release + ".json")
	if err != nil {
		return nil, err
	}
	return loadCatalogSnapshot(bytes.NewReader(raw), release, fmt.Sprintf("%x", sha256.Sum256(raw)))
}

func checkPlanAsset(root *os.Root, asset planAsset) (string, error) {
	if !fs.ValidPath(asset.Path) || !strings.HasPrefix(asset.Path, "syntyr/") || asset.Bytes < 0 || asset.Bytes > 8<<20 {
		return "", fmt.Errorf("invalid embedded asset")
	}
	if root == nil {
		return "create", nil
	}
	parts := strings.Split(asset.Path, "/")
	for i := 1; i <= len(parts); i++ {
		name := strings.Join(parts[:i], "/")
		info, err := root.Lstat(name)
		if errors.Is(err, os.ErrNotExist) {
			return "create", nil
		}
		if err != nil {
			return "", err
		}
		if info.Mode()&os.ModeSymlink != 0 {
			return "", fmt.Errorf("symlinked installation path: %s", name)
		}
		if i < len(parts) {
			if !info.IsDir() {
				return "", fmt.Errorf("non-directory installation ancestor: %s", name)
			}
			continue
		}
		if !info.Mode().IsRegular() {
			return "", fmt.Errorf("non-file registry destination: %s", name)
		}
		if info.Size() != asset.Bytes {
			return "conflict", nil
		}
		f, err := root.Open(name)
		if err != nil {
			return "", err
		}
		opened, err := f.Stat()
		if err != nil || !opened.Mode().IsRegular() || !os.SameFile(info, opened) {
			f.Close()
			return "", fmt.Errorf("asset changed while opening: %s", name)
		}
		digest := sha256.New()
		n, err := io.Copy(digest, io.LimitReader(f, asset.Bytes+1))
		closeErr := f.Close()
		if err != nil {
			return "", err
		}
		if closeErr != nil {
			return "", closeErr
		}
		if n != asset.Bytes || fmt.Sprintf("%x", digest.Sum(nil)) != asset.SHA256 {
			return "conflict", nil
		}
		return "identical", nil
	}
	return "", fmt.Errorf("invalid path")
}

func embeddedPlan(name, host, project string) (map[string]any, error) {
	if len(name) > 128 || !publicRegistryID.MatchString(name) {
		return nil, fmt.Errorf("invalid item name")
	}
	raw, err := nativeSnapshots.ReadFile("snapshots/plans.json")
	if err != nil {
		return nil, err
	}
	var index planIndex
	if err = json.Unmarshal(raw, &index); err != nil {
		return nil, err
	}
	item, ok := index.Items[name]
	if !ok || index.Version != "0.3.0-alpha.5" {
		return nil, fmt.Errorf("unsupported local registry item")
	}
	allowed := []string{"html", "blade", "django", "go-html-template", "hotwire", "liveview", "livewire", "templ"}
	if !probeContains(allowed, host) || (item.Host != "html" && item.Host != host) {
		return nil, fmt.Errorf("registry host mismatch")
	}
	absolute, err := filepath.Abs(project)
	if err != nil {
		return nil, err
	}
	// Reject symlinked project itself and existing non-directory project roots.
	// Root confines file access to the supplied directory; this is only a read-only preview.
	var root *os.Root
	info, err := os.Lstat(absolute)
	if err == nil {
		if !info.IsDir() || info.Mode()&os.ModeSymlink != 0 {
			return nil, fmt.Errorf("unsafe project directory")
		}
		root, err = os.OpenRoot(absolute)
		if err != nil {
			return nil, err
		}
		defer root.Close()
	} else if !errors.Is(err, os.ErrNotExist) {
		return nil, err
	}
	files := make([]plannedAsset, 0, len(item.Files))
	for _, asset := range item.Files {
		if path.Clean(asset.Path) != asset.Path {
			return nil, fmt.Errorf("invalid embedded path")
		}
		status, err := checkPlanAsset(root, asset)
		if err != nil {
			return nil, err
		}
		files = append(files, plannedAsset{planAsset: asset, Status: status})
	}
	return map[string]any{"item": name, "version": index.Version, "project": absolute, "files": files, "applied": false}, nil
}

func runNativeCLI(args []string, output io.Writer) error {
	if len(args) == 1 && args[0] == "version" {
		return json.NewEncoder(output).Encode(map[string]string{"source_version": "0.3.0-alpha.5", "published_version": "0.3.0-alpha.4"})
	}
	var result map[string]any
	var err error
	switch {
	case len(args) == 3 && probeContains([]string{"search", "man", "show", "deps"}, args[0]):
		result, err = nativeDiscovery(args[0], args[1], args[2])
	case len(args) == 3 && args[0] == "lookup":
		var c *catalogSnapshot
		c, err = embeddedCatalog(args[1])
		if err == nil {
			result, err = c.lookup(args[2])
		}
	case len(args) == 4 && args[0] == "resolve":
		var c *catalogSnapshot
		c, err = embeddedCatalog(args[1])
		if err == nil {
			result, err = c.resolve(args[2], args[3])
		}
	case len(args) == 4 && args[0] == "plan":
		result, err = embeddedPlan(args[1], args[2], args[3])
	default:
		return fmt.Errorf("usage: --native-cli version | search/man/show/deps RELEASE NAME | lookup RELEASE NAME | resolve RELEASE ITEM HOST | plan ITEM HOST PROJECT (read-only)")
	}
	if err != nil {
		return err
	}
	return json.NewEncoder(output).Encode(result)
}
