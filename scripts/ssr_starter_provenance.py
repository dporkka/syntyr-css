"""Verify a deterministic starter against independently trusted public Git source.

The resulting receipt is unsigned. It is neither a release approval nor an
authentication mechanism for an arbitrary commit supplied by a downloader.
"""
from __future__ import annotations
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess

if __package__:
    from .export_ssr_starter import ROOT, HOSTS, build_archive
    from .freeze_site_release import source_git
    from .release_provenance import git_bytes
else:
    from export_ssr_starter import ROOT, HOSTS, build_archive
    from freeze_site_release import source_git
    from release_provenance import git_bytes

REPOSITORY="https://github.com/dporkka/syntyr-css"


def verify_archive(root: Path, host: str, archive: Path, commit: str) -> dict:
    if host not in HOSTS or not re.fullmatch(r"[0-9a-f]{40}",commit):
        raise ValueError("Expected a known framework and independently trusted full commit SHA")
    try:
        actual=source_git(root,"rev-parse","--verify",commit+"^{commit}").decode().strip()
        if actual!=commit:
            raise ValueError("Expected exact commit, not a tag")
        tree=source_git(root,"rev-parse",commit+"^{tree}").decode().strip()
        version=git_bytes(root,commit,"VERSION").decode().strip()
        expected=build_archive(host,lambda relative:git_bytes(root,commit,relative))
    except subprocess.CalledProcessError as error:
        raise ValueError("Exact reviewed Git source unavailable") from error
    archive=Path(archive)
    if archive.is_symlink() or not archive.is_file():
        raise ValueError("Expected regular archive")
    # Never extract or inflate attacker-controlled members. Exact byte
    # comparison also rejects duplicate paths, extra fields, altered manifest,
    # trailing content, compression bombs and noncanonical metadata.
    with archive.open("rb") as stream:
        observed=stream.read(len(expected)+1)
    if observed!=expected:
        raise ValueError("Starter archive differs from canonical reviewed source")
    return {"schema":"syntyr.ssr-starter-provenance.v1",
            "repository":REPOSITORY,"commit":commit,"tree":tree,
            "version":version,"framework":host,"trust":"unsigned-source-verification",
            "artifact":{"name":archive.name,"bytes":len(observed),
                        "sha256":hashlib.sha256(observed).hexdigest()}}


def main() -> None:
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("host",choices=sorted(HOSTS))
    parser.add_argument("archive",type=Path)
    parser.add_argument("--commit",required=True,help="Independently trusted exact Git commit")
    args=parser.parse_args()
    try:
        print(json.dumps(verify_archive(ROOT,args.host,args.archive,args.commit),sort_keys=True,indent=2))
    except (OSError,ValueError) as error:
        parser.exit(1,f"error: {error}\n")


if __name__=="__main__":
    main()
