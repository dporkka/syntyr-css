"""Optional, dependency-free static HTML checks against the Syntyr CSS contract.

This is a development tool, not a CSS preprocessor or application dependency.
It validates only literal HTML attributes. Dynamic templates need their own
language-aware integration; false claims about rendered state are avoided.
"""
from __future__ import annotations

import argparse
from difflib import get_close_matches
from functools import lru_cache
from html.parser import HTMLParser
import json
import re
from pathlib import Path
import sys
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
CONTRACT = ROOT / "metadata" / "syntyr-contract.json"
# HTMLParser does not synthesize end tags for void elements.
_VOID_TAGS = frozenset({
    "area", "base", "br", "col", "embed", "hr", "img", "input", "link",
    "meta", "param", "source", "track", "wbr",
})


def _stylesheet_name(href: str, names: set[str]) -> str | None:
    """Match a published Syntyr entrypoint, not an unrelated stylesheet."""
    path = urlsplit(href).path.replace("\\", "/")
    for name in sorted(names, key=len, reverse=True):
        if path == name or path.endswith("/" + name):
            return name
    return None


def _is_dynamic(value: str) -> bool:
    return any(char in value for char in "{}$<>")  # conservative template escape


@lru_cache(maxsize=512)
def _cached_matches(name: str, classes: tuple[str, ...]) -> tuple[str, ...]:
    # Cache names only, not mutable diagnostics or stylesheet metadata.
    return tuple(get_close_matches(name, classes, n=3, cutoff=0.75))


# Restrict the opt-in lint to ordinary literal inline CSS. Escapes, URL
# functions and template expressions need a real CSS/template parser.
_CSS_NON_CODE = re.compile(r""" /\*.*?\*/ | "(?:[^"\\]|\\.)*" | '(?:[^'\\]|\\.)*' """, re.S | re.X)
_TOKEN_REFERENCE = re.compile(r"(?<![\w-])var\(\s*(--syn-[a-zA-Z0-9_-]+)\s*[,)]", re.I)
_TOKEN_DECLARATION = re.compile(r"(?:^|;)\s*(--syn-[a-zA-Z0-9_-]+)\s*:")


def _literal_token_references(style: str) -> set[str]:
    if not style or _is_dynamic(style) or "\\" in style or re.search(r"\burl\s*\(", style, re.I):
        return set()
    # Remove comments and quoted CSS strings, preserving token boundaries.
    code = _CSS_NON_CODE.sub(" ", style)
    if any(mark in code for mark in ("/*", "'", '"')):
        return set()  # incomplete string/comment; no reliable static inference
    declared = set(_TOKEN_DECLARATION.findall(code))
    return {name for name in _TOKEN_REFERENCE.findall(code)
            if name.startswith("--syn-") and name not in declared}


