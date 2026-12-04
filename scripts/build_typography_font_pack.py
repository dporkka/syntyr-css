"""Build an optional self-hosted font ZIP from a locally supplied pinned upstream tarball.

No network, package install, font modification or implicit redistribution by the core.
The original upstream CSS, font files and full license remain byte-identical.
"""
from pathlib import Path
import argparse
import base64
import hashlib
import io
import json
import re
import subprocess
import tarfile
import tempfile
import zipfile

SOURCES={
    'inter':{'version':'5.2.8','license':'OFL-1.1','family':'Inter Variable',
             'source':'https://registry.npmjs.org/@fontsource-variable/inter/-/inter-5.2.8.tgz',
             'integrity':'sha512-kOfP2D+ykbcX/P3IFnokOhVRNoTozo5/JxhAIVYLpea/UBmCQ/YWPBfWIDuBImXX/15KH+eKh4xpEUyS2sQQGQ==',
             'styles':['index.css','wght-italic.css']},
    'manrope':{'version':'5.2.8','license':'OFL-1.1','family':'Manrope Variable',
             'source':'https://registry.npmjs.org/@fontsource-variable/manrope/-/manrope-5.2.8.tgz',
             'integrity':'sha512-nc9lOuCRz73UHnovDE2bwXUdghE2SEOc7Aii0qGe3CLyE03W1a7VnY5Z6euRiapiKbCkGS+eXbY3s/kvWeGeSw==',
             'styles':['index.css']},
}
SAMPLES={'english':'Readable typography','portuguese':'A experiência começa com clareza.',
         'greek':'Σαφής σχεδιασμός','cyrillic':'Читаемый текст','vietnamese':'Tiếng Việt',
         'arabic':'تصميم واضح','chinese':'清晰易读的设计'}

def verify_archive(data,source):
    if len(data)>8*1024*1024:
        raise ValueError('Font archive exceeds limit')
    digest='sha512-'+base64.b64encode(hashlib.sha512(data).digest()).decode()
    if digest!=source['integrity']:
        raise ValueError('Upstream SHA512 integrity mismatch')

def pack_files(name,data):
    source=SOURCES[name]
    verify_archive(data,source)
    files={}
    with tarfile.open(fileobj=io.BytesIO(data),mode='r:gz') as archive:
        def read(path,limit):
            member=archive.getmember('package/'+path)
            if not member.isfile() or member.size>limit:
                raise ValueError('Unsafe font archive entry: '+path)
            return archive.extractfile(member).read()
        license=read('LICENSE',20000)
        if b'SIL OPEN FONT LICENSE Version 1.1' not in license or b'Copyright' not in license:
            raise ValueError('Missing original OFL copyright or license')
        files['LICENSE']=license
        meta=json.loads(read('package.json',100000))
        if meta['name']!='@fontsource-variable/'+name or meta['version']!=source['version'] or meta['license']!=source['license']:
            raise ValueError('Upstream package identity mismatch')
        for filename in source['styles']:
            raw=read(filename,100000)
            css=raw.decode()
            if '@import' in css or not css.count('@font-face') or 'font-display: swap' not in css:
                raise ValueError('Unsupported font stylesheet')
            refs=re.findall(r'url\(\./(files/[a-z0-9-]+\.woff2)\)',css)
            if len(refs)!=css.count('url(') or not refs:
                raise ValueError('Non-local or missing WOFF2 reference')
            files[filename]=raw
            for path in refs:
                b=read(path,2*1024*1024)
                if b[:4]!=b'wOF2':
                    raise ValueError('Invalid WOFF2 magic')
                files[path]=b
    provenance={'schema_version':1,'package':'@fontsource-variable/'+name,**source,
                'files':{k:hashlib.sha256(v).hexdigest() for k,v in sorted(files.items())}}
    files['provenance.json']=(json.dumps(provenance,indent=2)+'\n').encode()
    return files

def charset_points(text):
    points=set()
    for word in text.split():
        if not re.fullmatch(r'[0-9a-fA-F]+(?:-[0-9a-fA-F]+)?',word):
            raise ValueError('Unexpected charset range')
        lo,*hi=word.split('-')
        a,b=int(lo,16),int(hi[0],16) if hi else int(lo,16)
        if a>b or b>0x10ffff:
            raise ValueError('Invalid Unicode range')
        points.update(range(a,b+1))
    return points

def glyph_report(files):
    # fc-query reads actual cmap tables, not CSS declarations or font fallback.
    points=set()
    with tempfile.TemporaryDirectory() as directory:
        for name,data in files.items():
            if not name.endswith('-normal.woff2'):
                continue
            path=Path(directory)/Path(name).name
            path.write_bytes(data)
            raw=subprocess.check_output(['fc-query','--format','%{charset}\\n',str(path)],text=True)
            points.update(charset_points(raw))
    return {name:{'sample':text,'missing_codepoints':[f'U+{ord(c):04X}' for c in sorted(set(text)) if ord(c) not in points and not c.isspace()]}
            for name,text in SAMPLES.items()}

def write_zip(output,files):
    with zipfile.ZipFile(output,'x') as archive:
        for name,data in sorted(files.items()):
            info=zipfile.ZipInfo(name,(1980,1,1,0,0,0))
            info.compress_type=zipfile.ZIP_DEFLATED
            info.external_attr=0o100644<<16
            archive.writestr(info,data)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('family',choices=SOURCES)
    parser.add_argument('archive',type=Path)
    parser.add_argument('output',type=Path)
    parser.add_argument('--glyph-report',action='store_true')
    args=parser.parse_args()
    if args.archive.stat().st_size>8*1024*1024:
        raise SystemExit('Font archive exceeds limit')
    files=pack_files(args.family,args.archive.read_bytes())
    if args.glyph_report:
        print(json.dumps(glyph_report(files),ensure_ascii=False,indent=2))
    write_zip(args.output,files)

if __name__=='__main__':
    main()
