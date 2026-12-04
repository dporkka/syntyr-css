"""Native form behavior and candidate-only discovery contracts."""
from html.parser import HTMLParser
from pathlib import Path
import unittest
from agent_mcp.catalog import SyntyrCatalog, CANDIDATE

ROOT = Path(__file__).resolve().parents[1]

class Controls(HTMLParser):
    def __init__(self):
        super().__init__(); self.elements = []
    def handle_starttag(self, tag, attrs):
        self.elements.append((tag, dict(attrs)))

class CommonControls(unittest.TestCase):
    def setUp(self):
        self.dom = Controls()
        self.dom.feed((ROOT / 'examples/native-elements.html').read_text())
        self.ids = {a['id']: (t, a) for t,a in self.dom.elements if 'id' in a}
    def test_switch_submits_a_real_checkbox(self):
        tag, a = self.ids['common-notifications']
        self.assertEqual((tag,a['type'],a['role'],a['name']), ('input','checkbox','switch','notifications'))
        self.assertTrue(any(t == 'label' and x.get('for') == a['id'] for t,x in self.dom.elements))
    def test_segmented_choice_uses_native_radio_group(self):
        items = [a for t,a in self.dom.elements if t == 'input' and a.get('name') == 'common-view']
        self.assertEqual(len(items), 2)
        self.assertEqual({a['type'] for a in items}, {'radio'})
        self.assertEqual(sum('checked' in a for a in items), 1)
    def test_otp_retains_leading_zero_and_paste(self):
        tag,a = self.ids['common-code']
        self.assertEqual((tag,a['type'],a['inputmode'],a['autocomplete']), ('input','text','numeric','one-time-code'))
        self.assertEqual(a['maxlength'],'6')
    def test_date_range_is_two_native_fields(self):
        for i in ('common-start','common-end'):
            self.assertEqual(self.ids[i][1]['type'], 'date')
            self.assertTrue(self.ids[i][1]['name'])
    def test_native_multiselect_has_named_options(self):
        t,a = self.ids['common-tags']
        self.assertEqual(t,'select'); self.assertIn('multiple',a); self.assertTrue(a['name'])
    def test_discovery_declares_ownership_and_fallback(self):
        catalog = SyntyrCatalog()
        for name in ('switch','segmented-control','one-time-code','date-range','multiselect','toast'):
            with self.subTest(name=name):
                item, = catalog.get_interaction_contracts(name,CANDIDATE)['contracts']
                self.assertTrue(item['behavior_owner']); self.assertTrue(item['fallback'])
    def test_no_mandatory_script(self):
        self.assertFalse(any(t=='script' for t,a in self.dom.elements))
