"""Curated component contracts and the opt-in --contracts checker."""
import copy
import json
from pathlib import Path
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "scripts"))
from agent_mcp.catalog import CANDIDATE, PUBLISHED, CatalogError, SyntyrCatalog  # noqa: E402
from export_api_metadata import validate_component_contracts  # noqa: E402
from syntyr_check import validate_html  # noqa: E402

CONTRACT = json.loads((ROOT / "metadata/syntyr-contract.json").read_text(encoding="utf-8"))
KNOWN = {item["name"] for item in CONTRACT["classes"]}


def codes(html, **options):
    return [d["code"] for d in validate_html(html, CONTRACT, contracts=True, **options)]


def document(body):
    return f'<!doctype html><html lang="en"><body class="syn-root">{body}</body></html>'


class MetadataTests(unittest.TestCase):
    def reject(self, message, change):
        components = copy.deepcopy(CONTRACT["components"])
        change({c["name"]: c["contract"] for c in components})
        with self.assertRaisesRegex(ValueError, message):
            validate_component_contracts(components, KNOWN)

    def test_every_curated_class_has_one_consistent_rule(self):
        self.assertEqual(len(CONTRACT["components"]), 27)
        validate_component_contracts(CONTRACT["components"], KNOWN)

    def test_exporter_rejects_unusable_rules(self):
        self.reject("exactly its classes", lambda c: c["Button"].pop("syn-button--ghost"))
        self.reject("invalid rule", lambda c: c["Button"]["syn-button"].update(elment=["a"]))
        for key, value in (("elements", 7), ("elements", []), ("elements", "button"), ("elements", [7]),
                           ("named", "yes"), ("kind", ["root"])):
            with self.subTest(key=key, value=value):
                self.reject("invalid value", lambda c: c["Button"]["syn-button"].update({key: value}))
        self.reject("invalid value", lambda c: c["Button"].update({"syn-button": "root"}))
        for key in ("base", "group"):
            with self.subTest(key=key):
                self.reject("invalid value", lambda c: c["Panel"]["syn-panel--cut"].update({key: ["x"]}))
        self.reject("needs a base", lambda c: c["Panel"]["syn-panel--cut"].pop("base"))
        self.reject("unknown classes", lambda c: c["Panel"]["syn-panel--cut"].update(base="syn-pannel"))
        self.reject("contradicts", lambda c: c["Record change pair"]["syn-record-fields"].pop("elements"))


