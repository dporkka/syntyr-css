"""Opt-in, stdlib-only planner for the local Syntyr copy-owned registry.

No network, package manager, script execution or mutations in plan mode.
Only the checked-in prerelease registry matching VERSION is supported.
"""
from __future__ import annotations

import argparse
import errno
import hashlib
import json
import os
import tempfile
from contextlib import contextmanager
from pathlib import Path
import re

if __package__:
    from .build_shadcn_registry import ROOT, OUTPUT, DEFAULT_REGISTRY_URL, SSR_HOSTS, SSR_RECIPES, ssr_targets
else:
    from build_shadcn_registry import ROOT, OUTPUT, DEFAULT_REGISTRY_URL, SSR_HOSTS, SSR_RECIPES, ssr_targets


LOCKFILE = "syntyr.lock.json"
ITEM_NAME = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*\Z")
SHA256 = re.compile(r"[0-9a-f]{64}\Z")


class RegistryError(ValueError):
    """Invalid registry data, unsafe target, or existing-file conflict."""


def _digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _safe_destination(project: Path, target: str) -> Path:
    if not isinstance(target, str) or not target.startswith("~/syntyr/"):
        raise RegistryError("Registry target outside ~/syntyr/")
    relative = target[2:]
    parts = Path(relative).parts
    if not parts or any(part in {".", ".."} for part in parts):
        raise RegistryError("Invalid registry target")
    native = any(target in ssr_targets(name) for name in SSR_RECIPES)
    if not native and not re.fullmatch(r"syntyr/(css|blocks)/[a-z0-9_.-]+|syntyr/assets/gallery-[a-z0-9-]+\.svg|syntyr/LICENSE", relative):
        raise RegistryError("Unknown registry destination: " + relative)
    if project.is_symlink():
        raise RegistryError("Project directory must not be a symlink")
    destination = project / relative
    for parent in (project, *destination.parents):
        if parent == project.parent:
            break
        if parent.is_symlink():
            raise RegistryError("Symlinked installation path: " + str(parent))
        if parent.exists() and not parent.is_dir():
            raise RegistryError("Non-directory installation ancestor: " + str(parent))
    if destination.is_symlink():
        raise RegistryError("Symlinked installation target: " + relative)
    return destination


