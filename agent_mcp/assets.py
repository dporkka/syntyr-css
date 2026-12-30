"""Release-aware discovery from the public website and icon inventory."""
import json
from pathlib import Path
import re
from scripts.component_discovery import asset_records
from .catalog import CANDIDATE, PUBLISHED, RELEASES, CatalogError, MAX_RESULTS, ROOT

PUBLIC_INPUTS = ('metadata/component-gallery.v1.json', 'metadata/section-composer.v1.json',
    'docs/catalog.html', 'docs/blocks.html', 'docs/components.html',
    'docs/theme-customization.html', 'docs/animation.html', 'docs/symbols.html',
    'docs/trust-assets.html', 'assets/trust/manifest.json', 'examples/animation-gallery.html', 'examples/ascii.html', 'examples/glyph-presets.json')


def gallery_examples(root: Path, release: str):
    """Only the fixed, checked-in public catalog manifest is readable."""
    if release not in RELEASES or root.resolve() != ROOT.resolve():
        raise CatalogError('Public catalog requires a supported release and canonical checkout')
    source = root / 'metadata/component-gallery.v1.json'
    if source.is_symlink() or not source.resolve().is_relative_to(root.resolve()):
        raise CatalogError('Unsafe public catalog source')
    if source.stat().st_size > 1_000_000:
        raise CatalogError('Public catalog exceeds source bound')
    manifest = json.loads(source.read_bytes())
    if (manifest.get('schema_version') != 1 or manifest.get('source_version') != CANDIDATE
            or manifest.get('published_release') != PUBLISHED):
        raise CatalogError('Unexpected public catalog version')
    return [item for item in manifest['examples'] if release in item['releases']]


def get_gallery_example(root: Path, name: str, release: str):
    if not re.fullmatch(r'catalog-[a-z0-9-]{1,80}', name):
        raise CatalogError('Invalid public catalog identifier')
    entry = next((item for item in gallery_examples(root, release) if item['id'] == name), None)
    if entry is None:
        raise CatalogError(f'Public catalog example {name!r} is unavailable for {release}')
    return {
        'name': entry['title'], 'catalog_id': entry['id'], 'classes': entry['classes'],
        'stylesheets': entry['required_stylesheets'], 'html': entry['html'],
        'stylesheet_urls': entry['releases'][release]['stylesheet_urls'],
        'native_feature_requirements': entry['native_feature_requirements'],
        'notes': entry['description'], 'catalog_url': entry['catalog_url'],
        'license': 'MIT', 'visibility': 'public',
    }


def search(root: Path, kind: str, query: str, release: str, offset: int = 0):
    if (release not in RELEASES or root.resolve() != ROOT.resolve()
            or (kind != 'component' and release != CANDIDATE)):
        raise CatalogError('Explicit public source candidate required')
    if kind not in ('animation', 'icon', 'template', 'component') or type(offset) is not int or offset < 0 or len(query) > 200:
        raise CatalogError('Invalid asset kind, query or offset')
    def read(path):
        source = root / path
        if source.is_symlink() or not source.resolve().is_relative_to(root.resolve()):
            raise CatalogError('Unsafe public asset source')
        return source.read_bytes()
    if kind == 'component':
        rows = [(e['id'], '/' + e['catalog_url'], e['title'], e['description'], ' '.join(e['keywords']))
                for e in gallery_examples(root, release)]
    elif kind == 'icon':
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
    published = release == PUBLISHED
    return {'schema_version':1,'release':release,'release_status':'published' if published else 'unreleased_candidate',
            'license':'MIT','visibility':'public','kind':kind,'total':len(items),
            'items':items[offset:offset+MAX_RESULTS],
            'next_offset':offset+MAX_RESULTS if offset+MAX_RESULTS<len(items) else None,
            'note': ('Example HTML has frozen CSS selector coverage. Review host behavior and browser support.'
                     if published else 'Source discovery references for the unreleased candidate.')}
