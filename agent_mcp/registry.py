"""Candidate-only discovery projection of the existing MIT shadcn registry.

No remote fetch, arbitrary path, private catalog, installation or source payload
is exposed. The generator is the authority; this is not a second inventory.
"""
from __future__ import annotations

import json
from pathlib import Path
import re
from scripts.build_shadcn_registry import DEFAULT_REGISTRY_URL, SSR_HOSTS, generate
from .catalog import CANDIDATE, CatalogError, MAX_RESULTS, ROOT


def _items(root: Path, release: str) -> dict:
    if release != CANDIDATE:
        raise CatalogError("Registry discovery is available only for the explicit source candidate")
    if root.resolve() != ROOT.resolve():
        raise CatalogError("Registry discovery requires the canonical public source checkout")
    generated = generate()
    index = json.loads(generated["registry.json"])
    result = {}
    for item in index["items"]:
        name = item["name"]
        payload = json.loads(generated[f"r/{name}.json"])
        meta = payload["meta"]
        if meta["source"] != "MIT source candidate" or meta["syntyrVersion"] != release:
            raise CatalogError("Registry licensing or version mismatch")
        deps = []
        for url in item["registryDependencies"]:
            prefix = DEFAULT_REGISTRY_URL + "/"
            if not url.startswith(prefix) or not url.endswith(".json"):
                raise CatalogError("Untrusted registry dependency")
            dep = url[len(prefix):-5]
            if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", dep):
                raise CatalogError("Invalid dependency identity")
            deps.append(dep)
        result[name] = {
            "id": name, "title": item["title"], "description": item["description"],
            "formats": sorted({Path(f["path"]).suffix[1:] for f in item["files"]
                               if f["path"] != "LICENSE"}),
            "dependencies": deps,
            "host": meta.get("framework", "html"),
            **({"template_format": meta["templateFormat"], "lifecycle": meta["lifecycle"],
                "qualification": meta["qualification"]} if meta.get("requiresExistingHost") else {}),
            "runtime_javascript": meta["runtimeJavaScript"],
            "registry_path": f"registry/r/{name}.json",
            "file_digests": meta["fileDigests"],
        }
    return result


def _base(release: str) -> dict:
    return {"schema_version": 1, "release": release,
            "release_status": "unreleased_candidate", "license": "MIT",
            "visibility": "public",
            "note": "Local source candidate metadata only; not proof of publication or installation."}


def search(root: Path, query: str, release: str, offset: int = 0) -> dict:
    if type(offset) is not int or offset < 0 or len(query) > 200:
        raise CatalogError("Invalid search offset or query")
    term = query.strip().casefold()
    items = [i for i in _items(root, release).values() if term in
             " ".join((i["id"], i["title"], i["description"], *i["formats"], i["host"], i.get("template_format", ""))).casefold()]
    page = items[offset:offset + MAX_RESULTS]
    return {**_base(release), "items": page, "total": len(items),
            "next_offset": offset + MAX_RESULTS if offset + MAX_RESULTS < len(items) else None}


def resolve(root: Path, name: str, release: str, host: str = "html") -> dict:
    if host not in {"html", "react", *SSR_HOSTS}:
        raise CatalogError("Unsupported host; choose html, react or a documented SSR host")
    items = _items(root, release)
    ordered = []
    visiting = set()
    visited = set()

    def visit(ident):
        if ident in visited:
            return
        if ident in visiting:
            raise CatalogError("Cyclic registry dependency")
        item = items.get(ident)
        if item is None:
            raise CatalogError("Unknown public registry item")
        if item["host"] != "html" and host != item["host"]:
            raise CatalogError("Registry item requires its explicit matching host: " + item["host"])
        visiting.add(ident)
        for dep in item["dependencies"]:
            visit(dep)
        visiting.remove(ident)
        visited.add(ident)
        ordered.append(ident)

    visit(name)
    return {**_base(release), "order": ordered, "items": [items[i] for i in ordered]}
