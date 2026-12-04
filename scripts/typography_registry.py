"""Generate public typography inventory and studio selectors from canonical CSS."""
from pathlib import Path
import argparse
import json
import re
from html import escape
ROOT = Path(__file__).resolve().parents[1]

def inventory():
    css = (ROOT/'src/tokens.css').read_text()
    component = (ROOT/'src/components/typography.css').read_text()
    result = {'schema_version': 1, 'font_loading': 'local-installed-only'}
    for key, attr in [('fonts','font'),('palettes','text-palette'),('scales','type-scale')]:
        pattern = r':where\(\.syn-root\[data-syn-'+attr+r'="([a-z0-9-]+)"\], \.syn-root \[data-syn-'+attr+r'="\1"\]\) \{([^}]+)\}'
        entries = re.findall(pattern,css)
        if len(dict(entries)) != len(entries):
            raise ValueError('Duplicate typography profile')
        result[key] = {name: dict(re.findall(r'(--syn-[\w-]+): ([^;]+);', body)) for name,body in entries}
    for key, role in [('headings','heading'),('subheadings','subheading')]:
        result[key] = dict(re.findall(r'&\.syn-type-'+role+r'--([a-z0-9-]+) \{ ([^}]+) \}',component))
    return result

def render():
    return json.dumps(inventory(),indent=2,ensure_ascii=False)+'\n'

def studio():
    data=inventory()
    controls=[]
    for key,label in [('fonts','Font pairing'),('palettes','Text color palette'),('scales','Responsive scale'),('headings','Heading style'),('subheadings','Subheading style')]:
        options = []
        for name, values in data[key].items():
            label_text = name.replace("-", " ").title()
            if key == 'fonts':
                heading = values['--syn-font-display'].split(',')[0].strip('"')
                body = values['--syn-font'].split(',')[0].strip('"')
                label_text += f' — {heading} / {body}'
            options.append(f'<option value="{name}">{escape(label_text)}</option>')
        options = ''.join(options)
        controls.append(f'<label for="{key}">{label}<select id="{key}">{options}</select></label>')
    template = (ROOT/'docs/typography-studio.template.html').read_text()
    headings = []
    for name in data['headings']:
        title = escape(name.replace('-', ' ').title())
        headings.append(f'<section class="type-example"><p class="syn-caption">{title}</p><h3 class="syn-section-heading syn-type-heading syn-type-heading--{name}">Better by design.</h3><p class="syn-type-subheading">A foundation for better experiences.</p><code>syn-type-heading--{name}</code></section>')
    subheadings = []
    for name in data['subheadings']:
        title = escape(name.replace('-', ' ').title())
        subheadings.append(f'<section class="type-example"><h3 class="syn-card-heading">{title}</h3><p class="syn-type-subheading syn-type-subheading--{name}">A foundation for better experiences.</p><code>syn-type-subheading--{name}</code></section>')
    return template.replace('<!-- PROFILE_CONTROLS -->', '\n'.join(controls)).replace('<!-- HEADING_GALLERY -->', '\n'.join(headings)).replace('<!-- SUBHEADING_GALLERY -->', '\n'.join(subheadings))

def outputs():
    return {ROOT/'metadata/typography-registry.v1.json':render(),ROOT/'docs/typography-studio.html':studio()}

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    for path,value in outputs().items():
        if args.check:
            if not path.exists() or path.read_text()!=value:
                raise SystemExit(f'Stale typography inventory: {path}')
        else:
            path.write_text(value)
