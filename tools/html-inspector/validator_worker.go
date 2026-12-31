package main

import (
	"bufio"
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"unicode/utf8"
)

const maxWorkerDocuments = 256

func decodeWorkerFrame(data []byte, dst any) error {
	if !utf8.Valid(data) {
		return fmt.Errorf("invalid worker UTF-8")
	}
	d := json.NewDecoder(bytes.NewReader(data))
	d.DisallowUnknownFields()
	if err := d.Decode(dst); err != nil {
		return err
	}
	var extra any
	if d.Decode(&extra) != io.EOF {
		return fmt.Errorf("unexpected frame data")
	}
	return nil
}

// A private stdin/stdout protocol, not a network server. One immutable
// contract per child, strictly ordered requests and bounded frames/lifetime.
func runValidatorWorker(input io.Reader, output io.Writer) error {
	scanner := bufio.NewScanner(input)
	scanner.Buffer(make([]byte, 4096), maxShadowRequest+1)
	if !scanner.Scan() {
		return fmt.Errorf("worker initialization required")
	}
	var init struct {
		Op       string
		Contract json.RawMessage
	}
	if err := decodeWorkerFrame(scanner.Bytes(), &init); err != nil || init.Op != "init" {
		return fmt.Errorf("invalid worker initialization")
	}
	var c probeContract
	if err := json.Unmarshal(init.Contract, &c); err != nil || len(c.Classes) == 0 || len(c.Classes) > 10000 || len(c.Attributes) != len(c.AttributeOrder) {
		return fmt.Errorf("invalid worker contract")
	}
	seen := map[string]bool{}
	for _, k := range c.AttributeOrder {
		if _, ok := c.Attributes[k]; !ok || seen[k] {
			return fmt.Errorf("invalid attribute order")
		}
		seen[k] = true
	}
	p := newProbe(c)
	sum := sha256.Sum256(init.Contract)
	digest := hex.EncodeToString(sum[:])
	send := func(r map[string]any) error {
		r["schema_version"] = 1
		r["contract_sha256"] = digest
		b, err := json.Marshal(r)
		if err != nil {
			return err
		}
		if len(b) >= maxShadowRequest {
			return fmt.Errorf("worker reply exceeds limit")
		}
		_, err = output.Write(append(b, '\n'))
		return err
	}
	if err := send(map[string]any{"status": "ready"}); err != nil {
		return err
	}
	for seq := 1; scanner.Scan(); seq++ {
		if seq > maxWorkerDocuments {
			return fmt.Errorf("worker request limit")
		}
		var req struct {
			Op               string
			Seq              int
			HTML             string
			Design, Semantic bool
		}
		if err := decodeWorkerFrame(scanner.Bytes(), &req); err != nil || req.Op != "validate" || req.Seq != seq {
			return fmt.Errorf("invalid worker request")
		}
		got, err := p.validateOptions(req.HTML, req.Design, req.Semantic)
		reply := map[string]any{"seq": seq, "status": "deferred"}
		if err == nil {
			reply["status"] = "complete"
			reply["diagnostics"] = got
		}
		if err := send(reply); err != nil {
			return err
		}
	}
	return scanner.Err()
}
