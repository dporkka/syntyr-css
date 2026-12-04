"""Candidate-only discovery from the public website and icon inventory."""
import json
from pathlib import Path
import re
from scripts.component_discovery import asset_records
from .catalog import CANDIDATE, CatalogError, MAX_RESULTS, ROOT

PUBLIC_INPUTS = ('metadata/component-gallery.v1.json', 'metadata/section-composer.v1.json',
    'docs/catalog.html', 'docs/blocks.html', 'docs/components.html',
    'docs/theme-customization.html', 'docs/animation.html', 'docs/symbols.html',
    'docs/trust-assets.html', 'assets/trust/manifest.json', 'examples/animation-gallery.html')


def search(root: Path, kind: str, query: str, release: str, offset: int = 0):
    if release != CANDIDATE or root.resolve() != ROOT.resolve():
        raise CatalogError('Explicit public source candidate required')
    if kind not in ('animation', 'icon', 'template') or type(offset) is not int or offset < 0 or len(query) > 200:
        raise CatalogError('Invalid asset kind, query or offset')
    def read(path):
        source = root / path
        if source.is_symlink() or not source.resolve().is_relative_to(root.resolve()):
            raise CatalogError('Unsafe public asset source')
        return source.read_bytes()
    if kind == 'icon':
        manifest = json.loads(read('blocks/icons.json'))
        if manifest['version'] != 1:
            raise CatalogError('Unexpected public icon schema')
        rows = [(i['id'], '/blocks/icons.json', i['label'], '', i['id']) for i in manifest['icons']]
    else:
        files = {p: read(p) for p in PUBLIC_INPUTS}
        trust = json.loads(files['assets/trust/manifest.json'])
        if trust['license'] != 'MIT':
            raise CatalogError('Unexpected public trust license')
        for item in trust['assets']:
            for filename in (item['icon'], item['badge'], *item['variants'].values()):
                if not re.fullmatch(r'[a-z0-9-]+\.svg', filename):
                    raise CatalogError('Invalid public asset filename')
                path = 'assets/trust/' + filename
                files[path] = read(path)
        api = json.loads(read('metadata/syntyr-api.json'))
        wanted = 'motion' if kind == 'animation' else 'block'
        rows = [(href, href, title, desc, keywords) for category, href, title, desc, keywords in asset_records(files, api) if category == wanted]
    term = query.strip().casefold()
    items = [{'id': ident, 'href': href, 'title': title, 'description': desc} for ident, href, title, desc, keywords in rows
             if term in ' '.join((ident,title,desc,keywords)).casefold()]
    return {'schema_version':1,'release':release,'release_status':'unreleased_candidate',
            'license':'MIT','visibility':'public','kind':kind,'total':len(items),
            'items':items[offset:offset+MAX_RESULTS],
            'next_offset':offset+MAX_RESULTS if offset+MAX_RESULTS<len(items) else None,
            'note':'Source discovery references, not published assets or behavior certification.'}
