"""Fail closed on missing locale strings or stale English quickstart/search source."""
import hashlib
import json

def revision(text):
    return hashlib.sha256(json.dumps(text, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode()).hexdigest()

def validate(locales, landing, text, labels, revisions):
    codes = set(locales)
    if set(text) != codes or set(labels) != codes or set(landing) != codes - {"en"} or set(revisions) != codes - {"en"}:
        raise ValueError("Locale coverage mismatch")
    def check(group, reference):
        for code, copy in group.items():
            if set(copy) != set(reference):
                raise ValueError(f"Incomplete locale: {code}")
            for key, value in copy.items():
                expected = reference[key]
                if isinstance(expected, (tuple, list)):
                    if not isinstance(value, (tuple, list)) or len(value) != len(expected) or not all(isinstance(v, str) and v.strip() for v in value):
                        raise ValueError(f"Invalid locale list: {code}.{key}")
                elif not isinstance(value, str) or not value.strip():
                    raise ValueError(f"Empty locale text: {code}.{key}")
    check(text, text["en"])
    check(landing, landing["pt-BR"])
    for code, strings in labels.items():
        if len(strings) != len(labels["en"]) or not all(isinstance(v, str) and v.strip() for v in strings):
            raise ValueError(f"Incomplete discovery labels: {code}")
    for code, digest in revisions.items():
        if digest != revision(text["en"]):
            raise ValueError(f"Stale locale source: {code}; review and update locale-revisions.json")