class _SyntyrParser(HTMLParser):
    def __init__(self, contract: dict, *, design: bool = False, doctor: bool = False, tokens: bool = False):
        super().__init__(convert_charrefs=True)
        self.classes = {c["name"]: c for c in contract["classes"]}
        self.class_names = tuple(self.classes)
        self.design = design
        self.doctor = doctor
        self.tokens = tokens
        self.variant_bases = {}
        if design:
            for component in contract.get("components", []):
                for base in component["classes"]:
                    for modifier in component["classes"]:
                        if modifier.startswith(base + "--"):
                            self.variant_bases[modifier] = base

        self.attribute_values = contract["attributes"]
        self.stylesheet_names = set(contract["stylesheets"])
        self.linked_stylesheets: set[str] = set()
        self.stylesheet_links: list[tuple[int, int, str, str | None]] = []
        self.used_classes: list[tuple[int, int, str]] = []
        self.token_references: list[tuple[int, int, str]] = []
        self.unscoped_classes: list[tuple[int, int, str]] = []
        self.complete_document = False
        # (tag, known-root-ancestor, possible-dynamic-root-ancestor)
        self.scope_stack: list[tuple[str, bool, bool]] = []
        self.diagnostics: list[dict] = []

    def _error(self, code: str, message: str, line: int, column: int, **details):
        self.diagnostics.append({
            "line": line, "column": column + 1,
            "severity": "error", "code": code, "message": message,
            **details,
        })

    def handle_starttag(self, tag, attrs):
        tag = tag.lower()
        data = dict(attrs)
        line, col = self.getpos()
        if tag == "html":
            self.complete_document = True
        class_values = [data.get(key) or "" for key in ("class", "classname")]
        if self.design and not any(_is_dynamic(value) for value in class_values):
            literal = set(" ".join(class_values).split())
            for modifier in sorted(literal & self.variant_bases.keys()):
                base = self.variant_bases[modifier]
                if base not in literal:
                    self._error("missing-variant-base",
                                f"'{modifier}' needs '{base}' on the same element.",
                                line, col, class_name=modifier, required_base=base)
            # Known mutually exclusive shapes; accent emphasis is additive.
            shapes = literal & {"syn-frame--" + name for name in
                                ("bevel", "notch", "bracket", "facet", "step")}
            if len(shapes) > 1 and shapes <= self.classes.keys():
                self._error("conflicting-frame-shapes",
                            "Choose one frame shape: " + ", ".join(sorted(shapes)) + ".",
                            line, col, conflicting_classes=sorted(shapes))
        local_root = any("syn-root" in value.split()
                         for value in class_values if not _is_dynamic(value))
        dynamic_scope = any(_is_dynamic(value) for value in class_values)
        parent_root = self.scope_stack[-1][1] if self.scope_stack else False
        parent_possible = self.scope_stack[-1][2] if self.scope_stack else False
        has_root = parent_root or local_root
        possibly_scoped = has_root or parent_possible or dynamic_scope
        if tag not in _VOID_TAGS:
            self.scope_stack.append((tag, has_root, possibly_scoped))
        # Inert <template> content may be cloned into an existing Syntyr root.
        within_template = any(frame[0] == "template" for frame in self.scope_stack)
        if tag == "link" and "stylesheet" in (data.get("rel") or "").split():
            name = _stylesheet_name(data.get("href") or "", self.stylesheet_names)
            if name:
                self.linked_stylesheets.add(name)
                href = data.get("href") or ""
                if (self.doctor or self.tokens) and not _is_dynamic(href) and not within_template:
                    pinned = re.search(r"/v/(\d+\.\d+\.\d+(?:-[A-Za-z0-9.-]+)?)/", urlsplit(href).path)
                    self.stylesheet_links.append((line, col, name, pinned.group(1) if pinned else None))
        if self.tokens and not within_template:
            self.token_references.extend((line, col, name) for name in
                                         sorted(_literal_token_references(data.get("style") or "")))
        for class_attr in ("class", "classname"):
            class_value = data.get(class_attr) or ""
            if _is_dynamic(class_value):
                continue  # template output cannot be resolved safely without its renderer
            for name in class_value.split():
                if not name.startswith("syn-"):
                    continue
                if name not in self.classes:
                    # Do not retain oversized user-controlled strings in the cache.
                    matches = (_cached_matches(name, self.class_names) if len(name) <= 256
                               else get_close_matches(name, self.classes, n=3, cutoff=0.75))
                    suggestions = [
                        {"name": match, "stylesheets": sorted(self.classes[match]["stylesheets"])}
                        for match in matches
                    ]
                    self._error("unknown-class", f"Unknown Syntyr class '{name}'.",
                                line, col, suggestions=suggestions)
                else:
                    self.used_classes.append((line, col, name))
                    if name != "syn-root" and not possibly_scoped and not within_template:
                        self.unscoped_classes.append((line, col, name))
        for name, allowed in self.attribute_values.items():
            value = data.get(name)
            if value is not None and not _is_dynamic(value) and allowed and value not in allowed:
                self._error("invalid-attribute-value",
                            f"Invalid {name}='{value}'; expected one of: {', '.join(allowed)}.",
                            line, col, attribute=name, allowed_values=list(allowed))

    def handle_endtag(self, tag):
        # Drop any inner implicitly-unclosed tags alongside the closing tag.
        # Unmatched closing tags must not disturb the known scope.
        for index in range(len(self.scope_stack) - 1, -1, -1):
            if self.scope_stack[index][0] == tag.lower():
                del self.scope_stack[index:]
                break

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        self.handle_endtag(tag)


