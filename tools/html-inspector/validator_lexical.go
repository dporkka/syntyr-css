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

// Recover the last value of ordinary duplicate attributes, matching Python's
// dict(attrs). Refuse entity/newline normalization and template syntax here.
func duplicateLiteralAttributes(raw string, expected int) (map[string]string, bool) {
	if len(raw) < 3 || raw[0] != '<' || strings.ContainsAny(raw, "&\r\x00{}$") {
		return nil, false
	}
	space := func(b byte) bool { return htmlSpace(rune(b)) }
	namechar := func(b byte) bool {
		return b >= 'a' && b <= 'z' || b >= 'A' && b <= 'Z' || b >= '0' && b <= '9' || strings.ContainsRune("-_:.@", rune(b))
	}
	i := 1
	for i < len(raw) && namechar(raw[i]) {
		i++
	}
	if i == 1 {
		return nil, false
	}
	out := map[string]string{}
	count := 0
	for i < len(raw) {
		for i < len(raw) && space(raw[i]) {
			i++
		}
		if i >= len(raw) {
			return nil, false
		}
		if raw[i] == '>' || (raw[i] == '/' && i+1 < len(raw) && raw[i+1] == '>') {
			return out, count > expected && len(out) == expected
		}
		start := i
		for i < len(raw) && namechar(raw[i]) {
			i++
		}
		if i == start {
			return nil, false
		}
		key := strings.ToLower(raw[start:i])
		count++
		for i < len(raw) && space(raw[i]) {
			i++
		}
		value := ""
		if i < len(raw) && raw[i] == '=' {
			i++
			for i < len(raw) && space(raw[i]) {
				i++
			}
			if i >= len(raw) {
				return nil, false
			}
			if raw[i] == '"' || raw[i] == '\'' {
				q := raw[i]
				i++
				start = i
				for i < len(raw) && raw[i] != q {
					i++
				}
				if i >= len(raw) {
					return nil, false
				}
				value = raw[start:i]
				i++
			} else {
				start = i
				for i < len(raw) && !space(raw[i]) && raw[i] != '>' {
					if strings.ContainsRune("\"'<=`", rune(raw[i])) {
						return nil, false
					}
					i++
				}
				if i == start {
					return nil, false
				}
				value = raw[start:i]
			}
		}
		out[key] = value
	}
	return nil, false
}