def plan_install(name: str, project: Path, registry_root: Path = OUTPUT, *, host: str = "html") -> dict:
    """Resolve explicit CSS dependencies, validate hashes and preview all writes."""
    if not isinstance(name, str) or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name):
        raise RegistryError("Invalid item name")
    if host not in {"html", *SSR_HOSTS}:
        raise RegistryError("Unsupported local registry host")
    project = Path(project).absolute()
    version = (ROOT / "VERSION").read_text(encoding="utf-8").strip()
    registry_root = Path(registry_root)
    collected: dict[str, str] = {}
    visiting: set[str] = set()
    visited: set[str] = set()

    def visit(item_name: str) -> None:
        if item_name in visited:
            return
        if item_name in visiting:
            raise RegistryError("Cyclic registry dependency")
        visiting.add(item_name)
        file = registry_root / "r" / (item_name + ".json")
        try:
            obj = json.loads(file.read_text(encoding="utf-8"))
        except (OSError, ValueError) as error:
            raise RegistryError("Missing or unreadable registry item: " + item_name) from error
        if not isinstance(obj, dict):
            raise RegistryError("Expected registry item object: " + item_name)
        if obj.get("name") != item_name or obj.get("type") != "registry:item":
            raise RegistryError("Unexpected registry item identity")
        meta = obj.get("meta", {})
        if not isinstance(meta, dict):
            raise RegistryError("Expected registry item metadata object: " + item_name)
        if meta.get("syntyrVersion") != version or meta.get("runtimeJavaScript") is not False:
            raise RegistryError("Incompatible item version or runtime")
        native_recipe = SSR_RECIPES.get(item_name)
        if native_recipe:
            if host != native_recipe[0] or meta.get("framework") != native_recipe[0]:
                raise RegistryError("Native recipe requires its explicit matching host")
            _, fmt, lifecycle, bridge, _, _ = native_recipe
            if (meta.get("source") != "MIT source candidate" or
                    meta.get("qualification") != "source-recipe" or
                    meta.get("templateFormat") != fmt or meta.get("lifecycle") != lifecycle or
                    meta.get("requiresExistingHost") is not True):
                raise RegistryError("Invalid native recipe metadata")
            expected_deps = [DEFAULT_REGISTRY_URL + "/core.json"]
            if bridge:
                expected_deps.append(DEFAULT_REGISTRY_URL + "/server.json")
            if obj.get("registryDependencies") != expected_deps:
                raise RegistryError("Unexpected native recipe dependencies")
        elif meta.get("requiresExistingHost"):
            raise RegistryError("Unknown native recipe")
        if obj.get("dependencies") != []:
            raise RegistryError("Runtime dependencies are not supported")
        dependencies = obj.get("registryDependencies", [])
        if not isinstance(dependencies, list):
            raise RegistryError("Expected registry dependency list: " + item_name)
        for dep in dependencies:
            prefix = DEFAULT_REGISTRY_URL + "/"
            if not isinstance(dep, str) or not dep.startswith(prefix) or not dep.endswith(".json"):
                raise RegistryError("Untrusted registry dependency URL")
            child = dep[len(prefix):-5]
            if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", child):
                raise RegistryError("Invalid dependency item name")
            visit(child)
        hashes = meta.get("fileDigests")
        if not isinstance(hashes, dict):
            raise RegistryError("Missing content digests")
        files = obj.get("files")
        if not isinstance(files, list) or not files:
            raise RegistryError("Missing item files")
        for entry in files:
            if not isinstance(entry, dict) or entry.get("type") != "registry:file":
                raise RegistryError("Unexpected file entry")
            target, content = entry.get("target"), entry.get("content")
            if isinstance(target, str) and target.startswith("~/syntyr/server/"):
                if not native_recipe or ssr_targets(item_name).get(target) != entry.get("path"):
                    raise RegistryError("Unrecognized native recipe target")
            elif native_recipe and target != "~/syntyr/LICENSE":
                raise RegistryError("Unexpected native recipe destination")
            if not isinstance(content, str):
                raise RegistryError("Missing file content")
            if native_recipe:
                source = ROOT / ("LICENSE" if target == "~/syntyr/LICENSE" else ssr_targets(item_name)[target])
                if source.is_symlink() or not source.is_file() or not source.resolve().is_relative_to(ROOT):
                    raise RegistryError("Unsafe canonical native source")
                if content != source.read_text(encoding="utf-8"):
                    raise RegistryError("Native recipe differs from the canonical checkout")
            dest = _safe_destination(project, target)
            relative = dest.relative_to(project).as_posix()
            expected_hash = hashlib.sha256(content.encode("utf-8")).hexdigest()
            if hashes.get(target) != expected_hash:
                raise RegistryError("File digest mismatch: " + relative)
            old = collected.get(relative)
            if old is not None and old != content:
                raise RegistryError("Conflicting registry assets: " + relative)
            collected[relative] = content
        if native_recipe:
            expected = set(ssr_targets(item_name)) | {"~/syntyr/LICENSE"}
            if {entry.get("target") for entry in files} != expected or len(files) != len(expected):
                raise RegistryError("Missing or duplicate native recipe source")
        visiting.remove(item_name)
        visited.add(item_name)

    visit(name)
    files = []
    for relative, content in collected.items():
        target = _safe_destination(project, "~/" + relative)
        status = "create"
        if target.exists():
            if not target.is_file():
                raise RegistryError("Non-file registry destination: " + relative)
            status = "identical" if target.read_bytes() == content.encode("utf-8") else "conflict"
        files.append({"path": relative, "status": status,
                      "sha256": hashlib.sha256(content.encode("utf-8")).hexdigest(),
                      "bytes": len(content.encode("utf-8")), "_content": content})
    return {"item": name, "version": version, "project": str(project), "files": files}


def _read_lock(project: Path) -> tuple[dict | None, bytes | None]:
    if not project.is_dir() or project.is_symlink():
        raise RegistryError("Installation project must be an existing real directory")
    path = project / LOCKFILE
    if path.is_symlink():
        raise RegistryError("Symlinked Syntyr lockfile")
    if not path.exists():
        return None, None
    if not path.is_file():
        raise RegistryError("Non-file Syntyr lockfile")
    original = path.read_bytes()
    try:
        data = json.loads(original)
    except (ValueError, UnicodeError) as exc:
        raise RegistryError("Invalid Syntyr lockfile; refusing to overwrite") from exc
    if not isinstance(data, dict) or data.get("schema") != 1:
        raise RegistryError("Unsupported Syntyr lockfile schema")
    if not isinstance(data.get("version"), str):
        raise RegistryError("Invalid Syntyr lockfile version")
    if not isinstance(data.get("files"), dict) or not isinstance(data.get("items"), list):
        raise RegistryError("Invalid Syntyr lockfile contents")
    for relative, digest in data["files"].items():
        if not isinstance(relative, str) or not isinstance(digest, str) or not SHA256.fullmatch(digest):
            raise RegistryError("Invalid Syntyr lockfile digest")
        _safe_destination(project, "~/" + relative)
    if any(not isinstance(item, str) or not ITEM_NAME.fullmatch(item) for item in data["items"]):
        raise RegistryError("Invalid Syntyr lockfile item")
    return data, original


