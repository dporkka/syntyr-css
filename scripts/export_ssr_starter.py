#!/usr/bin/env python3
"""Export one reviewed public native SSR fixture as an offline reproducible ZIP.

No discovery of untracked files, no credentials, no third-party runtime or
premium source. The host installs its own pinned dependencies.
"""
from __future__ import annotations
import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import stat
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
HOSTS = {'django': {'fixture': ('.gitignore',
                        'README.md',
                        'browser.py',
                        'prepare.sh',
                        'requirements.txt',
                        'settings.py',
                        'test_native.py',
                        'urls.py'),
            'source': ('examples/server-rendered/django/views.py',
                       'examples/server-rendered/django/templates/projects.html',
                       'examples/server-rendered/django/templates/button.html')},
 'laravel': {'fixture': ('.gitignore',
                         'README.md',
                         'app/Livewire/Campaign.php',
                         'bootstrap/app.php',
                         'composer.json',
                         'composer.lock',
                         'phpunit.xml',
                         'prepare.sh',
                         'public/index.php',
                         'qualify.sh',
                         'resources/views/fixture.blade.php',
                         'resources/views/livewire-page.blade.php',
                         'resources/views/livewire/campaign.blade.php',
                         'routes/web.php',
                         'tests/SSRTest.php',
                         'tests/browser.py',
                         'tests/http-acceptance.sh'),
             'source': ('examples/server-rendered/livewire.blade.php',
                        'examples/server-rendered/blade/field.blade.php',
                        'examples/server-rendered/blade/button.blade.php')},
 'phoenix': {'fixture': ('.gitignore',
                         'README.md',
                         'config/config.exs',
                         'lib/application.ex',
                         'lib/campaign.ex',
                         'lib/endpoint.ex',
                         'lib/layouts.ex',
                         'lib/router.ex',
                         'mix.exs',
                         'mix.lock',
                         'prepare.sh',
                         'priv/static/assets/fixture.js',
                         'test/browser.py',
                         'test/native_test.exs',
                         'test/test_helper.exs'),
             'source': ('examples/server-rendered/liveview.heex',
                        'examples/server-rendered/liveview_components.ex')},
 'rails': {'fixture': ('.gitignore',
                       'Gemfile',
                       'Gemfile.lock',
                       'README.md',
                       'app/controllers/application_controller.rb',
                       'app/views/layouts/application.html.erb',
                       'config.ru',
                       'config/environment.rb',
                       'prepare.sh',
                       'test/browser.py',
                       'test/native_test.rb'),
           'source': ('examples/rails-hotwire/app/controllers/syntyr_projects_controller.rb',
                      'examples/rails-hotwire/app/views/syntyr_projects/index.html.erb',
                      'examples/server-rendered/rails/button.html.erb')}}

COMMON = ("LICENSE", "dist/syntyr.core.css", "dist/syntyr.server.css")


def read_source(relative: str) -> bytes:
    path = ROOT / relative
    # Reject symlinks at any level, not merely the leaf.
    for parent in (path, *path.parents):
        if parent == ROOT:
            break
        if parent.is_symlink():
            raise ValueError(f"Symlink source rejected: {relative}")
    if not path.is_file():
        raise ValueError(f"Missing reviewed source: {relative}")
    return path.read_bytes()


def build_archive(host: str, reader=read_source) -> bytes:
    if host not in HOSTS:
        raise ValueError("Unknown native SSR framework")
    spec = HOSTS[host]
    files = {
        f"fixture/{name}": reader(f"examples/ssr-fixtures/{host}/{name}")
        for name in spec["fixture"]
    }
    for name in (*COMMON, *spec["source"]):
        files[f"source/{name}"] = reader(name)
    files["README.md"] = (
        f"# Syntyr {host} native SSR starter (source candidate)\n\n"
        "Extract into a new directory. Follow fixture/README.md to install locked host dependencies.\n"
        "Instead of copying a fixture from a checkout, work directly in fixture/ and run its\n"
        "prepare.sh with the absolute path to the sibling source/ directory.\n"
        "The host owns secrets, routing, authorization and runtime setup. Synthetic development\n"
        "fixture only; never expose its development server publicly. No dependencies are bundled.\n"
        "The manifest lists SHA256 digests for every payload file; it is not a signature.\n"
    ).encode()
    manifest = {"schema":1, "framework":host, "qualification":"source-candidate",
                "files":{name:hashlib.sha256(data).hexdigest() for name,data in sorted(files.items())}}
    files["manifest.json"] = (json.dumps(manifest,sort_keys=True,indent=2)+"\n").encode()
    # Stored entries avoid compressor-version variation.
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer,"w",compression=zipfile.ZIP_STORED) as archive:
        for name,data in sorted(files.items()):
            entry=zipfile.ZipInfo(name,date_time=(1980,1,1,0,0,0))
            entry.create_system=3
            entry.external_attr=(stat.S_IFREG|0o644)<<16
            archive.writestr(entry,data)
    return buffer.getvalue()


def export_starter(host: str, output: Path) -> Path:
    if host not in HOSTS:
        raise ValueError("Unknown native SSR framework")
    output=Path(output)
    if output.exists() or output.is_symlink():
        raise FileExistsError(output)
    data=build_archive(host)
    # Atomic no-overwrite hard-link publication.
    with tempfile.TemporaryDirectory(prefix=".syntyr-ssr-",dir=output.parent) as temporary:
        staged=Path(temporary)/"starter.zip"
        staged.write_bytes(data)
        os.link(staged,output)
    return output


def main() -> None:
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("host",choices=sorted(HOSTS))
    parser.add_argument("--output",type=Path,required=True)
    args=parser.parse_args()
    try:
        print(export_starter(args.host,args.output))
    except (OSError,ValueError) as error:
        parser.exit(1,f"error: {error}\n")


if __name__=="__main__":
    main()
