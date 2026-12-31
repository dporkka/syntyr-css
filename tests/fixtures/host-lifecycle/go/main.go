package main

import (
	"bytes"
	"fmt"
	"html/template"
	"log"
	"net"
	"net/http"
	"os"
	"strconv"
)

var fragment = template.Must(template.New("fragment").Parse(`<div id="region" data-version="{{.}}"><label for="remote">City {{.}}</label><select id="remote" name="city" required><option value="">Choose</option><option value="native">Native</option></select></div>`))

func main() {
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		log.Fatal(err)
	}
	mux := http.NewServeMux()
	mux.HandleFunc("/fragment", func(w http.ResponseWriter, r *http.Request) {
		v, err := strconv.Atoi(r.URL.Query().Get("version"))
		if r.Method != "GET" || err != nil || (v != 1 && v != 2) {
			http.Error(w, "invalid request", 400)
			return
		}
		var b bytes.Buffer
		switch r.URL.Query().Get("renderer") {
		case "gohtml":
			err = fragment.Execute(&b, v)
		case "templ":
			err = choice(v).Render(r.Context(), &b)
		default:
			http.Error(w, "unknown renderer", 400)
			return
		}
		if err != nil {
			http.Error(w, "render failed", 500)
			return
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Cache-Control", "no-store")
		_, _ = w.Write(b.Bytes())
	})
	fmt.Fprintln(os.Stdout, listener.Addr().String())
	log.Fatal(http.Serve(listener, mux))
}