def verify_install(project: Path) -> list[dict]:
    """Diagnose installed-file drift without mutating the consumer project."""
    project = Path(project).absolute()
    lock, _ = _read_lock(project)
    if lock is None:
        raise RegistryError("No syntyr.lock.json found; install a registry item first")
    results = []
    current_version = (ROOT / "VERSION").read_text(encoding="utf-8").strip()
    if lock["version"] != current_version:
        results.append({"code": "version-mismatch", "path": LOCKFILE,
                        "severity": "error", "message": "Lockfile was created by a different Syntyr version"})
    for relative, expected in sorted(lock["files"].items()):
        target = _safe_destination(project, "~/" + relative)
        if not target.exists() or not target.is_file():
            code, message = "missing-file", "Installed Syntyr file is missing"
        elif _digest(target.read_bytes()) != expected:
            code, message = "modified-file", "Installed Syntyr file differs from lockfile"
        else:
            continue
        results.append({"code": code, "path": relative, "severity": "error", "message": message})
    return results


def _write_lock(project: Path, content: bytes, previous: bytes | None) -> None:
    """Stage lock bytes then atomically publish if no external change is observed."""
    lockfile = project / LOCKFILE
    candidate = None
    try:
        with tempfile.NamedTemporaryFile(mode="wb", prefix=".syntyr-lock-",
                                         suffix=".tmp", dir=project, delete=False) as stream:
            candidate = Path(stream.name)
            stream.write(content)
        if lockfile.is_symlink():
            raise RegistryError("Symlinked Syntyr lockfile")
        if previous is None:
            try:
                os.link(candidate, lockfile)
            except FileExistsError as exc:
                raise RegistryError("Lockfile concurrently created") from exc
        else:
            if not lockfile.is_file() or lockfile.read_bytes() != previous:
                raise RegistryError("Lockfile changed since preflight")
            os.replace(candidate, lockfile)
            candidate = None
    finally:
        if candidate is not None:
            # Publication via link/replace is the commit point. Failure to
            # remove a staging name must not unwind the committed assets.
            try:
                candidate.unlink(missing_ok=True)
            except OSError:
                pass  # a leftover staging name requires manual cleanup


def _apply_install(plan: dict, project: Path) -> None:
    """Publish complete files without overwrites; retain them for retry on failure."""
    project = Path(project).absolute()
    if plan.get("project") != str(project):
        raise RegistryError("Installation target does not match the reviewed plan")
    if not project.is_dir() or project.is_symlink():
        raise RegistryError("Installation project must be an existing real directory")
    if plan.get("version") != (ROOT / "VERSION").read_text(encoding="utf-8").strip():
        raise RegistryError("Install plan version mismatch")
    if not isinstance(plan.get("item"), str) or not ITEM_NAME.fullmatch(plan["item"]):
        raise RegistryError("Invalid install plan item")
    existing, prior_bytes = _read_lock(project)
    if existing is not None and existing["version"] != plan["version"]:
        raise RegistryError("Existing lockfile tracks another Syntyr version")
    if existing is not None and verify_install(project):
        raise RegistryError("Existing Syntyr installation has drift; resolve before adding items")
    planned_bytes = {}
    for entry in plan["files"]:
        relative = entry["path"]
        target = _safe_destination(project, "~/" + relative)
        content = entry["_content"].encode("utf-8")
        if entry["status"] == "conflict" or (target.exists() and (not target.is_file() or target.read_bytes() != content)):
            raise RegistryError("Would overwrite existing file: " + relative)
        if relative in planned_bytes or entry["sha256"] != _digest(content) or entry["bytes"] != len(content):
            raise RegistryError("Install plan content digest mismatch")
        if not target.exists():
            parent = target.parent
            while not parent.exists():
                parent = parent.parent
            if parent.stat().st_dev != project.stat().st_dev:
                raise RegistryError("Cannot publish " + relative + ": hard links require the destination to share the project staging filesystem")
        planned_bytes[relative] = content
    files = dict(existing["files"]) if existing else {}
    files.update({path: _digest(data) for path, data in planned_bytes.items()})
    items = sorted(set((existing["items"] if existing else []) + [plan["item"]]))
    lock_data = {"schema": 1, "version": plan["version"],
                 "items": items, "files": dict(sorted(files.items()))}
    serialized = (json.dumps(lock_data, sort_keys=True, indent=2) + "\n").encode("utf-8")
    # Stage every asset before publishing any destination. A later failure
    # leaves only complete assets; never unlink a consumer path on recovery.
    with tempfile.TemporaryDirectory(prefix=".syntyr-stage-", dir=project) as staging:
        staged = []
        for i, (relative, content) in enumerate(planned_bytes.items()):
            temporary = Path(staging) / f"{i:04d}"
            with temporary.open("xb") as stream:
                count = stream.write(content)
                if count != len(content):
                    raise OSError("Incomplete staging write: " + relative)
            staged.append((relative, temporary, content))
        for relative, temporary, content in staged:
            target = _safe_destination(project, "~/" + relative)
            target.parent.mkdir(parents=True, exist_ok=True)
            target = _safe_destination(project, "~/" + relative)
            if target.exists():
                if not target.is_file() or target.read_bytes() != content:
                    raise RegistryError("Changed during installation: " + relative)
                continue
            try:
                os.link(temporary, target, follow_symlinks=False)
            except FileExistsError as error:
                raise RegistryError("Concurrent installation conflict: " + relative) from error
            except OSError as error:
                if error.errno == errno.EXDEV:
                    raise RegistryError("Cannot publish " + relative + ": hard links require the destination to share the project staging filesystem") from error
                raise
        for relative, expected in files.items():
            target = _safe_destination(project, "~/" + relative)
            if not target.is_file() or _digest(target.read_bytes()) != expected:
                raise RegistryError("Tracked asset changed during installation: " + relative)
    # Private stage cleanup has finished. Publish only after all assets exist.
    _write_lock(project, serialized, prior_bytes)


