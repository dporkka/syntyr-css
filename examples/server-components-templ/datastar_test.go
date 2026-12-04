package main

import (
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"
)

func TestDatastarOptionalNativeAndPatch(t *testing.T) {
	h, err := newDatastarHandler(defaultDistDir(), nil)
	if err != nil {
		t.Fatal(err)
	}
	request := func(target, accept string) *httptest.ResponseRecorder {
		r := httptest.NewRequest("GET", target, nil)
		r.Header.Set("Accept", accept)
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		return w
	}
	native := request("/datastar?q=CRM", "text/html")
	if native.Code != 200 || !strings.Contains(native.Body.String(), "value=\"CRM\"") || strings.Contains(native.Body.String(), "<script") {
		t.Fatalf("native fallback: %d %s", native.Code, native.Body.String())
	}
	if !strings.Contains(native.Body.String(), "action=\"/datastar\"") {
		t.Fatal("wrong native action")
	}
	signal := url.QueryEscape("{\"q\":\"CRM\"}")
	patch := request("/datastar?datastar="+signal, "text/event-stream")
	if patch.Code != 200 || !strings.HasPrefix(patch.Header().Get("Content-Type"), "text/event-stream") || patch.Header().Get("Cache-Control") != "no-store" || patch.Header().Get("Vary") != "Accept" {
		t.Fatalf("patch headers: %d %v", patch.Code, patch.Header())
	}
	body := patch.Body.String()
	if !strings.HasPrefix(body, "event: datastar-patch-elements\ndata: elements <") || !strings.Contains(body, "id=\"resource-workspace\"") || !strings.Contains(body, "CRM") || strings.Contains(body, "<!DOCTYPE") || strings.Count(strings.TrimSuffix(body, "\n\n"), "\n") != 1 {
		t.Fatalf("bad patch: %s", body)
	}
	for _, q := range []string{"{", "[]", "{\"q\":1}", "{\"q\":\"CRM\",\"tenant\":\"other\"}"} {
		w := request("/datastar?datastar="+url.QueryEscape(q), "text/event-stream")
		if w.Code != 400 || strings.Contains(w.Body.String(), "data: elements") {
			t.Fatalf("accepted %q: %d", q, w.Code)
		}
	}
	tooBig := request("/datastar?datastar="+strings.Repeat("x", 17000), "text/event-stream")
	if tooBig.Code != http.StatusRequestURITooLong {
		t.Fatalf("oversized URI: %d", tooBig.Code)
	}
	injected := request("/datastar?datastar="+url.QueryEscape("{\"q\":\"<img>\\r\\nevent: injected\"}"), "text/event-stream")
	if injected.Code != 200 || strings.Contains(injected.Body.String(), "<img>") || strings.Count(strings.TrimSuffix(injected.Body.String(), "\n\n"), "\n") != 1 {
		t.Fatal("unsafe patch")
	}
	head := httptest.NewRecorder()
	h.ServeHTTP(head, httptest.NewRequest("HEAD", "/datastar", nil))
	if head.Code != 200 || head.Body.Len() != 0 {
		t.Fatal("HEAD response")
	}
	post := httptest.NewRecorder()
	h.ServeHTTP(post, httptest.NewRequest("POST", "/datastar", nil))
	if post.Code != 405 {
		t.Fatal("mutation allowed")
	}
	if _, err := newDatastarHandler(defaultDistDir(), []byte("not a verified runtime")); err == nil {
		t.Fatal("unverified runtime accepted")
	}
}