class _SemanticParser(HTMLParser):
    """Opt-in, conservative checks for literal native HTML, not a DOM/ARIA engine."""

    # Image submits need alt text; type=button needs a value or another name.
    _UNLABELED_INPUT_TYPES = frozenset(("hidden", "submit", "reset"))
    _LABELABLE_TAGS = frozenset(("button", "input", "meter", "output",
                                 "progress", "select", "textarea"))
    _DIALOG_COMMANDS = frozenset(("show-modal", "close", "request-close"))

    @classmethod
    def _is_labelable(cls, node):
        tag, attrs = node["tag"], node["attrs"]
        # Static HTML cannot tell whether a custom element is form-associated.
        if "-" in tag or "is" in attrs:
            return True
        return tag in cls._LABELABLE_TAGS and not (
            tag == "input" and (attrs.get("type") or "").lower() == "hidden")

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.nodes = []
        self.stack = []

    def handle_starttag(self, tag, attrs):
        tag = tag.lower()
        node = {"tag": tag, "attrs": dict(attrs), "parents": tuple(self.stack),
                "line": self.getpos()[0], "column": self.getpos()[1] + 1}
        if tag != "template" and not any(p["tag"] == "template" for p in self.stack):
            self.nodes.append(node)
        if tag not in _VOID_TAGS:
            self.stack.append(node)

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i]["tag"] == tag.lower():
                del self.stack[i:]
                break

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        self.handle_endtag(tag)

    @staticmethod
    def _finding(node, code, message, severity="error"):
        return {"line": node["line"], "column": node["column"],
                "severity": severity, "code": code, "message": message}

    def findings(self, *, complete_document):
        result = []
        ids = {}
        labels = set()
        for node in self.nodes:
            attrs = node["attrs"]
            identifier = attrs.get("id") or ""
            if identifier and not _is_dynamic(identifier):
                if identifier in ids:
                    result.append(self._finding(node, "duplicate-id",
                                                f"Duplicate id='{identifier}'."))
                else:
                    ids[identifier] = node
            if node["tag"] == "label":
                target = attrs.get("for") or ""
                if target and not _is_dynamic(target):
                    labels.add(target)
        for node in self.nodes:
            tag, attrs = node["tag"], node["attrs"]
            identifier = attrs.get("id") or ""
            if tag == "summary" and (not node["parents"] or
                                     node["parents"][-1]["tag"] != "details"):
                result.append(self._finding(node, "summary-outside-details",
                    "summary must be a direct child of details to be an interactive disclosure."))
            if complete_document and tag == "input":
                target = attrs.get("list")
                if target is not None and not _is_dynamic(target):
                    destination = ids.get(target)
                    if destination is None:
                        result.append(self._finding(node, "missing-native-target",
                            f"input list='{target}' does not reference an element."))
                    elif destination["tag"] != "datalist":
                        result.append(self._finding(node, "invalid-datalist-target",
                            f"input list='{target}' must reference a datalist element."))
            if complete_document:
                # Target integrity is independent of the input's accessible name.
                # Exempt controls still need valid literal native invoker targets.
                for attr in ("popovertarget", "commandfor"):
                    target = attrs.get(attr)
                    if target is None or _is_dynamic(target):
                        continue
                    destination = ids.get(target)
                    if destination is None:
                        result.append(self._finding(node, "missing-native-target",
                            f"{attr} references missing id='{target}'."))
                    elif attr == "popovertarget" and "popover" not in destination["attrs"]:
                        result.append(self._finding(node, "invalid-popover-target",
                            f"popovertarget='{target}' must point to an element with a popover attribute."))
                    elif attr == "commandfor" and tag == "button":
                        # The HTML command keyword is ASCII case-insensitive.
                        command = (attrs.get("command") or "").lower()
                        if command in self._DIALOG_COMMANDS and destination["tag"] != "dialog":
                            result.append(self._finding(node, "invalid-dialog-target",
                                f"command='{command}' requires a dialog target."))
                        # Popover commands dispatch command events on any HTML
                        # target, even without a popover attribute. Do not flag.
            if tag in ("input", "textarea", "select"):
                input_type = (attrs.get("type") or "text").lower() if tag == "input" else ""
                # Hidden controls are absent from the accessibility tree; their
                # native ID references are still validated above.
                hidden = "hidden" in attrs or any(
                    "hidden" in parent["attrs"] for parent in node["parents"])
                dynamic_name = any(_is_dynamic(value) for value in (
                    identifier, attrs.get("aria-label") or "",
                    attrs.get("aria-labelledby") or ""))
                if not hidden and not dynamic_name and input_type not in self._UNLABELED_INPUT_TYPES:
                    wrapped = any(
                        parent["tag"] == "label" and (
                            not parent["attrs"].get("for") or
                            parent["attrs"].get("for") == identifier
                        ) for parent in node["parents"])
                    native_name = (
                        (attrs.get("alt") or "").strip() if input_type == "image" else
                        (attrs.get("value") or "").strip() if input_type == "button" else ""
                    )
                    named = wrapped or (identifier and identifier in labels) or native_name or (
                        attrs.get("aria-label") or "").strip() or (
                        attrs.get("aria-labelledby") or "").strip() or (
                        attrs.get("title") or "").strip()
                    if not named:
                        result.append(self._finding(node, "missing-form-label",
                                                    f"{tag} needs a visible label or accessible name."))
            if complete_document and tag == "label":
                target = attrs.get("for") or ""
                if target and not _is_dynamic(target):
                    destination = ids.get(target)
                    if destination is None:
                        result.append(self._finding(node, "missing-label-target",
                                                    f"label for='{target}' has no matching id."))
                    elif not self._is_labelable(destination):
                        result.append(self._finding(node, "invalid-label-target",
                            f"label for='{target}' does not reference a labelable element."))
            if complete_document:
                for attr in ("aria-labelledby", "aria-describedby"):
                    references = attrs.get(attr) or ""
                    if references and not _is_dynamic(references):
                        for target in references.split():
                            if target not in ids:
                                result.append(self._finding(node, "missing-aria-reference",
                                    f"{attr} references missing id='{target}'."))
            if tag == "tr" and attrs.get("aria-selected") is not None:
                table = next((p for p in reversed(node["parents"]) if p["tag"] == "table"), None)
                if table and table["attrs"].get("role") not in ("grid", "treegrid"):
                    result.append(self._finding(node, "aria-selected-static-table",
                        "Ordinary table rows cannot model interactive selection; use "
                        "data-syn-state for visual highlighting or implement a real grid.", "warning"))
            if tag == "table" and not attrs.get("aria-label") and not attrs.get("aria-labelledby"):
                descendants = [n for n in self.nodes if node in n["parents"]]
                if any(n["tag"] == "th" for n in descendants) and not any(
                        n["tag"] == "caption" for n in descendants):
                    result.append(self._finding(node, "table-missing-name",
                        "Data table has no caption or accessible name; consider a caption.", "warning"))
        return result