@contextmanager
def _installation_guard(project: Path):
    if not project.is_dir() or project.is_symlink():
        raise RegistryError("Installation project must be an existing real directory")
    guard = project / ".syntyr-installing"
    try:
        fd = os.open(guard, os.O_CREAT | os.O_EXCL | os.O_WRONLY | getattr(os, "O_NOFOLLOW", 0), 0o600)
    except FileExistsError as exc:
        raise RegistryError("Another install is active or left a recovery guard") from exc
    owned = os.fstat(fd)
    try:
        yield
    finally:
        try:
            current = guard.stat(follow_symlinks=False)
            if (current.st_dev, current.st_ino) == (owned.st_dev, owned.st_ino):
                guard.unlink()
        except FileNotFoundError:
            pass
        finally:
            os.close(fd)


def apply_install(plan: dict, project: Path) -> None:
    """Serialize cooperating installers; publish complete files and retain prior lock on failure."""
    project = Path(project).absolute()
    with _installation_guard(project):
        _apply_install(plan, project)


def main() -> int:
    parser = argparse.ArgumentParser(description="Plan, install, or verify a local Syntyr registry item", epilog="Apply requires hard-link support and destinations on the project staging filesystem. Retry identical complete assets; never remove a live installer guard.")
    parser.add_argument("item", help="Name from registry/registry.json")
    parser.add_argument("--project", type=Path, required=True)
    parser.add_argument("--host", choices=sorted({"html", *SSR_HOSTS}), default="html")
    action = parser.add_mutually_exclusive_group()
    action.add_argument("--apply", action="store_true",
                        help="Opt in to creating missing assets; never overwrites")
    action.add_argument("--verify", action="store_true",
                        help="Exit nonzero if any expected installed file is missing or modified")
    parser.add_argument("--json", action="store_true",
                        help="Output machine-readable paths, digests, and statuses (never source)")
    args = parser.parse_args()
    try:
        plan = plan_install(args.item, args.project, host=args.host)
        if args.apply:
            apply_install(plan, args.project)
            plan = plan_install(args.item, args.project, host=args.host)
        verified = all(entry["status"] == "identical" for entry in plan["files"])
        if args.json:
            print(json.dumps({
                "item": plan["item"], "version": plan["version"],
                "project": plan["project"],
                "verified": verified,
                "canApply": all(entry["status"] != "conflict" for entry in plan["files"]),
                "applied": args.apply,
                "files": [
                    {key: entry[key] for key in ("path", "status", "sha256", "bytes")}
                    for entry in plan["files"]
                ],
            }, indent=2))
        else:
            for entry in plan["files"]:
                print(f"{entry['status']:9} {entry['path']} ({entry['bytes']} bytes, sha256:{entry['sha256'][:12]})")
            print(f"Syntyr {plan['version']} / {len(plan['files'])} files")
            if args.apply:
                print("Installed; existing identical files untouched")
            elif args.verify:
                print("Verified" if verified else "Verification failed: missing or modified assets")
            else:
                print("Dry run only. Pass --apply to copy missing files.")
        return 0 if not args.verify or verified else 1
    except (RegistryError, OSError) as error:
        parser.exit(2, f"Registry installation rejected: {error}\n")


if __name__ == "__main__":
    raise SystemExit(main())
