"""Optional chat presentation contracts; no model or network dependency."""
import json
from pathlib import Path
import unittest
from scripts.build import distributions
from scripts.build_cloudflare_site import source_files

ROOT = Path(__file__).resolve().parents[1]

class ChatContract(unittest.TestCase):
    def test_optional_distribution(self):
        output = distributions()
        self.assertEqual(output['syntyr.chat.css'], ('chat.css',))
        self.assertIn('chat.css', output['syntyr.all.css'])
        self.assertNotIn('chat.css', output['syntyr.core.css'])
        self.assertEqual(json.loads((ROOT / 'package.json').read_text())['exports']['./chat.css'], './dist/syntyr.chat.css')
        self.assertEqual((ROOT / 'dist/syntyr.chat.css').read_text(), (ROOT / 'src/chat.css').read_text())
    def test_scoped_state_and_motion(self):
        css = (ROOT / 'src/chat.css').read_text()
        for fragment in ('@layer syn.chat', ':where(.syn-root, .syn-root *)', '@container syn-chat', 'prefers-reduced-motion', 'forced-colors', '[data-syn-role="user"]', '[data-syn-state="streaming"]', '.syn-chat-composer', '.syn-chat-artifact', '.syn-chat-receipt'):
            self.assertIn(fragment, css)
        self.assertNotIn('@import', css)
        self.assertNotIn('url(', css)
    def test_public_demo_and_guide(self):
        for path in ('dist/syntyr.chat.css', 'examples/chat.html', 'docs/chat-components.md', 'docs/chat-components.html'):
            self.assertTrue(path in source_files(), path)
        demo = (ROOT / 'examples/chat.html').read_text()
        for fragment in ('<textarea', 'for="chat-prompt"', 'type="file"', '<details', 'aria-current="page"', 'role="status"', 'disabled', 'syntyr.chat.css'):
            self.assertIn(fragment, demo)
        self.assertNotIn('<script', demo)
