"""Contract tests for the conservative CSS-to-native portability report."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from scripts.audit_mobile_css import audit_css

ROOT = Path(__file__).resolve().parents[1]


class MobileCSSAuditTests(unittest.TestCase):
    def test_distinguishes_portable_styles_from_adaptable_and_web_only(self):
        css = '''
.card {
  flex: 1;
  opacity: .75;
  background-color: #123456;
  padding: .75rem;
  color: var(--syn-text);
  display: grid;
  position: sticky;
  border-radius: 6px;
  unknown-mobile-property: 1;
}
'''
        findings = {finding['property']: finding for finding in audit_css(css)}
        for prop in ('flex', 'opacity', 'background-color'):
            self.assertEqual(findings[prop]['status'], 'portable', prop)
        for prop in ('padding', 'color', 'border-radius'):
            self.assertEqual(findings[prop]['status'], 'adapt', prop)
        for prop in ('display', 'position'):
            self.assertEqual(findings[prop]['status'], 'web-only', prop)
        self.assertEqual(findings['unknown-mobile-property']['status'], 'unknown')
        self.assertEqual(findings['flex']['line'], 3)

    def test_skips_comments_and_nested_semicolons_and_detects_media_context(self):
        css = '''/* color: red; */
@media (min-width: 40rem) {
  .item {
    color: #fff;
    background-image: url("data:image/svg+xml;utf8,<svg></svg>");
    content: "; color: blue";
  }
}
.outside { opacity: 0.5; }
'''
        findings = audit_css(css)
        self.assertEqual([x['property'] for x in findings],
                         ['color', 'background-image', 'content', 'opacity'])
        self.assertEqual(findings[0]['status'], 'adapt')
        self.assertEqual(findings[1]['status'], 'web-only')
        self.assertEqual(findings[2]['status'], 'web-only')
        self.assertEqual(findings[3]['status'], 'portable')

    def test_custom_property_and_animation_cannot_be_reported_portable(self):
        css = '''.a { --syn-space-1: .375rem; transform: translateX(4px); }
@keyframes blink { 50% { opacity: .4; } }
'''
        findings = audit_css(css)
        self.assertEqual([x['status'] for x in findings],
                         ['adapt', 'adapt', 'web-only'])

    def test_intrinsic_css_values_and_font_fallbacks_are_not_declared_portable(self):
        css = '''.item {
  width: max-content;
  height: min-content;
  font-size: larger;
  font-family: "Inter", sans-serif;
  color: currentColor;
  background-color: #ffffff;
  padding: auto;
}'''
        findings = {f['property']: f['status'] for f in audit_css(css)}
        for prop in ('width', 'height', 'font-size', 'font-family', 'color', 'padding'):
            self.assertEqual(findings[prop], 'adapt', prop)
        self.assertEqual(findings['background-color'], 'portable')

    def test_value_grammar_is_conservative_for_native_style_mapping(self):
        for declaration in (
            "font-size: 12pt", "font-style: oblique", "padding: 0 0",
            "max-width: 2cm", "margin: 0 auto", "align-items: safe center",
            "font-weight: 450", "font-family: system-ui", "opacity: 2",
            "border-radius: 0 / 0", "color: #12345", "color: rgb(bad)",
            "flex-grow: -1", "aspect-ratio: 1 / 2",
            "width: 100cqw", "height: auto auto", "font-size: ",
        ):
            with self.subTest(declaration=declaration):
                findings = audit_css(".item { " + declaration + "; }")
                self.assertEqual(len(findings), 1)
                self.assertNotEqual(findings[0]["status"], "portable")
        for declaration in (
            "font-style: italic", "font-weight: 700", "padding: 0",
            "max-width: 100", "margin: auto", "align-items: center",
            "opacity: .5", "color: #123456", "color: transparent",
            "width: 50%", "height: auto", "aspect-ratio: 2",
            "flex: 1", "font-family: Inter",
        ):
            with self.subTest(declaration=declaration):
                self.assertEqual(audit_css(".item { " + declaration + "; }")[0]["status"], "portable")

    def test_custom_property_block_is_not_native_declarations(self):
        findings = audit_css(".theme { --options: { color: red; nested: { opacity: .2; }; }; opacity: .5; }")
        self.assertEqual([(f["property"], f["status"]) for f in findings],
                         [("--options", "adapt"), ("opacity", "portable")])
        self.assertIn("nested: { opacity: .2; }", findings[0]["value"])

    def test_escaped_braces_do_not_swallow_later_declarations(self):
        findings = audit_css(r".a { --a: { \{ }; opacity: .5; } .b { color: red; }")
        self.assertEqual([(f["property"], f["status"]) for f in findings],
                         [("--a", "adapt"), ("opacity", "portable"), ("color", "portable")])

    def test_important_preserves_unsupported_layout_mode_classification(self):
        findings = audit_css(".a { display: grid !important; position: fixed ! important; "
                             "display: flex !important; position: var(--mode) !important; }")
        self.assertEqual([f["status"] for f in findings],
                         ["web-only", "web-only", "adapt", "adapt"])

    def test_at_rules_cannot_silently_pass_as_view_styles(self):
        for rule in ("@page", "@page :first", "@unknown-rule"):
            with self.subTest(rule=rule):
                self.assertNotEqual(audit_css(rule + " { margin: 0; }")[0]["status"], "portable")
        self.assertEqual(audit_css("@page { margin: 0; }")[0]["status"], "web-only")

    def test_css_comments_preserve_identifier_boundaries(self):
        findings = audit_css(".item { font-family: Foo/**/Bar; color: re/**/d; opacity: .5; }")
        self.assertEqual(findings[0]["value"], "Foo Bar")
        self.assertEqual(findings[0]["status"], "adapt")
        self.assertEqual(findings[1]["status"], "adapt")
        self.assertEqual(findings[2]["status"], "portable")

    def test_unresolved_native_modes_are_adaptable(self):
        findings = audit_css(".item { display: var(--layout); position: var(--placement); display: grid; }")
        self.assertEqual([f["status"] for f in findings], ["adapt", "adapt", "web-only"])

    def test_eof_never_drops_pending_declarations(self):
        for css in (".screen { display: grid", "@media (min-width: 1px) { .screen { display: grid"):
            with self.subTest(css=css):
                findings = audit_css(css)
                self.assertTrue(any(f["property"] == "display" and f["status"] == "web-only" for f in findings))
        self.assertEqual(audit_css(".screen { opacity: .5")[0]["property"], "opacity")
        for css in (".screen { color: rgb(", ".screen { --block: {", ".screen { font-family: \"bad", "/* unclosed"):
            with self.subTest(css=css):
                self.assertTrue(any(f["status"] != "portable" for f in audit_css(css)))

    def test_unclosed_comment_preserves_complete_declaration_and_line(self):
        findings = audit_css(".screen { display: grid /* unfinished")
        self.assertEqual([(f["property"], f["status"]) for f in findings],
                         [("display", "web-only"), ("<unparsed>", "unknown")])
        findings = audit_css(".screen { opacity: .5; }\n\n/* unfinished")
        self.assertEqual(findings[-1]["property"], "<unparsed>")
        self.assertEqual(findings[-1]["line"], 3)

    def test_cli_provides_machine_readable_report_and_strict_exit(self):
        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp) / 'mobile.css'
            source.write_text('.foo { opacity: 1; display: grid; }', encoding='utf-8')
            cmd = [sys.executable, 'scripts/audit_mobile_css.py',
                   str(source), '--format', 'json', '--strict']
            result = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
            self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
            report = json.loads(result.stdout)
            self.assertEqual(report['target'], 'react-native')
            self.assertEqual(report['summary']['portable'], 1)
            self.assertEqual(report['summary']['web-only'], 1)
            self.assertEqual(report['summary']['total'], 2)
            self.assertEqual(report['findings'][1]['property'], 'display')
            source.write_text('.foo { font-size: 12pt; font-style: oblique; padding: 0 0; }', encoding='utf-8')
            rejected = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
            self.assertEqual(rejected.returncode, 1, rejected.stdout + rejected.stderr)
            self.assertEqual(json.loads(rejected.stdout)['summary']['portable'], 0)
            source.write_text('.foo { flex: 1; opacity: .5; }', encoding='utf-8')
            success = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
            self.assertEqual(success.returncode, 0, success.stdout + success.stderr)

    def test_docs_describe_limits_and_checker_entry_point(self):
        docs = (ROOT / 'docs/mobile-frameworks.md').read_text(encoding='utf-8')
        self.assertIn('scripts/audit_mobile_css.py', docs)
        self.assertIn('not a CSS-to-native compiler', docs)


if __name__ == '__main__':
    unittest.main()
