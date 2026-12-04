from html.parser import HTMLParser
from pathlib import Path
import unittest

ROOT=Path(__file__).resolve().parents[1]
class LoadingEditorContract(unittest.TestCase):
    def test_advanced_controls_and_public_kits(self):
        html=(ROOT/'examples/animation-gallery.html').read_text()
        for id in ('loading-color','loading-custom-color','loading-easing','loading-stroke',
                   'loading-copy-visible','loading-copy-sprite','loading-transition-demo'):
            self.assertIn(f'id="{id}"',html)
        for id in ('product','crm','map','ai-thinking','ai-streaming'):
            self.assertIn(f'data-loading-id="{id}"',html)
    def test_optional_loader_tokens(self):
        motion=(ROOT/'dist/syntyr.motion.css').read_text()
        core=(ROOT/'dist/syntyr.core.css').read_text()
        for token in ('--syn-loader-easing','--syn-loader-stroke','--syn-skeleton-easing'):
            self.assertIn('var('+token,motion)
            self.assertNotIn('var('+token,core)
