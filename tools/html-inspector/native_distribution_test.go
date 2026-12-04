package main

import (
	"bytes"
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestEmbeddedReadOnlyDistribution(t *testing.T) {
	var out bytes.Buffer
	if err := runWithInput([]string{"--native-cli", "lookup", "0.3.0-alpha.4", "syn-root"}, strings.NewReader(""), &out, &bytes.Buffer{}); err != nil {
		t.Fatal(err)
	}
	var v map[string]any
	if err := json.Unmarshal(out.Bytes(), &v); err != nil || v["release"] != "0.3.0-alpha.4" {
		t.Fatal(out.String(), err)
	}
	out.Reset()
	if err := runWithInput([]string{"--native-cli", "resolve", "0.3.0-alpha.5", "livewire-form", "livewire"}, strings.NewReader(""), &out, &bytes.Buffer{}); err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(out.String(), "\"livewire-form\"") {
		t.Fatal(out.String())
	}
}
func TestEmbeddedReadOnlyPlanNoWritesAndRejectsSymlink(t *testing.T) {
	p := t.TempDir()
	var out bytes.Buffer
	args := []string{"--native-cli", "plan", "core", "html", p}
	if err := runWithInput(args, strings.NewReader(""), &out, &bytes.Buffer{}); err != nil {
		t.Fatal(err)
	}
	var plan struct {
		Files []struct {
			Path, Status, Sha256 string
			Bytes                int
		}
	}
	if err := json.Unmarshal(out.Bytes(), &plan); err != nil || len(plan.Files) != 2 || plan.Files[0].Status != "create" {
		t.Fatal(out.String(), err)
	}
	entries, _ := os.ReadDir(p)
	if len(entries) != 0 {
		t.Fatal("plan wrote files")
	}
	outside := t.TempDir()
	if err := os.Symlink(outside, filepath.Join(p, "syntyr")); err != nil {
		t.Skip("symlink unavailable")
	}
	out.Reset()
	if err := runWithInput(args, strings.NewReader(""), &out, &bytes.Buffer{}); err == nil || out.Len() != 0 {
		t.Fatal("accepted symlink", out.String())
	}
}
