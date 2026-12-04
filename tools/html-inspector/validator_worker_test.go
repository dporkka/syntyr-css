package main

import (
	"bytes"
	"encoding/json"
	"strings"
	"testing"
)

func TestWorkerPinsContractAndHandlesSequentialRequests(t *testing.T) {
	input := strings.Join([]string{
		`{"op":"init","contract":{"classes":[{"name":"syn-root","stylesheets":["syntyr.css"]}],"stylesheets":["syntyr.css"],"attributes":{},"attribute_order":[]}}`,
		`{"op":"validate","seq":1,"html":"<html><input></html>","semantic":true}`,
		`{"op":"validate","seq":2,"html":"<div class='syn-root'></div>"}`,
	}, "\n") + "\n"
	var out bytes.Buffer
	if err := runWithInput([]string{"--validate-worker"}, strings.NewReader(input), &out, &bytes.Buffer{}); err != nil {
		t.Fatal(err)
	}
	lines := strings.Split(strings.TrimSpace(out.String()), "\n")
	if len(lines) != 3 {
		t.Fatal(out.String())
	}
	var r map[string]any
	if err := json.Unmarshal([]byte(lines[0]), &r); err != nil || r["status"] != "ready" {
		t.Fatal(lines[0])
	}
	digest := r["contract_sha256"]
	if digest == nil {
		t.Fatal("missing contract binding")
	}
	for i := 1; i <= 2; i++ {
		r = nil
		if err := json.Unmarshal([]byte(lines[i]), &r); err != nil || r["status"] != "complete" || r["seq"] != float64(i) || r["contract_sha256"] != digest {
			t.Fatal(lines[i])
		}
		d := r["diagnostics"].([]any)
		if i == 1 && (len(d) != 1 || d[0].(map[string]any)["code"] != "missing-form-label") {
			t.Fatal(d)
		}
		if i == 2 && len(d) != 0 {
			t.Fatal(d)
		}
	}
}
func TestWorkerRejectsReinitializationAndSequenceReplay(t *testing.T) {
	init := `{"op":"init","contract":{"classes":[{"name":"syn-root","stylesheets":["syntyr.css"]}],"stylesheets":["syntyr.css"],"attributes":{},"attribute_order":[]}}`
	for _, rest := range []string{init, `{"op":"validate","seq":0,"html":"x"}`, `{"op":"validate","seq":1,"html":"x","contract":{}}`} {
		var out bytes.Buffer
		if err := runWithInput([]string{"--validate-worker"}, strings.NewReader(init+"\n"+rest+"\n"), &out, &bytes.Buffer{}); err == nil {
			t.Fatal("accepted", rest)
		}
	}
}