_HTML_TAGS = _VOID_TAGS | frozenset("""
    a abbr address article aside audio b bdi bdo blockquote body button canvas
    caption cite code colgroup data datalist dd del details dfn dialog div dl dt
    em fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 head header
    hgroup html i iframe ins kbd label legend li main map mark math menu meter
    nav noscript object ol optgroup option output p picture pre progress q rp rt
    ruby s samp script search section select slot small span strong style sub
    summary sup svg table tbody td template textarea tfoot th thead time title
    tr u ul var video""".split())


def _implied_end_tags():
    """Map a start tag to (tags it closes, tags that stop the search) pairs."""
    # HTML "special" elements; address, div and p do not protect an open item.
    special = frozenset("""
        article aside blockquote body button caption center dd details dir dl dt
        fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 head header
        hgroup html iframe li main menu nav noscript object ol pre script search
        section select style summary table tbody td template textarea tfoot th
        thead title tr ul""".split())
    button_scope = frozenset(
        "html table caption td th button object template select svg math".split())
    table = frozenset(("html", "table", "template"))
    choices = frozenset(("html", "select", "datalist", "template"))
    cells = ("td", "th")
    rows = ("caption", "colgroup", "tr", *cells)
    items = {"li": ("li",), "dt": ("dt", "dd"), "dd": ("dt", "dd")}
    rules = {tag: [(frozenset(closes), special - set(closes))] for tag, closes in items.items()}
    for tag in """address article aside blockquote center details dialog dir div dl dd dt
            fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hgroup
            hr li main menu nav ol p pre search section summary table ul""".split():
        rules.setdefault(tag, []).append((frozenset(("p",)), button_scope))
    for tag, closes in {
        "td": cells, "th": cells, "tr": rows,
        **dict.fromkeys(("tbody", "thead", "tfoot"), (*rows, "tbody", "thead", "tfoot")),
    }.items():
        rules[tag] = [(frozenset(closes), table)]
    rules["option"] = [(frozenset(("option",)), choices | {"optgroup"})]
    rules["optgroup"] = [(frozenset(("option", "optgroup")), choices)]
    return rules


