"""Portable typography tokens and design handoff from the CSS inventory.

No live Figma access and no assumption that requested fonts are installed.
Responsive expressions are preserved as extensions, not false fixed dimensions.
"""
import re
if __package__:
    from .export_ecosystem_adapters import figma_color
    from .export_design_tokens import dimension
else:
    from export_ecosystem_adapters import figma_color
    from export_design_tokens import dimension

def families(value):
    return [item.strip().strip('"').strip("'") for item in value.split(',')]

def dtcg_tokens(data):
    result={'font':{},'palette':{},'scale':{}}
    for name, values in data['fonts'].items():
        tokens={'display':{'$type':'fontFamily','$value':families(values['--syn-font-display'])},
                'body':{'$type':'fontFamily','$value':families(values['--syn-font'])}}
        if '--syn-mono' in values:
            tokens['mono']={'$type':'fontFamily','$value':families(values['--syn-mono'])}
        result['font'][name]=tokens
    for name,values in data['palettes'].items():
        result['palette'][name]={key.removeprefix('--syn-'):figma_color(value) for key,value in values.items()}
    for name,values in data['scales'].items():
        tokens={}
        responsive={}
        for key,value in values.items():
            key=key.removeprefix('--syn-')
            if value.startswith('clamp('):
                responsive[key]=value
            elif key=='leading-body':
                tokens[key]={'$type':'number','$value':float(value)}
            else:
                token=dimension(value)
                if token is None:
                    raise ValueError(f'Unsupported dimension {key}: {value}')
                tokens[key]=token
        tokens['$extensions']={'com.syntyr.responsive-css':responsive}
        result['scale'][name]=tokens
    return result

def figma_styles(data):
    profiles={name:{'heading':families(values['--syn-font-display'])[0],
                    'body':families(values['--syn-font'])[0],
                    'requires_font_installation':True}
              for name,values in data['fonts'].items()}
    roles={'Display':('type-display',700,'display',1.08),
           'Section':('type-section',650,'display',1.16),
           'Heading':('type-heading',600,'display',1.2),
           'Page title':('type-page-title',650,'body',1.2),
           'Card heading':('type-card-heading',600,'body',1.35),
           'Body':('type-body',400,'body',None)}
    scales={}
    for name,values in data['scales'].items():
        styles={}
        for role,(token,weight,family,leading) in roles.items():
            value=values['--syn-'+token]
            sizes=[float(v)*16 for v in re.findall(r'([0-9.]+)rem',value)]
            styles[role]={'font_role':family,'weight':weight,
                          'line_height_ratio':leading or float(values['--syn-leading-body']),
                          'css_size':value,'desktop_px':sizes[-1],
                          'minimum_px':sizes[0],
                          'requires_browser_validation':value.startswith('clamp(')}
        scales[name]=styles
    return {'schema_version':1,'status':'source-handoff-not-live-verified',
            'root_font_px_assumption':16,'font_profiles':profiles,'scale_styles':scales,
            'heading_treatments':data['headings'],'subheading_treatments':data['subheadings']}
