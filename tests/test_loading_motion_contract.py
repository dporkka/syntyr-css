from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
class LoadingMotionContract(unittest.TestCase):
    def test_loading_primitives_are_distributed_only_with_motion(self):
        classes = ('syn-loader', 'syn-loader--ring', 'syn-loader--dashed',
                   'syn-loader--dots', 'syn-loader--bars', 'syn-loader--icon',
                   'syn-skeleton--shimmer', 'syn-skeleton--pulse',
                   'syn-skeleton--avatar', 'syn-skeleton--media')
        motion = (ROOT / 'dist/syntyr.motion.css').read_text()
        core = (ROOT / 'dist/syntyr.core.css').read_text()
        for name in classes:
            with self.subTest(name=name):
                self.assertIn('.' + name, motion)
                self.assertNotIn('.' + name, core)
    def test_documented_status_and_discovery(self):
        guide = (ROOT / 'docs/animation.md').read_text()
        for term in ('syn-loader--ring', 'syn-loader--dashed', 'syn-loader--dots',
                     'syn-loader--bars', 'syn-loader--icon', 'syn-skeleton--shimmer',
                     'syn-skeleton--pulse', 'aria-busy="true"', 'role="status"',
                     'aria-hidden="true"', 'prefers-reduced-motion'):
            self.assertIn(term, guide)
        self.assertIn('loading-indicators-and-skeletons', (ROOT / 'docs/catalog.html').read_text())
