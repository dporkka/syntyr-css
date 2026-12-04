"""Build a separate deterministic native candidate archive; no release publication.

Reuse #187's deterministic ZIP layout concept, but compile the canonical Go
tool and include the actual linked modules' notices. No Python runtime needed.
"""
from __future__ import annotations
import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import subprocess
import tempfile
from zipfile import ZipFile, ZipInfo, ZIP_STORED

ROOT = Path(__file__).resolve().parents[1]
TOOL = ROOT / "tools/html-inspector"
TARGETS = ("linux/amd64", "linux/arm64", "darwin/amd64", "darwin/arm64", "windows/amd64", "windows/arm64")


def write_archive(output, files, metadata):
    output = Path(output)
    if not output.parent.is_dir():
        raise ValueError("Output parent must already exist")
    if output.exists() or output.is_symlink():
        raise FileExistsError(output)
    records = {}
    for name, (content, mode) in files.items():
        path = PurePosixPath(name)
        if (not name or name == "manifest.json" or path.is_absolute() or ".." in path.parts
                or path.as_posix() != name or "\\" in name or mode not in (0o644, 0o755)):
            raise ValueError("Invalid archive member: " + name)
        records[name] = {"sha256": hashlib.sha256(content).hexdigest(), "bytes": len(content),
                         "mode": format(mode, "04o")}
    manifest = json.dumps({**metadata, "files": records}, sort_keys=True, indent=2).encode() + b"\n"
    members = {**files, "manifest.json": (manifest, 0o644)}
    with tempfile.TemporaryDirectory(prefix=".syntyr-package-", dir=output.parent) as tmp:
        staged = Path(tmp) / "archive.zip"
        with ZipFile(staged, "x", compression=ZIP_STORED) as archive:
            for name, (content, mode) in sorted(members.items()):
                info = ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
                info.create_system = 3
                info.external_attr = (0o100000 | mode) << 16
                archive.writestr(info, content)
        os.link(staged, output)  # publish complete archive without clobber


def build_package(target, output):
    if target not in TARGETS:
        raise ValueError("Unsupported target")
    output = Path(output).absolute()
    if output.exists() or output.is_symlink() or not output.parent.is_dir():
        raise ValueError("Use a new output in an existing directory")
    from benchmarks.native.build_distribution import generate, DEST
    if {p.name:p.read_bytes() for p in DEST.glob("*.json")} != generate():
        raise ValueError("Embedded metadata drift")
    goos, goarch = target.split("/")
    env = {**os.environ, "GOOS":goos, "GOARCH":goarch, "CGO_ENABLED":"0",
           "GOPROXY":"off", "GOTOOLCHAIN":"local", "GOFLAGS":""}
    def go(*args):
        return subprocess.check_output(["go",*args], cwd=TOOL, env=env, text=True)
    files = {"LICENSE": ((ROOT/"LICENSE").read_bytes(),0o644),
             "README.md": ((TOOL/"README.md").read_bytes(),0o644),
             "licenses/Unicode-LICENSE.txt": ((TOOL/"UNICODE-LICENSE.txt").read_bytes(),0o644)}
    modules = {}
    goroot = Path(go("env","GOROOT").strip())
    for filename in ("LICENSE","PATENTS"):
        files["licenses/Go/"+filename] = ((goroot/filename).read_bytes(),0o644)
    # Enumerate packages actually built for this target, not unused graph modules.
    rows = go("list","-mod=readonly","-deps","-f",
              "{{with .Module}}{{.Path}}|{{.Version}}|{{.Dir}}|{{if .Replace}}replaced{{end}}{{end}}",".")
    for row in sorted(set(rows.splitlines())):
        if not row:
            continue
        name, version, directory, replacement = row.split("|")
        if replacement:
            raise ValueError("Refuse unreviewed module replacement")
        if not version:
            if Path(directory).resolve() != TOOL.resolve():
                raise ValueError("Unexpected local module")
            continue
        if not directory or not (Path(directory)/"LICENSE").is_file():
            raise ValueError("Missing module license: "+name)
        modules[name] = version
        for notice in ("LICENSE","PATENTS","NOTICE","COPYING"):
            file = Path(directory)/notice
            if file.is_file():
                files[f"licenses/{name}/{notice}"] = (file.read_bytes(),0o644)
    executable = "syntyr-native.exe" if goos=="windows" else "syntyr-native"
    with tempfile.TemporaryDirectory(prefix=".syntyr-build-",dir=output.parent) as tmp:
        binary = Path(tmp)/executable
        go("build","-mod=readonly","-trimpath","-buildvcs=false","-p","1","-o",str(binary),".")
        files[executable] = (binary.read_bytes(),0o755)
        metadata = {"schema_version":1,"candidate":(ROOT/"VERSION").read_text().strip(),
                    "release_status":"unreleased_candidate","target":target,
                    "go_version":go("env","GOVERSION").strip(),
                    "modules":modules,"unicode_version":"16.0.0",
                    "limitations":"Offline candidate; runtime qualification is target-specific."}
        write_archive(output,files,metadata)


def main():
    import sys
    if str(ROOT) not in sys.path:
        sys.path.insert(0,str(ROOT))
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--target",choices=TARGETS,required=True)
    parser.add_argument("output",type=Path)
    args=parser.parse_args()
    try:
        build_package(args.target,args.output)
    except (OSError,ValueError,subprocess.SubprocessError) as exc:
        parser.exit(2,f"Cannot package native candidate: {exc}\n")
    print(args.output)

if __name__=="__main__":
    main()
