import json
from pathlib import Path
import unittest
from scripts.export_agent_plugin import package_files, client_configs

ROOT=Path(__file__).resolve().parents[1]

class AgentPackageTests(unittest.TestCase):
    def test_portable_package_copies_only_canonical_public_skill(self):
        files=package_files()
        self.assertEqual(set(files),{'plugin.json','.claude-plugin/plugin.json','.codex-plugin/plugin.json','skills/syntyr/SKILL.md','LICENSE'})
        self.assertEqual(files['skills/syntyr/SKILL.md'],(ROOT/'agents/syntyr/SKILL.md').read_bytes())
        self.assertEqual(files['LICENSE'],(ROOT/'LICENSE').read_bytes())
        for name in ('plugin.json','.claude-plugin/plugin.json','.codex-plugin/plugin.json'):
            self.assertEqual(json.loads(files[name])['name'],'syntyr-css')
        self.assertEqual(json.loads(files['.claude-plugin/plugin.json'])['author']['name'],'Syntyr CSS contributors')
        self.assertEqual(files,package_files())

    def test_configs_use_absolute_checkout_and_no_secrets(self):
        configs=client_configs(ROOT)
        self.assertEqual(set(configs),{'codex.toml','claude.json','cursor.json','copilot.json'})
        for name in ('claude.json','cursor.json','copilot.json'):
            config=json.loads(configs[name]); entry=(config.get('mcpServers') or config.get('servers'))['syntyr']
            self.assertEqual(entry['command'],'uv'); self.assertIn(str(ROOT),entry['args']); self.assertIn('agent_mcp.server',entry['args']); self.assertNotIn('env',entry)
        import tomllib
        self.assertEqual(tomllib.loads(configs['codex.toml'])['mcp_servers']['syntyr']['args'][-1],'agent_mcp.server')
