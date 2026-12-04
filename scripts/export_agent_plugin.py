"""Export the public Syntyr skill as a portable local plugin; never publish."""
import argparse
import json
from pathlib import Path
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]


def encode(value):
    return (json.dumps(value, indent=2, ensure_ascii=False) + '\n').encode('utf-8')


def package_files():
    identity = {'name': 'syntyr-css', 'version': '0.3.0-alpha.5',
                'description': 'Version-pinned public Syntyr CSS guidance and semantic UI patterns.'}
    return {'plugin.json': encode({'$schema': 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json', **identity}),
            '.claude-plugin/plugin.json': encode({**identity, 'author': {'name': 'Syntyr CSS contributors'}}),
            '.codex-plugin/plugin.json': encode({**identity, 'skills': './skills/'}),
            'skills/syntyr/SKILL.md': (ROOT/'agents/syntyr/SKILL.md').read_bytes(),
            'LICENSE': (ROOT/'LICENSE').read_bytes()}


def client_configs(checkout):
    checkout = Path(checkout).resolve(strict=True)
    if not (checkout/'agent_mcp/server.py').is_file():
        raise ValueError('Expected a trusted Syntyr source checkout')
    entry = {'command': 'uv', 'args': ['run', '--directory', str(checkout), '--no-project', '--with', 'mcp>=2,<3', 'python', '-m', 'agent_mcp.server']}
    common = encode({'mcpServers': {'syntyr': entry}})
    return {'codex.toml': '[mcp_servers.syntyr]\ncommand = "uv"\nargs = '+json.dumps(entry['args'], ensure_ascii=False)+'\n',
            'claude.json': common, 'cursor.json': common,
            'copilot.json': encode({'servers': {'syntyr': {'type':'stdio', **entry}}})}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, help='New plugin zip, never overwrites')
    parser.add_argument('--client', choices=['codex','claude','cursor','copilot'], help='Print configuration; do not write into a host project')
    parser.add_argument('--checkout', type=Path, default=ROOT)
    args = parser.parse_args()
    if bool(args.output) == bool(args.client):
        parser.error('Choose either --output or --client')
    if args.client:
        data = client_configs(args.checkout)[args.client+('.toml' if args.client=='codex' else '.json')]
        sys.stdout.write(data.decode('utf-8') if isinstance(data,bytes) else data)
        return
    with zipfile.ZipFile(args.output, 'x', compression=zipfile.ZIP_STORED) as archive:
        for name, contents in sorted(package_files().items()):
            info = zipfile.ZipInfo(name, date_time=(1980,1,1,0,0,0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, contents)


if __name__ == '__main__':
    main()
