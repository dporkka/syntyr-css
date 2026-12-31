package main

import (
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"net/http"
	"net/url"
	"strings"

	"github.com/a-h/templ"
)

const coreRuntimeSHA = "7380e0344b7f937d80ad70ededa1c28578173157ee4748be1850991491d911fd"

func datastarFieldAttrs(field FieldProps) templ.Attributes {
	if !field.Datastar {
		return nil
	}
	return templ.Attributes{"data-bind:q": ""}
}
func datastarFormAttrs() templ.Attributes {
	return templ.Attributes{
		"data-indicator:_fetching": "",
		"data-on:submit":           "!$_fetching && @get('/datastar')",
		"data-attr:aria-busy":      "String($_fetching)",
	}
}
func datastarLoadingAttrs() templ.Attributes {
	return templ.Attributes{"data-show": "$_fetching", "style": "display:none"}
}

// Strictly read one supported signal. Unknown keys, duplicates and non-strings fail closed.
func datastarQuery(raw string) (string, error) {
	if len(raw) == 0 || len(raw) > 4096 {
		return "", errors.New("invalid signals")
	}
	d := json.NewDecoder(strings.NewReader(raw))
	open, err := d.Token()
	if err != nil || open != json.Delim('{') {
		return "", errors.New("invalid signals")
	}
	if !d.More() {
		return "", errors.New("missing q")
	}
	key, err := d.Token()
	if err != nil || key != "q" {
		return "", errors.New("invalid signal key")
	}
	value, err := d.Token()
	q, ok := value.(string)
	if err != nil || !ok || d.More() {
		return "", errors.New("invalid signal value")
	}
	close, err := d.Token()
	if err != nil || close != json.Delim('}') {
		return "", errors.New("invalid signals")
	}
	if strings.TrimSpace(raw[d.InputOffset():]) != "" {
		return "", errors.New("trailing signal data")
	}
	return q, nil
}

func newDatastarHandler(distDir string, runtime []byte) (http.Handler, error) {
	var bundle []byte
	if runtime != nil {
		if len(runtime) > 65536 {
			return nil, errors.New("runtime too large")
		}
		bundle = bytes.Clone(runtime)
		digest := sha256.Sum256(bundle)
		if hex.EncodeToString(digest[:]) != coreRuntimeSHA {
			return nil, errors.New("unverified Datastar Core runtime")
		}
	}
	mux := http.NewServeMux()
	mux.Handle("/", newHandler(distDir))
	mux.HandleFunc("/assets/datastar-v1.0.5.js", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		if r.Method != "GET" && r.Method != "HEAD" {
			w.Header().Set("Allow", "GET, HEAD")
			http.Error(w, "Method not allowed", 405)
			return
		}
		if bundle == nil {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "text/javascript; charset=utf-8")
		w.WriteHeader(200)
		if r.Method != "HEAD" {
			_, _ = w.Write(bundle)
		}
	})
	mux.HandleFunc("/datastar", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Vary", "Accept")
		if r.Method != "GET" && r.Method != "HEAD" {
			w.Header().Set("Allow", "GET, HEAD")
			http.Error(w, "Method not allowed", 405)
			return
		}
		if len(r.RequestURI) > 16384 {
			http.Error(w, "Request URI too long", 414)
			return
		}
		params, err := url.ParseQuery(r.URL.RawQuery)
		if err != nil {
			http.Error(w, "Invalid query encoding", 400)
			return
		}
		stream := strings.Contains(strings.ToLower(r.Header.Get("Accept")), "text/event-stream")
		q, page := params.Get("q"), params.Get("page")
		if stream {
			if len(params["datastar"]) != 1 {
				http.Error(w, "Invalid Datastar signals", 400)
				return
			}
			q, err = datastarQuery(params.Get("datastar"))
			if err != nil {
				http.Error(w, "Invalid Datastar signals", 400)
				return
			}
			page = ""
		}
		result := buildPage(q, page)
		result.Data.Query.Datastar = true
		if result.Data.Pager.PrevURL != "" {
			result.Data.Pager.PrevURL = "/datastar" + strings.TrimPrefix(result.Data.Pager.PrevURL, "/")
		}
		if result.Data.Pager.NextURL != "" {
			result.Data.Pager.NextURL = "/datastar" + strings.TrimPrefix(result.Data.Pager.NextURL, "/")
		}
		var html bytes.Buffer
		var component templ.Component = DatastarPage(result.Data, bundle != nil)
		if stream {
			component = DatastarWorkspace(result.Data)
		}
		if err := component.Render(r.Context(), &html); err != nil {
			http.Error(w, "Rendering failed", 500)
			return
		}
		body := html.String()
		status := result.Status
		mime := "text/html; charset=utf-8"
		if stream {
			body = "event: datastar-patch-elements\ndata: elements " + strings.NewReplacer("\r", " ", "\n", " ").Replace(body) + "\n\n"
			status = 200
			mime = "text/event-stream; charset=utf-8"
		}
		if len(body) > 65536 {
			http.Error(w, "Response limit exceeded", 500)
			return
		}
		w.Header().Set("Content-Type", mime)
		w.WriteHeader(status)
		if r.Method != "HEAD" {
			_, _ = w.Write([]byte(body))
		}
	})
	return mux, nil
}
