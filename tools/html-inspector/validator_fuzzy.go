package main

import (
	"sort"
)

// Same matching-block recurrence and earliest-index tie preference as the
// standard Python SequenceMatcher, with no explicit junk. Inputs are bounded
// by the caller; popular characters in the second sequence are excluded from
// the initial match search but may extend a match.
func probeRatio(a, b []rune) float64 {
	if len(a)+len(b) == 0 {
		return 1
	}
	pos := map[rune][]int{}
	for j, r := range b {
		pos[r] = append(pos[r], j)
	}
	if len(b) >= 200 {
		for r, js := range pos {
			if len(js) > len(b)/100+1 {
				delete(pos, r)
			}
		}
	}
	type region struct{ al, ah, bl, bh int }
	queue := []region{{0, len(a), 0, len(b)}}
	total := 0
	for len(queue) > 0 {
		q := queue[len(queue)-1]
		queue = queue[:len(queue)-1]
		ai, bj, k := q.al, q.bl, 0
		prev := map[int]int{}
		for i := q.al; i < q.ah; i++ {
			curr := map[int]int{}
			for _, j := range pos[a[i]] {
				if j < q.bl {
					continue
				}
				if j >= q.bh {
					break
				}
				v := prev[j-1] + 1
				curr[j] = v
				if v > k {
					ai, bj, k = i-v+1, j-v+1, v
				}
			}
			prev = curr
		}
		for ai > q.al && bj > q.bl && a[ai-1] == b[bj-1] {
			ai--
			bj--
			k++
		}
		for ai+k < q.ah && bj+k < q.bh && a[ai+k] == b[bj+k] {
			k++
		}
		if k == 0 {
			continue
		}
		total += k
		if q.al < ai && q.bl < bj {
			queue = append(queue, region{q.al, ai, q.bl, bj})
		}
		if ai+k < q.ah && bj+k < q.bh {
			queue = append(queue, region{ai + k, q.ah, bj + k, q.bh})
		}
	}
	return 2 * float64(total) / float64(len(a)+len(b))
}
func (p *probe) suggestions(name string) []map[string]any {
	type scored struct {
		name  string
		ratio float64
	}
	scores := []scored{}
	b := []rune(name)
	for n := range p.classes {
		a := []rune(n)
		if 2*float64(min(len(a), len(b)))/float64(len(a)+len(b)) < 0.75 {
			continue
		}
		counts := map[rune]int{}
		for _, r := range b {
			counts[r]++
		}
		common := 0
		for _, r := range a {
			if counts[r] > 0 {
				common++
				counts[r]--
			}
		}
		if 2*float64(common)/float64(len(a)+len(b)) < 0.75 {
			continue
		}
		if r := probeRatio(a, b); r >= 0.75 {
			scores = append(scores, scored{n, r})
		}
	}
	sort.Slice(scores, func(i, j int) bool {
		if scores[i].ratio != scores[j].ratio {
			return scores[i].ratio > scores[j].ratio
		}
		return scores[i].name > scores[j].name
	})
	if len(scores) > 3 {
		scores = scores[:3]
	}
	out := []map[string]any{}
	for _, s := range scores {
		out = append(out, map[string]any{"name": s.name, "stylesheets": append([]string{}, p.classes[s.name]...)})
	}
	return out
}