_IMPLIED_END_TAGS = _implied_end_tags()


class _ContractParser(HTMLParser):
    """Opt-in checks of curated per-class contracts against literal HTML.

    Only facts visible in the source are reported. Elements with a dynamic
    class are skipped, and a part's required ancestor is checked only in a
    complete document whose ancestors are all literal.
    """

    _SELF_NAMED_INPUTS = frozenset(("submit", "reset"))
    _NAME_ATTRIBUTES = ("aria-label", "aria-labelledby", "title")
    _LABELABLE = frozenset(("button", "input", "meter", "output", "progress", "select", "textarea"))

    def __init__(self, rules: dict[str, dict], *, design_bases=()):
        super().__init__(convert_charrefs=True)
        self.rules = rules
        self.design_bases = design_bases  # already reported by --design
        self.complete_document = False
        self.stack = []
        self.misplaced = []
        self.labels = []
        self.unnamed = []
        self.diagnostics = []

    def _is_component_tag(self, tag):
        """Custom elements and JSX components render an unknown element."""
        written = (self.get_starttag_text() or "")[1:len(tag) + 1]
        return "-" in tag or "." in tag or (
            written[:1].isupper() and not (written.isupper() and tag in _HTML_TAGS))

    def _close_implied(self, tag):
        """Close elements whose optional end tag this start tag implies."""
        for closes, barriers in _IMPLIED_END_TAGS.get(tag, ()):
            first = None
            for index in range(len(self.stack) - 1, -1, -1):
                open_node = self.stack[index]
                if open_node["component"] or open_node["tag"] in barriers:
                    break
                if open_node["tag"] in closes:
                    first = index
            if first is not None:
                for node in self.stack[first:]:
                    self._finish(node)
                del self.stack[first:]

    def _report(self, node, code, message, severity="error", **details):
        self.diagnostics.append({"line": node["line"], "column": node["column"],
                                 "severity": severity, "code": code,
                                 "message": message, **details})

    def handle_starttag(self, tag, attrs):
        tag = tag.lower()
        data = dict(attrs)
        self.complete_document |= tag == "html"
        value = " ".join(data.get(key) or "" for key in ("class", "classname"))
        dynamic = _is_dynamic(value)
        component = self._is_component_tag(tag)
        if not component:
            self._close_implied(tag)
        parent = self.stack[-1] if self.stack else None
        node = {
            "tag": tag, "attrs": data, "dynamic": dynamic or component,
            "classes": frozenset() if dynamic else frozenset(value.split()),
            "line": self.getpos()[0], "column": self.getpos()[1] + 1,
            "inert": tag == "template" or bool(parent and parent["inert"]),
            # Content that cannot contribute to an ancestor's accessible name.
            "silent": tag in ("script", "style", "template") or "hidden" in data
                      or (data.get("aria-hidden") or "").lower() == "true"
                      or bool(parent and parent["silent"]),
            "named": False, "component": component, "label": None,
        }
        if not node["inert"]:
            if tag == "label":
                node["for"] = data.get("for", data.get("htmlfor"))
                self.labels.append(node)
            elif tag in self._LABELABLE and (data.get("type") or "").lower() != "hidden":
                # A label without "for" names only its first control.
                label = next((n for n in reversed(self.stack) if n["tag"] == "label"), None)
                if label and label["for"] is None and not label.get("used"):
                    label["used"] = True
                    node["label"] = label
        if not node["silent"] and (
                any((data.get(key) or "").strip() for key in self._NAME_ATTRIBUTES)
                or ((tag == "img" or (tag == "input" and self._input_type(data) == "image"))
                    and (data.get("alt") or "").strip())
                or tag == "slot" or component):  # projected content is unknowable
            self._mark_named(node)
            self._mark_named(*self.stack)
        if not node["inert"] and not component:
            self._check(node)
        if tag in _VOID_TAGS:
            self._finish(node)
        else:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        self.handle_endtag(tag)

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, -1, -1):
            if self.stack[index]["tag"] == tag.lower():
                for node in self.stack[index:]:
                    self._finish(node)
                del self.stack[index:]
                break

    def handle_data(self, data):
        if data.strip() and self.stack and not self.stack[-1]["silent"]:
            self._mark_named(*self.stack)

    def close(self):
        super().close()
        for node in self.stack:
            self._finish(node)
        self.stack = []
        targets = {label["for"] for label in self.labels if label["for"] and label["named"]}
        for node, name in self.unnamed:
            labelled = node["tag"] in self._LABELABLE and (
                node["attrs"].get("id") in targets or (node["label"] and node["label"]["named"]))
            if not labelled:
                self._report(node, "missing-accessible-name",
                             f"'{name}' has no accessible name; add visible text or aria-label.",
                             class_name=name)
        if self.complete_document:
            self.diagnostics.extend(self.misplaced)

    @staticmethod
    def _input_type(attrs):
        return (attrs.get("type") or "text").strip().lower()

    @staticmethod
    def _mark_named(*nodes):
        for node in nodes:
            node["named"] = True

    def _check(self, node):
        groups = {}
        for name in sorted(node["classes"] & self.rules.keys()):
            rule = self.rules[name]
            elements = rule.get("elements")
            if elements and node["tag"] not in elements:
                self._report(node, "contract-element",
                             f"'{name}' belongs on {_alternatives(elements)}, not <{node['tag']}>.",
                             class_name=name, allowed_elements=list(elements))
            base = rule.get("base")
            if base and base not in node["classes"] and name not in self.design_bases:
                self._report(node, "missing-variant-base",
                             f"'{name}' needs '{base}' on the same element.",
                             class_name=name, required_base=base)
            if "group" in rule:
                groups.setdefault((base, rule["group"]), []).append(name)
            for attribute in rule.get("attributes", ()):
                if attribute not in node["attrs"]:
                    self._report(node, "contract-attribute",
                                 f"'{name}' should set {attribute}.", "warning",
                                 class_name=name, required_attribute=attribute)
            within = rule.get("within")
            if within and not any(frame["dynamic"] or frame["classes"].intersection(within)
                                  for frame in self.stack):
                self.misplaced.append({
                    "line": node["line"], "column": node["column"], "severity": "error",
                    "code": "misplaced-part", "class_name": name, "required_ancestors": list(within),
                    "message": f"'{name}' must be inside {' or '.join(within)}."})
        for (_, group), names in groups.items():
            # --design already reports the frame-shape group.
            if len(names) > 1 and not (self.design_bases and group == "shape"):
                self._report(node, "conflicting-variants",
                             f"Choose one {group}: {', '.join(names)}.",
                             conflicting_classes=names)

    def _finish(self, node):
        if node["component"] or node["inert"] or node["silent"] or node["named"]:
            return
        required = sorted(name for name in node["classes"] & self.rules.keys()
                          if self.rules[name].get("named"))
        if not required:
            return
        if node["tag"] == "input":
            input_type = self._input_type(node["attrs"])
            # A value is visible text only on a push button.
            if (input_type in self._SELF_NAMED_INPUTS or input_type == "hidden"
                    or _is_dynamic(input_type)
                    or (input_type == "button" and (node["attrs"].get("value") or "").strip())):
                return
        # A label may follow its control, so decide once everything is parsed.
        self.unnamed.append((node, required[0]))


