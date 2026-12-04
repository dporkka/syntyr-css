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
