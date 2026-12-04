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
    compare_options=''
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
        if key == 'fonts':
            compare_options = options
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
    return template.replace('<!-- PROFILE_CONTROLS -->', '\n'.join(controls)).replace('<!-- COMPARE_OPTIONS -->', compare_options).replace('<!-- HEADING_GALLERY -->', '\n'.join(headings)).replace('<!-- SUBHEADING_GALLERY -->', '\n'.join(subheadings))

def website():
    # Use existing MIT block sources without changing frozen copy-owned snippets.
    hero=(ROOT/'blocks/snippets/hero-product.html').read_text()
    hero=hero.replace('data-syn-theme="studio"', 'data-syn-theme="studio" data-syn-font="modern-product" data-syn-text-palette="pure-minimal" data-syn-type-scale="marketing"',1)
    hero=hero.replace('class="syn-site-heading"', 'class="syn-display syn-type-heading syn-type-heading--minimal-bold"').replace('class="syn-lede"', 'class="syn-type-subheading syn-type-subheading--lead"')
    hero=hero.replace('href="/start"','href="#syn-layout-intro-heading"').replace('href="/demo"','href="#source-note"').replace('Start free','Explore the approach')
    editorial=(ROOT/'blocks/snippets/editorial-intro-split.html').read_text()
    editorial=editorial.replace('data-syn-theme="studio"', 'data-syn-theme="studio" data-syn-font="editorial" data-syn-text-palette="warm-editorial" data-syn-type-scale="editorial"',1)
    editorial=editorial.replace('class="syn-heading" id="syn-layout-intro-heading"','class="syn-section-heading syn-type-heading syn-type-heading--editorial-serif" id="syn-layout-intro-heading"').replace('class="syn-lede"','class="syn-type-subheading syn-type-subheading--editorial"')
    editorial=editorial.replace('href="/approach"','href="#source-note"').replace('href="/work"','href="#syn-hero-product"')
    return (ROOT/'examples/typography-website.template.html').read_text().replace('<!-- HERO -->',hero).replace('<!-- EDITORIAL -->',editorial)

def outputs():
    if __package__:
        from .typography_interchange import figma_styles, dtcg_tokens
    else:
        from typography_interchange import figma_styles, dtcg_tokens
    data=inventory()
    return {ROOT/'metadata/typography-registry.v1.json':render(),ROOT/'docs/typography-studio.html':studio(),ROOT/'examples/typography-website.html':website(),
            ROOT/'metadata/figma/syntyr-typography.v1.json':json.dumps(figma_styles(data),indent=2,ensure_ascii=False)+'\n',
            ROOT/'metadata/typography-tokens.v1.json':json.dumps(dtcg_tokens(data),indent=2,ensure_ascii=False)+'\n'}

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
