package main

import (
	"encoding/json"
	"fmt"
	"io"
	"unicode/utf8"
)

const maxShadowRequest = 2 << 20

// A local developer-only JSON protocol. No path, network or remote authority.
func runValidatorShadow(input io.Reader, output io.Writer) error {
	data, err := io.ReadAll(io.LimitReader(input, maxShadowRequest+1))
	if err != nil {
		return err
	}
	if len(data) > maxShadowRequest || !utf8.Valid(data) {
		return fmt.Errorf("invalid shadow request size or UTF-8")
	}
	var req struct {
		Contract         probeContract
		HTML             string
		Design, Semantic bool
	}
	if err = json.Unmarshal(data, &req); err != nil {
		return fmt.Errorf("invalid shadow request")
	}
	if len(req.Contract.Classes) == 0 || len(req.Contract.Classes) > 10000 || len(req.Contract.Attributes) != len(req.Contract.AttributeOrder) {
		return fmt.Errorf("invalid shadow contract")
	}
	got, err := newProbe(req.Contract).validateOptions(req.HTML, req.Design, req.Semantic)
	if err != nil {
		return json.NewEncoder(output).Encode(map[string]any{"schema_version": 1, "status": "deferred"})
	}
	return json.NewEncoder(output).Encode(map[string]any{"schema_version": 1, "status": "complete", "diagnostics": got})
}
