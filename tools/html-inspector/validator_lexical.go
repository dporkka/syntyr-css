package main

import "strings"

// Verify the tokenizer did not discard any duplicate attributes. Accept only
// ordinary attribute syntax in this experimental path; other syntax defers.
func ordinaryAttributes(raw string, expected int) bool {
	if len(raw) < 3 || raw[0] != '<' {
		return false
	}
	space := func(b byte) bool { return htmlSpace(rune(b)) }
	delim := func(b byte) bool { return space(b) || strings.ContainsRune("/>=\"'<", rune(b)) }
	i := 1
	for i < len(raw) && !delim(raw[i]) {
		i++
	}
	count := 0
	for i < len(raw) {
		for i < len(raw) && space(raw[i]) {
			i++
		}
		if i >= len(raw) {
			return false
		}
		if raw[i] == '>' || (raw[i] == '/' && i+1 < len(raw) && raw[i+1] == '>') {
			return count == expected
		}
		start := i
		for i < len(raw) && !delim(raw[i]) {
			i++
		}
		if i == start {
			return false
		}
		count++
		for i < len(raw) && space(raw[i]) {
			i++
		}
		if i < len(raw) && raw[i] == '=' {
			i++
			for i < len(raw) && space(raw[i]) {
				i++
			}
			if i >= len(raw) {
				return false
			}
			if raw[i] == '"' || raw[i] == '\'' {
				q := raw[i]
				i++
				for i < len(raw) && raw[i] != q {
					i++
				}
				if i >= len(raw) {
					return false
				}
				i++
			} else {
				start = i
				for i < len(raw) && !space(raw[i]) && raw[i] != '>' {
					if strings.ContainsRune("\"'<=`", rune(raw[i])) {
						return false
					}
					i++
				}
				if i == start {
					return false
				}
			}
		}
	}
	return false
}
