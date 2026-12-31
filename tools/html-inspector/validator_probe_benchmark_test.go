package main

import (
	"encoding/json"
	"os"
	"runtime"
	"sync"
	"syscall"
	"testing"
	"time"
)

func TestProbeBenchmark(t *testing.T) {
	b, err := os.ReadFile(os.Getenv("SYNTYR_PROBE_CORPUS"))
	if err != nil {
		t.Skip("corpus not supplied")
	}
	var input struct {
		Contract probeContract
		Docs     []struct{ Name, HTML string }
	}
	if err = json.Unmarshal(b, &input); err != nil {
		t.Fatal(err)
	}
	p := newProbe(input.Contract)
	docs := []string{}
	names := []string{}
	for _, d := range input.Docs {
		if _, err := p.validate(d.HTML); err == nil {
			docs = append(docs, d.HTML)
			names = append(names, d.Name)
		}
	}
	path := os.Getenv("SYNTYR_PROBE_SUPPORTED")
	if path == "" {
		t.Skip("explicit benchmark output path not supplied")
	}
	data, _ := json.Marshal(names)
	if err = os.WriteFile(path, data, 0600); err != nil {
		t.Fatal(err)
	}
	const rounds = 30
	for _, workers := range []int{1, 2} {
		runtime.GOMAXPROCS(workers)
		runtime.GC()
		jobs := make(chan string, workers)
		var wg sync.WaitGroup
		var before, after syscall.Rusage
		syscall.Getrusage(syscall.RUSAGE_SELF, &before)
		start := time.Now()
		for i := 0; i < workers; i++ {
			wg.Add(1)
			go func() {
				defer wg.Done()
				for s := range jobs {
					if _, e := p.validate(s); e != nil {
						t.Error(e)
					}
				}
			}()
		}
		for r := 0; r < rounds; r++ {
			for _, doc := range docs {
				jobs <- doc
			}
		}
		close(jobs)
		wg.Wait()
		wall := time.Since(start).Seconds()
		syscall.Getrusage(syscall.RUSAGE_SELF, &after)
		cpu := float64(after.Utime.Nano()+after.Stime.Nano()-before.Utime.Nano()-before.Stime.Nano()) / 1e9
		t.Logf("workers=%d documents=%d wall_s=%.6f cpu_s=%.6f docs_s=%.1f process_peak_rss_kib=%d", workers, len(docs)*rounds, wall, cpu, float64(len(docs)*rounds)/wall, after.Maxrss)
	}
}
