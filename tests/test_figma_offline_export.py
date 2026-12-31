import json
import unittest
from scripts.export_figma_sync import build_plan, plugin_files
from scripts.export_design_tokens import PALETTES

class FigmaOfflineExportTests(unittest.TestCase):
    def test_source_plan_preserves_all_themes_and_density_aliases(self):
        plan=build_plan()
        self.assertEqual(plan['schema_version'],1)
        self.assertEqual(plan['root_font_px'],16)
        self.assertEqual(len(plan['collections']),len(PALETTES)+3)
        items={c['name']:c for c in plan['collections']}
        for theme in PALETTES:
            roles = {v['name']: v for v in items['Syntyr / ' + theme]['variables']}
            self.assertEqual(len(roles), 23)
            self.assertEqual(roles['semantic/border-control']['alias'], 'color/frame-strong')
            self.assertEqual(roles['semantic/border-hover']['alias'], 'color/muted')
        compact = {v['name']: v for v in items['Syntyr / density / compact']['variables']}
        self.assertEqual(compact['foundation/spacing-4']['value'], 4)
        self.assertEqual(compact['foundation/card-padding']['alias'], 'foundation/spacing-12')
        for collection in plan['collections']:
            variables={v['name']:v for v in collection['variables']}
            self.assertEqual(len(variables),len(collection['variables']))
            for v in variables.values():
                if 'alias' in v:
                    self.assertEqual(variables[v['alias']]['type'],v['type'])
                    self.assertIn('value',variables[v['alias']])
        self.assertEqual(plan,build_plan())

    def test_manifest_is_offline_and_requires_real_plugin_id(self):
        for bad in ('', 'placeholder', '123'):
            with self.assertRaises(ValueError): plugin_files(bad)
        files=plugin_files('123456789012345678')
        m=json.loads(files['manifest.json'])
        self.assertEqual(m['networkAccess']['allowedDomains'],['none'])
        self.assertEqual(m['editorType'],['figma'])
        self.assertEqual(set(files),{'manifest.json','code.js','ui.html','LICENSE'})
        self.assertIn(b'SYNTYR_SYNC_PLAN',files['code.js'])
        self.assertEqual(files,plugin_files('123456789012345678'))
