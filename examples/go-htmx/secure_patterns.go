package main

// Optional host-owned pattern fixture. The existing public search server does
// not mount these routes. The caller owns authentication, session issuance,
// durable state, CSRF token generation, callback deadlines and HTTP admission.

import (
	"bytes"
	"crypto/subtle"
	"fmt"
	"html/template"
	"mime"
	"net/http"
	"net/url"
	"strings"
	"time"
	"unicode/utf8"
)

type exampleGrant struct{ Epoch, CSRF, Label string }

var secureViews = template.Must(template.New("views").Parse(`{{define "settings"}}<section id="settings" class="syn-panel"><h2>Display preferences</h2><form action="/secure/settings" method="post" hx-post="/secure/settings" hx-target="#settings" hx-select="#settings" hx-swap="outerHTML" hx-push-url="false"><input type="hidden" name="csrf" value="{{.CSRF}}"><label for="display-label">Display label</label><input id="display-label" class="syn-input" name="label" value="{{.Label}}" maxlength="80" required><button class="syn-button" type="submit">Save preferences</button></form></section>{{end}}{{define "events"}}<section id="event-panel" class="syn-panel"><div hx-ext="sse" sse-connect="/secure/stream" sse-swap="snapshot" sse-close="complete" hx-target="this" hx-swap="innerHTML" role="status"><p>{{.Label}}</p></div></section>{{end}}{{define "settings-page"}}<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Private settings</title><link rel="stylesheet" href="/assets/syntyr.core.css"></head><body><main class="syn-root" hx-history="false">{{template "settings" .}}</main></body></html>{{end}}{{define "events-page"}}<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Current status</title><link rel="stylesheet" href="/assets/syntyr.core.css"></head><body><main class="syn-root" hx-history="false"><a href="/secure/events">Refresh status</a>{{template "events" .}}</main></body></html>{{end}}{{define "snapshot"}}<p>{{.Label}}</p>{{end}}`))

func newSecurePatterns(origin string, current func(*http.Request) (exampleGrant, bool), save func(*http.Request, exampleGrant, string) bool, interval, lifetime time.Duration) http.Handler {
	u, e := url.Parse(origin)
	if e != nil || u.User != nil || u.Host == "" || origin != u.Scheme+"://"+u.Host || !(u.Scheme == "https" || (u.Scheme == "http" && u.Hostname() == "127.0.0.1")) || current == nil || save == nil || interval <= 0 || lifetime <= interval || lifetime > time.Minute {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { http.Error(w, "Unavailable", 503) })
	}
	slots := make(chan struct{}, 2)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("Vary", "HX-Request, HX-History-Restore-Request")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Referrer-Policy", "same-origin")
		w.Header().Set("Content-Security-Policy", "default-src 'none'; style-src 'self'; script-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'")
		if r.Host != u.Host || (u.Scheme == "https") != (r.TLS != nil) {
			http.Error(w, "Forbidden", 403)
			return
		}
		for _, key := range []string{"Origin", "Sec-Fetch-Site", "HX-Request", "HX-History-Restore-Request", "Last-Event-ID"} {
			if len(r.Header.Values(key)) > 1 {
				http.Error(w, "Forbidden", 403)
				return
			}
		}
		if v := r.Header.Values("Origin"); len(v) > 0 && v[0] != origin {
			http.Error(w, "Forbidden", 403)
			return
		}
		switch r.Header.Get("Sec-Fetch-Site") {
		case "", "none", "same-origin":
		default:
			http.Error(w, "Forbidden", 403)
			return
		}
		for _, key := range []string{"HX-Request", "HX-History-Restore-Request"} {
			if v := r.Header.Get(key); v != "" && v != "true" {
				http.Error(w, "Forbidden", 403)
				return
			}
		}
		if r.URL.RawQuery != "" || r.URL.ForceQuery || r.URL.RawPath != "" || len(r.Header.Get("Last-Event-ID")) > 128 {
			http.Error(w, "Invalid request", 400)
			return
		}
		partial := r.Header.Get("HX-Request") == "true" && r.Header.Get("HX-History-Restore-Request") != "true"
		grant, ok := current(r)
		if !ok || !exampleGrantValid(grant) {
			renderDeniedSecure(w, r, partial)
			return
		}
		switch r.URL.Path {
		case "/secure/settings":
			if r.Method == http.MethodPost {
				if r.Header.Get("Origin") != origin {
					http.Error(w, "Forbidden", 403)
					return
				}
				media, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
				if err != nil || media != "application/x-www-form-urlencoded" {
					http.Error(w, "Invalid form", 400)
					return
				}
				r.Body = http.MaxBytesReader(w, r.Body, 2048)
				if e := r.ParseForm(); e != nil || len(r.PostForm) != 2 || len(r.PostForm["csrf"]) != 1 || len(r.PostForm["label"]) != 1 {
					http.Error(w, "Invalid form", 400)
					return
				}
				label := strings.TrimSpace(r.PostForm.Get("label"))
				if !utf8.ValidString(label) || len(label) == 0 || len(label) > 320 || utf8.RuneCountInString(label) > 80 {
					http.Error(w, "Invalid label", 400)
					return
				}
				if subtle.ConstantTimeCompare([]byte(grant.CSRF), []byte(r.PostForm.Get("csrf"))) != 1 || !save(r, grant, label) {
					http.Error(w, "Forbidden", 403)
					return
				}
				http.Redirect(w, r, "/secure/settings", 303)
				return
			}
			if r.Method != http.MethodGet {
				http.Error(w, "Method not allowed", 405)
				return
			}
			name := "settings-page"
			if partial {
				name = "settings"
			}
			renderSecure(w, r, current, grant, name)
		case "/secure/events":
			if r.Method != http.MethodGet {
				http.Error(w, "Method not allowed", 405)
				return
			}
			name := "events-page"
			if partial {
				name = "events"
			}
			renderSecure(w, r, current, grant, name)
		case "/secure/stream":
			if r.Method != http.MethodGet {
				http.Error(w, "Method not allowed", 405)
				return
			}
			select {
			case slots <- struct{}{}:
				defer func() { <-slots }()
			default:
				w.Header().Set("Retry-After", "15")
				http.Error(w, "Stream unavailable", 429)
				return
			}
			streamSecure(w, r, current, grant, interval, lifetime)
		default:
			http.NotFound(w, r)
		}
	})
}

