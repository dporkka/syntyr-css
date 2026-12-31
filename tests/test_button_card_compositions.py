"""Copyable variants use the existing core contract, not new runtime widgets."""
import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


class ButtonCardCompositions(unittest.TestCase):
    def test_variants_are_discoverable_and_copy_owned(self):
        examples = {x["id"]: x for x in json.loads(
            (ROOT / "metadata/component-gallery.v1.json").read_text()
        )["examples"]}
        page = (ROOT / "docs/catalog.html").read_text()
        playground = (ROOT / "docs/playground-catalog.js").read_text()
        for name, terms in {
            "button-styles": ["--syn-button-radius", "syn-button--ghost", "syn-button--danger", "syn-button--small"],
            "card-styles": ["--syn-panel-radius", "syn-panel--raised", "--syn-panel-bg", "--syn-panel-border-width"],
            "application-cards": ["syn-stat-value", "syn-status--success", "syn-button--outline", "syn-grid"],
        }.items():
            with self.subTest(name=name):
                ident = f"catalog-{name}-title"
                example = examples[ident]
                self.assertEqual(example["required_stylesheets"], ["syntyr.core.css"])
                for term in terms:
                    self.assertIn(term, example["html"])
                self.assertIn(f'href="#{ident}"', page)
                self.assertIn(f'"id": "{ident}"', playground)
                self.assertNotIn("<script", example["html"])
                self.assertNotIn('role="button"', example["html"])

    def test_functional_patterns_are_native_and_discoverable(self):
        examples = {x["id"]: x for x in json.loads(
            (ROOT / "metadata/component-gallery.v1.json").read_text()
        )["examples"]}
        choices = examples["catalog-selectable-cards-title"]["html"]
        self.assertIn('class="syn-choice-card"', choices)
        self.assertIn('type="radio"', choices)
        self.assertIn('type="checkbox"', choices)
        self.assertIn('<legend>', choices)
        self.assertIn('disabled', choices)
        split = examples["catalog-split-actions-title"]["html"]
        self.assertIn('popovertarget="catalog-split-options"', split)
        self.assertIn('id="catalog-split-options" popover', split)
        self.assertNotIn('role="menu"', split)
        self.assertNotIn('<script', choices + split)

    def test_business_and_native_control_collections_in_public_index(self):
        from scripts.build_cloudflare_site import source_files
        site = source_files()
        index = json.loads(site["metadata/public-asset-index.v1.json"])
        ids = ("business-cards", "segmented-controls", "expandable-card", "expressive-surfaces", "editorial-cards")
        entries = {r["href"]: r for r in index["entries"] if r["kind"] == "component"}
        for slug in ids:
            ident = "catalog-" + slug + "-title"
            row = entries["/docs/catalog.html#" + ident]
            self.assertIn(row["detail_href"].lstrip("/") + "index.html", site)
            for locale in ("", "pt-br/", "ar/"):
                self.assertIn(ident.encode(), site[locale + "search/index.html"])

    def test_optional_button_motion_and_bento_are_exportable(self):
        examples = {x['id']: x for x in json.loads((ROOT / 'metadata/component-gallery.v1.json').read_text())['examples']}
        motion = examples['catalog-button-motion-title']
        self.assertEqual(motion['required_stylesheets'], ['syntyr.core.css', 'syntyr.motion.css'])
        for cls in ('syn-button--shimmer', 'syn-button--ripple', 'syn-button--gradient-border', 'syn-button--arrow', 'syn-loader--ring'):
            self.assertIn(cls, motion['classes'])
            self.assertIn('.' + cls, (ROOT / 'dist/syntyr.motion.css').read_text())
            self.assertNotIn('.' + cls, (ROOT / 'dist/syntyr.core.css').read_text())
        self.assertIn('aria-busy="true"', motion['html'])
        self.assertIn('disabled', motion['html'])
        bento = examples['catalog-image-bento-title']
        self.assertIn('syntyr.recipes.css', bento['required_stylesheets'])
        self.assertIn('syn-bento-card--wide', bento['classes'])
        self.assertIn('<img ', bento['html'])
        self.assertIn('alt=""', bento['html'])

    def test_action_hover_and_icon_exports(self):
        from scripts.export_catalog_tsx import export_example, render_fragment, ExportError, CANDIDATE
        examples = {x["id"]: x for x in json.loads(
            (ROOT / "metadata/component-gallery.v1.json").read_text())["examples"]}
        motion = examples["catalog-button-motion-title"]
        self.assertEqual(motion["required_stylesheets"], ["syntyr.core.css", "syntyr.motion.css"])
        for name in ("syn-button--lift", "syn-button--scale", "syn-button--press", "syn-link--underline"):
            self.assertIn(name, motion["classes"])
            self.assertIn("." + name, (ROOT / "dist/syntyr.motion.css").read_text())
            self.assertNotIn("." + name, (ROOT / "dist/syntyr.core.css").read_text())
        self.assertIn(".syn-action-icon", (ROOT / "dist/syntyr.core.css").read_text())
        self.assertIn('class="syn-action-content"', motion["html"])
        self.assertIn(".syn-action-content", (ROOT / "dist/syntyr.motion.css").read_text())
        self.assertNotIn(".syn-action-content", (ROOT / "dist/syntyr.core.css").read_text())
        self.assertIn('data-syn-icon-motion="end"', motion["html"])
        self.assertIn('data-syn-icon-motion={"end"}', export_example("catalog-button-motion-title", CANDIDATE))
        with self.assertRaises(ExportError):
            render_fragment('<span data-syn-icon-motion="invalid">x</span>')
