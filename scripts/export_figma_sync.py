"""Build an offline, add-only Figma development plugin from canonical DTCG tokens."""
from __future__ import annotations
import argparse
import json
from pathlib import Path
import re
import zipfile
if __package__:
    from .export_design_tokens import DENSITIES, PALETTES, export_tokens
else:
    from export_design_tokens import DENSITIES, PALETTES, export_tokens

ROOT = Path(__file__).resolve().parents[1]


def build_plan():
    def collection(name, mode, groups):
        identifiers = {}
        variables = []
        for group, tokens in groups.items():
            for role, token in tokens.items():
                kind=token['$type']
                prefix=('color' if kind=='color' else 'dimension') if group=='palette' else group
                identifiers[f'{group}.{role}']=f'{prefix}/{role}'
        for group, tokens in groups.items():
            for role, token in tokens.items():
                kind, value=token['$type'], token['$value']
                v={'name':identifiers[f'{group}.{role}'],'type':'COLOR' if kind=='color' else 'FLOAT','web':f'var(--syn-{role})'}
                if kind=='color':
                    v['scopes']=['TEXT_FILL'] if role=='text-subtle' else ['STROKE_COLOR'] if role.startswith('border-') or role=='focus-ring' else ['FRAME_FILL','SHAPE_FILL','TEXT_FILL','STROKE_COLOR']
                else:
                    v['scopes']=['CORNER_RADIUS'] if role=='radius' else [] if role=='cut' else ['FONT_SIZE'] if role.startswith('type-') else ['WIDTH_HEIGHT'] if role in ('content-max','control-height') else ['GAP']
                if isinstance(value, str):
                    target = value[1:-1]
                    while True:
                        category, target_role = target.split(".", 1)
                        target_value = groups[category][target_role]["$value"]
                        if not isinstance(target_value, str):
                            break
                        target = target_value[1:-1]
                    v['alias'] = identifiers[target]
                elif kind=='color':
                    v['value']=dict(zip(('r','g','b'),value['components']),a=value.get('alpha',1))
                else:
                    v['value']=round(value['value']*(16 if value['unit']=='rem' else 1),5)
                variables.append(v)
        return {'name':name,'mode':mode,'variables':sorted(variables,key=lambda v:('alias' in v,v['name']))}
    collections=[]
    for theme in PALETTES:
        t=export_tokens(theme)
        collections.append(collection('Syntyr / '+theme,theme,{'palette':t['palette'],'semantic':t['semantic']}))
    for density in DENSITIES:
        collections.append(collection('Syntyr / density / '+density,density,{'foundation':export_tokens('studio',density)['foundation']}))
    return {'schema_version':1,'source_version':(ROOT/'VERSION').read_text().strip(),'root_font_px':16,'collections':collections}


def plugin_files(plugin_id):
    if not re.fullmatch(r'[0-9]{15,24}',plugin_id):
        raise ValueError('Supply the numeric development plugin ID assigned by Figma')
    manifest={'name':'Syntyr offline token sync','id':plugin_id,'api':'1.0.0','editorType':['figma'],'documentAccess':'dynamic-page','main':'code.js','ui':'ui.html','networkAccess':{'allowedDomains':['none']}}
    folder=ROOT/'integrations/figma'
    return {'manifest.json':(json.dumps(manifest,indent=2)+'\n').encode(),
            'code.js':('const SYNTYR_SYNC_PLAN = '+json.dumps(build_plan(),separators=(',',':'))+';\n').encode()+(folder/'sync.js').read_bytes(),
            'ui.html':(folder/'sync.html').read_bytes(),'LICENSE':(ROOT/'LICENSE').read_bytes()}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--plugin-id',required=True)
    parser.add_argument('--output',type=Path,required=True,help='New ZIP file; never overwrites')
    args=parser.parse_args()
    files=plugin_files(args.plugin_id)
    with zipfile.ZipFile(args.output,'x') as z:
        for name,data in sorted(files.items()):
            info=zipfile.ZipInfo(name,date_time=(1980,1,1,0,0,0));info.create_system=3;info.external_attr=0o100644<<16;z.writestr(info,data)

if __name__=='__main__': main()
