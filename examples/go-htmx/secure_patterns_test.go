package main

import (
	"io"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"sync"
	"testing"
	"time"
)

func TestSecurePatternFixture(t *testing.T) {
	var mu sync.Mutex
	grant := exampleGrant{Epoch: "fixture-epoch", CSRF: "fixture-csrf", Label: "<img src=x>"}
	active := true
	current := func(r *http.Request) (exampleGrant, bool) {
		mu.Lock()
		defer mu.Unlock()
		return grant, active && r.Header.Get("X-Test-Session") == "fixture"
	}
	save := func(r *http.Request, expected exampleGrant, label string) bool {
		mu.Lock()
		defer mu.Unlock()
		if !active || expected != grant {
			return false
		}
		grant.Label = label
		return true
	}
	var handler http.Handler
	srv := httptest.NewUnstartedServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { handler.ServeHTTP(w, r) }))
	defer srv.Close()
	origin := "http://" + srv.Listener.Addr().String()
	handler = newSecurePatterns(origin, current, save, time.Millisecond*50, time.Second)
	srv.Start()
	client := srv.Client()
	client.CheckRedirect = func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }
	req := func(method, path, site string, hx, auth bool, form url.Values) *http.Response {
		t.Helper()
		r, e := http.NewRequest(method, origin+path, strings.NewReader(form.Encode()))
		if e != nil {
			t.Fatal(e)
		}
		if method == "POST" {
			r.Header.Set("Content-Type", "application/x-www-form-urlencoded")
		}
		if site != "" {
			r.Header.Set("Origin", site)
		}
		if hx {
			r.Header.Set("HX-Request", "true")
		}
		if auth {
			r.Header.Set("X-Test-Session", "fixture")
		}
		resp, e := client.Do(r)
		if e != nil {
			t.Fatal(e)
		}
		return resp
	}
	read := func(r *http.Response, status int) string {
		t.Helper()
		defer r.Body.Close()
		b, e := io.ReadAll(r.Body)
		if e != nil || r.StatusCode != status {
			t.Fatal(r.StatusCode, e, string(b))
		}
		return string(b)
	}
	read(req("GET", "/secure/settings", "", false, false, nil), 403)
	nativePage := req("GET", "/secure/settings", "", false, true, nil)
	if nativePage.Header.Get("Referrer-Policy") != "same-origin" {
		t.Fatal("native form origin preservation")
	}
	page := read(nativePage, 200)
	if !strings.Contains(page, "<!doctype html") || !strings.Contains(page, "&lt;img src=x&gt;") || strings.Contains(page, "<img src=x>") {
		t.Fatal(page)
	}
	form := url.Values{"csrf": {"fixture-csrf"}, "label": {"Updated"}}
	read(req("POST", "/secure/settings", "https://foreign.invalid", true, true, form), 403)
	read(req("POST", "/secure/settings", "null", false, true, form), 403)
	form.Set("csrf", "bad")
	read(req("POST", "/secure/settings", origin, true, true, form), 403)
	form.Set("csrf", "fixture-csrf")
	resp := req("POST", "/secure/settings", origin, true, true, form)
	if resp.Header.Get("Location") != "/secure/settings" {
		t.Fatal(resp.Header)
	}
	read(resp, 303)
	frag := read(req("GET", "/secure/settings", "", true, true, nil), 200)
	if strings.Contains(frag, "<!doctype") || !strings.Contains(frag, "Updated") {
		t.Fatal(frag)
	}
	events := read(req("GET", "/secure/events", "", false, true, nil), 200)
	if !strings.Contains(events, `sse-close="complete"`) || !strings.Contains(events, `hx-target="this" hx-swap="innerHTML"`) {
		t.Fatal("stream lifecycle markup", events)
	}
	a := req("GET", "/secure/stream", "", false, true, nil)
	defer a.Body.Close()
	b := req("GET", "/secure/stream", "", false, true, nil)
	defer b.Body.Close()
	read(req("GET", "/secure/stream", "", false, true, nil), 429)
	mu.Lock()
	active = false
	mu.Unlock()
	for _, r := range []*http.Response{a, b} {
		body := read(r, 200)
		if !strings.Contains(body, "event: snapshot") || !strings.Contains(body, "Unavailable") || !strings.Contains(body, "event: complete") {
			t.Fatal(body)
		}
	}
	late := read(req("GET", "/secure/stream", "", false, true, nil), 200)
	if !strings.Contains(late, "event: snapshot") || !strings.Contains(late, "Unavailable") || !strings.Contains(late, "event: complete") || strings.Contains(late, "Updated") {
		t.Fatal(late)
	}
	refresh := read(req("GET", "/secure/events", "", true, true, nil), 200)
	if !strings.Contains(refresh, `id="event-panel"`) || !strings.Contains(refresh, "Unavailable") || strings.Contains(refresh, "Updated") {
		t.Fatal(refresh)
	}
	read(req("GET", "/secure/events", "", false, true, nil), 403)
	read(req("GET", "/secure/stream", "https://foreign.invalid", false, true, nil), 403)

}