func exampleGrantValid(g exampleGrant) bool {
	return len(g.Epoch) > 0 && len(g.Epoch) <= 128 && len(g.CSRF) > 0 && len(g.CSRF) <= 256 && utf8.ValidString(g.Label) && len(g.Label) <= 320
}

func renderSecure(w http.ResponseWriter, r *http.Request, current func(*http.Request) (exampleGrant, bool), original exampleGrant, name string) {
	g, ok := current(r)
	if !ok || !exampleGrantValid(g) || g.Epoch != original.Epoch {
		renderDeniedSecure(w, r, name == "events" || name == "settings")
		return
	}
	var b bytes.Buffer
	if secureViews.ExecuteTemplate(&b, name, g) != nil {
		http.Error(w, "Unavailable", 503)
		return
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	_, _ = w.Write(b.Bytes())
}

// Only already origin-checked GETs may receive generic, non-sensitive
// redaction fragments. Native denied navigation and mutation remain 403.
func renderDeniedSecure(w http.ResponseWriter, r *http.Request, partial bool) {
	if r.Method == http.MethodGet {
		switch r.URL.Path {
		case "/secure/stream":
			w.Header().Set("Content-Type", "text/event-stream; charset=utf-8")
			w.Header().Set("X-Accel-Buffering", "no")
			ctl := http.NewResponseController(w)
			if ctl.SetWriteDeadline(time.Now().Add(2*time.Second)) != nil {
				http.Error(w, "Unavailable", 503)
				return
			}
			_, _ = fmt.Fprint(w, "id:\nevent: snapshot\ndata: <p>Unavailable. Refresh after checking your access.</p>\n\nevent: complete\ndata: done\n\n")
			return
		case "/secure/events":
			if partial {
				w.Header().Set("Content-Type", "text/html; charset=utf-8")
				_, _ = fmt.Fprint(w, `<section id="event-panel" class="syn-panel"><p role="status">Unavailable. Refresh after checking your access.</p><a href="/secure/events">Refresh status</a></section>`)
				return
			}
		}
	}
	http.Error(w, "Forbidden", 403)
}

func streamSecure(w http.ResponseWriter, r *http.Request, current func(*http.Request) (exampleGrant, bool), original exampleGrant, interval, lifetime time.Duration) {
	ctl := http.NewResponseController(w)
	if ctl.SetWriteDeadline(time.Now().Add(2*time.Second)) != nil {
		http.Error(w, "Unavailable", 503)
		return
	}
	w.Header().Set("Content-Type", "text/event-stream; charset=utf-8")
	w.Header().Set("X-Accel-Buffering", "no")
	timer := time.NewTimer(lifetime)
	defer timer.Stop()
	ticker := time.NewTicker(interval)
	defer ticker.Stop()
	write := func(data string) bool {
		if r.Context().Err() != nil || ctl.SetWriteDeadline(time.Now().Add(2*time.Second)) != nil {
			return false
		}
		if _, e := fmt.Fprint(w, data); e != nil {
			return false
		}
		return ctl.Flush() == nil
	}
	var prior string
	sent := false
	for {
		g, ok := current(r)
		if !ok || !exampleGrantValid(g) || g.Epoch != original.Epoch {
			write("id:\nevent: snapshot\ndata: <p>Unavailable. Refresh after checking your access.</p>\n\nevent: complete\ndata: done\n\n")
			return
		}
		if !sent || g.Label != prior {
			var b bytes.Buffer
			if secureViews.ExecuteTemplate(&b, "snapshot", g) != nil {
				return
			}
			text := strings.NewReplacer("\r", " ", "\n", " ").Replace(b.String())
			if !write("event: snapshot\ndata: " + text + "\n\n") {
				return
			}
			prior = g.Label
			sent = true
		} else if !write(": unchanged\n\n") {
			return
		}
		select {
		case <-r.Context().Done():
			return
		case <-timer.C:
			write("event: complete\ndata: done\n\n")
			return
		case <-ticker.C:
		}
	}
}