def _alternatives(elements) -> str:
    return " or ".join(f"<{element}>" for element in elements)


def _contract_rules(contract: dict) -> dict[str, dict]:
    components = contract.get("components") or []
    if not components or any("contract" not in component for component in components):
        raise ValueError("Contracts mode requires component contracts from a matching current Syntyr contract.")
    return {name: rule for component in components
            for name, rule in component["contract"].items()}


def _doctor_findings(parser: _SyntyrParser, contract: dict) -> list[dict]:
    """Detect duplicate CSS sources and explicit mixed release pins in linked HTML.

    The contract's source ownership is generated from the canonical build
    manifest, not maintained as a second module list. Unpinned local files
    and CSS loaded via bundlers cannot be version-verified by static HTML.
    """
    sources = contract.get("distribution_sources", {})
    found = []
    earlier = []
    pinned_version = None
    for line, column, name, version in parser.stylesheet_links:
        for prev in earlier:
            previous_name = prev[2]
            if name == previous_name:
                code = "duplicate-stylesheet"
                message = f"'{name}' is linked more than once; load it only once."
            else:
                repeated = set(sources.get(name, ())) & set(sources.get(previous_name, ()))
                if not repeated:
                    continue
                code = "overlapping-stylesheets"
                sample = ", ".join(sorted(repeated)[:3])
                message = (f"'{name}' overlaps '{previous_name}' (shared CSS sources: {sample}); "
                           "prefer one complete preset or non-overlapping modules.")
            found.append({
                "line": line, "column": column + 1, "severity": "warning",
                "code": code, "message": message,
                "stylesheets": [previous_name, name],
            })
        if version:
            if pinned_version and version != pinned_version:
                found.append({
                    "line": line, "column": column + 1, "severity": "error",
                    "code": "mixed-stylesheet-versions",
                    "message": (f"'{name}' is pinned to {version}, but another Syntyr "
                                f"stylesheet is pinned to {pinned_version}; use one release."),
                    "detected_versions": sorted({pinned_version, version}),
                })
            elif not pinned_version:
                pinned_version = version
        earlier.append((line, column, name, version))
    return found