class CheckerTests(unittest.TestCase):
    def test_components_with_unknown_markup_are_skipped(self):
        for html in ('<Button className="syn-button--primary">Save</Button>',
                     '<Toggle.Root className="syn-button--primary syn-button--danger" />',
                     '<my-button class="syn-button syn-button--primary syn-button--danger"></my-button>',
                     '<OtpField className="syn-otp-input" />',
                     '<CTA className="syn-button">Save</CTA>',
                     document('<my-addon class="syn-input-addon">$</my-addon>')):
            with self.subTest(html=html):
                self.assertEqual(codes(html), [])

    def test_uppercase_native_tags_are_still_checked(self):
        self.assertEqual(codes('<DIV CLASS="syn-button">Save</DIV>'), ["contract-element"])
        self.assertEqual(codes('<BUTTON CLASS="syn-button">Save</BUTTON>'), [])

    def test_optional_end_tags_match_explicit_ones(self):
        def header_misplaced(body):
            return any(d["code"] == "misplaced-part" and d["class_name"] == "syn-file-item-header"
                       for d in validate_html(document(body), CONTRACT, contracts=True))
        item, header = '<li class="syn-file-item">', '<div class="syn-file-item-header">New</div>'
        misplaced = (
            f'<ol class="syn-file-queue">{item}Old%s<li>{header}</ol>',
            f'<ol>{item}<div><p>Old%s<li>{header}</ol>',
            f'<dl><dt class="syn-file-item">Old%s<dd>{header}</dl>',
            f'<p class="syn-file-item">Old%s{header}',
            f'<table><tr><td class="syn-file-item">Old%s<td>{header}</table>',
            f'<table><tr class="syn-file-item"><td>Old%s<tr><td>{header}</table>',
            f'<table><tbody class="syn-file-item"><tr><td>Old%s<tbody><tr><td>{header}</table>',
        )
        ends = ("</li>", "</p></div></li>", "</dt>", "</p>", "</td>", "</td></tr>", "</td></tr></tbody>")
        for html, end in zip(misplaced, ends, strict=True):
            for body in (html % "", html % end):
                with self.subTest(body=body):
                    self.assertTrue(header_misplaced(body))
        for body in (f'<ul>{item}Outer<ul><li>{header}</ul></ul>',
                     f'<ul>{item}<section><ul><li>One<li>{header}</ul></section></ul>',
                     f'<ul>{item}<Menu><li>{header}</li></Menu></ul>',
                     f'<table><tr class="syn-file-item"><td><table><tr><td>{header}</table></table>',
                     f'<table><tr class="syn-file-item"><td>One<td>{header}</table>'):
            with self.subTest(body=body):
                self.assertFalse(header_misplaced(body))

    def test_only_push_buttons_are_named_by_their_value(self):
        for attributes in ('type="image" src="x" value="save"', 'type="checkbox" value="x"',
                           'value="x"', 'type="button"', 'type="button" alt="Save"'):
            with self.subTest(attributes=attributes):
                self.assertEqual(codes(f'<input class="syn-button" {attributes}>'), ["missing-accessible-name"])
        for attributes in ('type="image" src="x" alt="Save"', 'type="button" value="Save"', 'type="submit"',
                           'type="reset"', 'type="hidden" value="x"', 'type="{{ kind }}" value="x"',
                           'type="checkbox" aria-label="Save"'):
            with self.subTest(attributes=attributes):
                self.assertEqual(codes(f'<input class="syn-button" {attributes}>'), [])

    def test_native_labels_name_a_control(self):
        button = '<button id="save" class="syn-button"></button>'
        for html in (f'<label for="save">Save</label>{button}', f'{button}<label for="save">Save</label>',
                     f'{button}<label htmlFor="save">Save</label>',
                     f'<label>Save {button}</label>', f'<label>{button} Save</label>'):
            with self.subTest(html=html):
                self.assertEqual(codes(html), [])
        for html in (f'<label for="other">Save</label>{button}', f'<label for="save"></label>{button}',
                     f'<label for="other">Save {button}</label>', f'<label>Save <input>{button}</label>',
                     f'<template><label for="save">Save</label></template>{button}',
                     '<label for="save">Save</label><a id="save" href="/" class="syn-button"></a>'):
            with self.subTest(html=html):
                self.assertEqual(codes(html), ["missing-accessible-name"])

    def test_reports_each_contract_violation(self):
        cases = {
            '<div class="syn-button">Save</div>': "contract-element",
            '<button class="syn-button--primary">Save</button>': "missing-variant-base",
            '<button class="syn-button syn-button--primary syn-button--danger">Save</button>': "conflicting-variants",
            '<button class="syn-button"><svg aria-hidden="true"><path/></svg></button>': "missing-accessible-name",
            '<input class="syn-otp-input" inputmode="numeric">': "contract-attribute",
            document('<span class="syn-input-addon">$</span>'): "misplaced-part",
        }
        for html, code in cases.items():
            with self.subTest(code=code):
                self.assertEqual(codes(html), [code])
                self.assertEqual(validate_html(html, CONTRACT), [], "default checks must not change")

    def test_accepts_every_supported_naming_method(self):
        for html in (
            '<button class="syn-button"><span>Save</span></button>',
            '<button class="syn-button" aria-label="Close"><svg></svg></button>',
            '<button class="syn-button" aria-labelledby="x"></button>',
            '<a class="syn-button" href="/"><img src="x" alt="Home"></a>',
            '<button class="syn-button"><svg><title>Close</title></svg></button>',
            '<input class="syn-button" type="submit">',
            '<input class="syn-button" type="button" value="Go">',
            '<button class="syn-button">{{ label }}</button>',
            '<button class="syn-button"><my-icon></my-icon></button>',
            '<button class="syn-button" hidden></button>',
        ):
            with self.subTest(html=html):
                self.assertEqual(codes(html), [])

    def test_hidden_content_does_not_name_a_control(self):
        for inner in ('<span aria-hidden="true">x</span>', '<span hidden>Close</span>',
                      '<img src="x" alt="">', '<span aria-hidden="true"><i>x</i></span>'):
            with self.subTest(inner=inner):
                self.assertEqual(codes(f'<button class="syn-button">{inner}</button>'),
                                 ["missing-accessible-name"])

    def test_unknowable_markup_is_not_judged(self):
        self.assertEqual(codes('<div class="syn-button {{ tone }}"></div>'), [])
        self.assertEqual(codes('<Toggle.Root className="syn-button" aria-label="Pin">x</Toggle.Root>'), [])
        self.assertEqual(codes('<Link className="syn-button">Home</Link>'), [])
        self.assertEqual(codes('<template><div class="syn-button"></div></template>'), [])
        self.assertEqual(codes('<BUTTON class="syn-button">Save</BUTTON>'), [])
        addon = '<span class="syn-input-addon">$</span>'
        self.assertEqual(codes(addon), [], "a fragment's host may supply the ancestor")
        self.assertEqual(codes(document(f'<div class="{{{{ group }}}}">{addon}</div>')), [])
        self.assertEqual(codes(document(f'<div class="syn-input-group">{addon}</div>')), [])

    def test_design_and_contracts_do_not_report_twice(self):
        self.assertEqual(codes('<button class="syn-button--primary">Go</button>', design=True),
                         ["missing-variant-base"])
        self.assertEqual(codes('<div class="syn-frame syn-frame--bevel syn-frame--notch"></div>', design=True),
                         ["conflicting-frame-shapes"])
        self.assertEqual(codes('<div class="syn-frame syn-frame--bevel syn-frame--notch"></div>'),
                         ["conflicting-variants"])

    def test_requires_a_contract_with_component_rules(self):
        stale = {**CONTRACT, "components": [{"name": "Button", "classes": ["syn-button"]}]}
        with self.assertRaisesRegex(ValueError, "matching current Syntyr contract"):
            validate_html("<p></p>", stale, contracts=True)

    def test_repository_pages_satisfy_the_contracts(self):
        pages = [p for folder in ("docs", "examples") for p in sorted((ROOT / folder).rglob("*.html"))
                 if "node_modules" not in p.parts]
        self.assertGreater(len(pages), 100)
        failures = []
        for page in pages:
            source = page.read_text(encoding="utf-8")
            if "syn-" not in source:
                continue
            known = validate_html(source, CONTRACT)
            failures += [f"{page.relative_to(ROOT)}:{d['line']}: {d['message']}"
                         for d in validate_html(source, CONTRACT, contracts=True) if d not in known]
        self.assertEqual(failures, [])

    def test_cli_and_mcp_are_opt_in(self):
        html = '<div class="syn-button">Save</div>'
        command = [sys.executable, str(ROOT / "scripts/syntyr_cli.py"), "check", "--format", "json"]
        default = subprocess.run([*command, "-"], input=html, text=True, capture_output=True)
        self.assertEqual((default.returncode, json.loads(default.stdout)), (0, []), default.stderr)
        strict = subprocess.run([*command, "--contracts", "-"], input=html, text=True, capture_output=True)
        self.assertEqual(strict.returncode, 1, strict.stderr)
        self.assertEqual(json.loads(strict.stdout)[0]["code"], "contract-element")
        catalog = SyntyrCatalog()
        self.assertEqual(catalog.validate_markup(html, CANDIDATE)["diagnostics"], [])
        self.assertEqual([d["code"] for d in catalog.validate_markup(html, CANDIDATE, contracts=True)["diagnostics"]],
                         ["contract-element"])
        with self.assertRaises(CatalogError):
            catalog.validate_markup(html, PUBLISHED, contracts=True)


if __name__ == "__main__":
    unittest.main()
