"""Contract coverage for typography interchange and CI registration."""
from pathlib import Path
import unittest
ROOT=Path(__file__).resolve().parents[1]

class TypographyContinuation(unittest.TestCase):
    def test_application_profile_root_has_authority(self):
        source=(ROOT/'src/base.css').read_text()
        self.assertIn('.syn-root[data-syn-typography="application"] { font-family: var(--syn-font-ui); }',source)
    def test_studio_comparison_filters_and_export_modes(self):
        html=(ROOT/'docs/typography-studio.html').read_text()
        for key in ('font-filter','font-matches','compare-font','comparison','export-format'):
            self.assertIn('id="'+key+'"',html)
        for name in ('html','css','tsx','json','dtcg'):
            self.assertIn('value="'+name+'"',html)
    def test_figma_handoff_and_dtcg_are_source_derived(self):
        from scripts.typography_registry import inventory, outputs
        from scripts.typography_interchange import figma_styles, dtcg_tokens
        data=inventory()
        figma=figma_styles(data)
        self.assertEqual(len(figma['font_profiles']),24)
        self.assertEqual(len(figma['scale_styles']),7)
        self.assertEqual(figma['status'],'source-handoff-not-live-verified')
        tokens=dtcg_tokens(data)
        self.assertEqual(tokens['palette']['pure-minimal']['text-heading']['$value']['hex'],'#000000')
        self.assertEqual(tokens['font']['modern-minimal']['display']['$type'],'fontFamily')
        self.assertIn(ROOT/'metadata/figma/syntyr-typography.v1.json',outputs())
    def test_ci_runs_typography_matrix_in_three_engines(self):
        workflow=(ROOT/'.woodpecker/browser.yaml').read_text()
        for engine in ('chromium','firefox','webkit'):
            self.assertIn('python3 tests/typography_studio_browser.py '+engine,workflow)

    def test_candidate_website_is_generated_from_existing_blocks(self):
        from scripts.typography_registry import outputs, website
        path=ROOT/'examples/typography-website.html'
        self.assertIn(path,outputs())
        self.assertEqual(path.read_text(),website())
        self.assertIn('data-syn-font="modern-product"',path.read_text())
        self.assertIn('data-syn-font="editorial"',path.read_text())
        self.assertIn('syn-hero-product',path.read_text())
        self.assertNotIn('<script',path.read_text())