def _token_findings(parser, contract, loaded, explicit_stylesheets):
    inventory = contract.get("tokens")
    if not isinstance(inventory, list):
        raise ValueError("Token mode requires a matching Syntyr token inventory.")
    known = {entry["name"]: entry for entry in inventory}
    findings = []
    for line, column, name in parser.token_references:
        base = {"line": line, "column": column + 1, "severity": "warning", "token": name}
        if name not in known:
            suggestions = get_close_matches(name, sorted(known), n=3, cutoff=0.75)
            findings.append({**base, "code": "unknown-token-reference",
                "message": f"'{name}' is not in this Syntyr token inventory; check spelling or host definitions.",
                "suggestions": [{"name": item, "stylesheets": known[item]["stylesheets"]} for item in suggestions]})
        elif (loaded or explicit_stylesheets) and not set(known[name]["stylesheets"]).intersection(loaded):
            findings.append({**base, "code": "missing-token-stylesheet",
                "message": f"No known provider of '{name}' is declared loaded; check host overrides and imports.",
                "required_stylesheets": known[name]["stylesheets"],
                "loaded_stylesheets": sorted(loaded)})
    return findings


def validate_html(html: str, contract: dict, *, stylesheets: set[str] | None = None,
                  semantic: bool = False, design: bool = False, doctor: bool = False, tokens: bool = False,
                  contracts: bool = False) -> list[dict]:
    """Return deterministic diagnostics for literal HTML.

    When no Syntyr stylesheet is linked and none is explicitly provided,
    treat input as a partial HTML fragment and skip module presence checks.
    """
    parser = _SyntyrParser(contract, design=design, doctor=doctor, tokens=tokens)
    parser.feed(html)
    parser.close()
    # A fragment may inherit .syn-root from its host, so only diagnose root
    # scope when the input explicitly contains a full HTML document.
    if parser.complete_document:
        for line, col, name in parser.unscoped_classes:
            parser._error("unscoped-class",
                          f"'{name}' is outside .syn-root; wrap it in a Syntyr root.",
                          line, col, class_name=name, required_root="syn-root")
    loaded = parser.linked_stylesheets if stylesheets is None else stylesheets
    # An explicit empty set means the caller knows no Syntyr CSS is loaded;
    # None with no recognized <link> means an unverifiable HTML fragment.
    if loaded or stylesheets is not None:
        for line, col, name in parser.used_classes:
            expected = set(parser.classes[name]["stylesheets"])
            if not expected.intersection(loaded):
                hint = ", ".join(sorted(expected, key=lambda n: (n.count("/"), len(n), n))[:3])
                parser._error("missing-stylesheet",
                              f"'{name}' is not in the loaded Syntyr CSS; add {hint}.",
                              line, col, required_stylesheets=sorted(expected),
                              loaded_stylesheets=sorted(loaded))
    if tokens:
        # Token-provider checks only trust active literal links, as doctor does.
        # Preserve the existing default class-validation contract.
        token_loaded = ({name for _, _, name, _ in parser.stylesheet_links}
                        if stylesheets is None else stylesheets)
        parser.diagnostics.extend(_token_findings(parser, contract, token_loaded, stylesheets is not None))
    if doctor:
        sources = contract.get("distribution_sources")
        if not isinstance(sources, dict) or set(sources) != set(contract["stylesheets"]):
            raise ValueError("Doctor mode requires distribution_sources from a matching current Syntyr contract.")
        parser.diagnostics.extend(_doctor_findings(parser, contract))
    if contracts:
        checker = _ContractParser(_contract_rules(contract), design_bases=parser.variant_bases)
        checker.feed(html)
        checker.close()
        parser.diagnostics.extend(checker.diagnostics)
    if semantic:
        inspector = _SemanticParser()
        inspector.feed(html)
        inspector.close()
        parser.diagnostics.extend(inspector.findings(complete_document=parser.complete_document))
    return sorted(parser.diagnostics, key=lambda d: (d["line"], d["column"],
                                                    d["code"] == "missing-stylesheet"))


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description="Validate literal Syntyr classes and states in HTML.")
    p.add_argument("files", nargs="+", type=Path,
                   help="Static HTML files to check; use - to read HTML from stdin.")
    p.add_argument("--format", choices=("text", "json"), default="text")
    p.add_argument("--semantic", action="store_true",
                   help="Additionally lint literal native HTML semantics (conservative; templates need rendered checks).")
    p.add_argument("--design", action="store_true",
                   help="Additionally check curated modifier base classes and known conflicting frame shapes.")
    p.add_argument("--contracts", action="store_true",
                   help="Additionally check curated component contracts: elements, names, bases, exclusive variants and part placement.")
    p.add_argument("--tokens", action="store_true", help="Lint literal inline Syntyr token references.")
    p.add_argument("--doctor", action="store_true",
                   help="Report overlapping CSS bundles, repeated links and explicit mixed release pins.")
    p.add_argument("--stylesheets", action="append", default=None,
                   help="Known loaded Syntyr stylesheets, comma-separated; overrides HTML links.")
    native = p.add_mutually_exclusive_group()
    native.add_argument("--native-shadow", action="store_true", help="Compare with explicitly configured local native inspector; retain Python diagnostics.")
    native.add_argument("--native-worker", action="store_true", help="Compare using a persistent local native worker; retain Python diagnostics.")
    p.add_argument("--contract", type=Path, default=CONTRACT)
    args = p.parse_args(argv)
    worker = None
    try:
        contract = json.loads(args.contract.read_text(encoding="utf-8"))
        configured = None
        if args.stylesheets is not None:
            configured = set()
            for value in args.stylesheets:
                for item in value.split(","):
                    found = _stylesheet_name(item.strip(), set(contract["stylesheets"]))
                    if found is None:
                        p.error(f"Unrecognized Syntyr stylesheet: {item}")
                    configured.add(found)
        if args.native_worker and configured is None and not (args.doctor or args.tokens or args.contracts):
            import os
            try:
                from scripts.native_validator_worker import NativeWorker
            except ModuleNotFoundError:
                from native_validator_worker import NativeWorker
            worker = NativeWorker(os.environ.get("SYNTYR_HTML_INSPECTOR", ""), contract)
            worker.__enter__()
        results = []
        for file in args.files:
            source = sys.stdin.read() if str(file) == "-" else file.read_text(encoding="utf-8")
            diagnostics = validate_html(source, contract, stylesheets=configured, semantic=args.semantic, design=args.design, doctor=args.doctor, tokens=args.tokens,
                                        contracts=args.contracts)
            if args.native_shadow and configured is None and not (args.doctor or args.tokens or args.contracts):
                import os
                try:
                    from scripts.native_validator_shadow import verify_native
                except ModuleNotFoundError:
                    from native_validator_shadow import verify_native
                diagnostics = verify_native(source, contract, diagnostics, executable=os.environ.get("SYNTYR_HTML_INSPECTOR", ""), semantic=args.semantic, design=args.design)
            if worker is not None:
                candidate = worker.diagnostics(source, semantic=args.semantic, design=args.design)
                status = ("deferred or unavailable" if candidate is None else
                          "exact match" if candidate == diagnostics else "mismatch; canonical Python retained")
                print("syntyr native worker: " + status, file=sys.stderr)
            label = "<stdin>" if str(file) == "-" else str(file)
            results += [{"file": label, **diag} for diag in diagnostics]
    except (OSError, UnicodeError, ValueError, KeyError) as exc:
        print(f"syntyr check: {exc}", file=sys.stderr)
        return 2
    finally:
        if worker is not None:
            worker.close()
    if args.format == "json":
        print(json.dumps(results, indent=2))
    else:
        for diag in results:
            print(f"{diag['file']}:{diag['line']}:{diag['column']}: "
                  f"{diag['severity']} [{diag['code']}]: {diag['message']}")
        if not results:
            print(f"OK: {len(args.files)} file(s) checked")
    return 1 if any(d["severity"] == "error" for d in results) else 0


if __name__ == "__main__":
    sys.exit(main())
