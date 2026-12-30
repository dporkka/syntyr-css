#!/usr/bin/env python3
"""Optional read-only Syntyr CLI; CSS consumers need none of this tooling.

Run from a source checkout. Validation commands preserve the canonical
parsers and exit statuses; discovery reads the version-aware catalog.
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from agent_mcp.catalog import CANDIDATE, MAX_RESULTS, PUBLISHED, RELEASES, SyntyrCatalog  # noqa: E402
from scripts import contract_diff, syntyr_agent, syntyr_check, registry_install  # noqa: E402


def _catalog_command(options) -> int:
    try:
        catalog = SyntyrCatalog()
        if options.command == "search":
            report = catalog.search_components(options.query, options.release)
        elif options.name.startswith(("syn-", "--syn-")):
            report = catalog.lookup_api(options.name, options.release)
        else:
            report = catalog.get_component(options.name, options.release)
    except (OSError, ValueError, RuntimeError, KeyError) as exc:
        print(f"syntyr {options.command}: {exc}", file=sys.stderr)
        return 2

    if options.format == "json":
        print(json.dumps(report, indent=2, sort_keys=True))
        return 0
    print(f"SYNTYR {options.command.upper()} — {report['release']} ({report['release_status']})")
    if options.command == "search":
        for item in report["components"]:
            print(f"{item['name']} — {', '.join(item['stylesheets'])}")
        if not report["components"]:
            print("No matching curated components.")
        print(f"At most {MAX_RESULTS} results.")
    elif "component" in report:
        item = report["component"]
        print(f"NAME: {item['name']}")
        print(f"ELEMENTS: {', '.join(item['elements'])}")
        print(f"CLASSES: {', '.join(item['classes'])}")
        print(f"STYLESHEETS: {', '.join(item['stylesheets'])}")
        print(f"NOTES: {item['notes']}")
        if "choose" in item:
            print(f"USE TO: {item['choose']['when']}")
            for option in item["choose"]["instead"]:
                print(f"INSTEAD: {option['use']} — {option['need']}")
    else:
        item = report["entry"]
        print(f"NAME: {item['name']} ({item['kind']})")
        print(f"STYLESHEET: {item['stylesheet']}")
        print(f"DESCRIPTION: {item['description']}")
    if report.get("note"):
        print(report["note"])
    return 0


def _example_command(options) -> int:
    """Inspect or emit the same validated canonical catalog example."""
    try:
        gallery = json.loads((ROOT / "metadata/component-gallery.v1.json").read_text(encoding="utf-8"))
        if gallery["schema_version"] != 1 or gallery["source_version"] != CANDIDATE:
            raise ValueError("Component gallery version needs review")
        matches = [item for item in gallery["examples"] if item["id"] == options.name]
        if len(matches) != 1:
            raise ValueError(f"Unknown or ambiguous catalog example {options.name!r}")
        example = matches[0]
        release = options.release
        if release == PUBLISHED:
            matrix = json.loads((ROOT / "metadata/catalog-release-compatibility.v1.json").read_text(encoding="utf-8"))
            if (matrix["schema_version"] != 1 or matrix["published_release"] != PUBLISHED
                    or matrix["source_candidate"] != gallery["source_version"]):
                raise ValueError("Catalog release matrix version needs review")
            coverage = [row for row in matrix["examples"] if row["id"] == options.name]
            if len(coverage) != 1 or coverage[0]["published_css_covered"] is not True:
                raise ValueError(f"Catalog example {options.name!r} is unavailable for {release}")
            frozen = json.loads((ROOT / "site-releases/manifest.json").read_text(encoding="utf-8"))[PUBLISHED]
            for sheet in example["required_stylesheets"]:
                # Only known frozen names are accepted; never use user paths.
                if sheet not in frozen:
                    raise ValueError(f"Unknown frozen stylesheet: {sheet}")
                content = (ROOT / "site-releases" / PUBLISHED / sheet).read_bytes()
                if hashlib.sha256(content).hexdigest() != frozen[sheet]:
                    raise ValueError(f"Frozen stylesheet digest mismatch: {sheet}")
        result = SyntyrCatalog().validate_markup(example["html"], release, example["required_stylesheets"])
        if any(item["severity"] == "error" for item in result["diagnostics"]):
            raise ValueError(f"Catalog example {options.name!r} failed {release} markup validation")
        note = ("Current source catalog HTML, not a historical release snippet. "
                "Literal markup and declared stylesheet coverage only; host behavior, assets "
                "and browser/accessibility validation remain the consumer's responsibility.")
        report = {
            "source_version": gallery["source_version"],
            "release": release,
            "release_status": result["release_status"],
            "example": example,
            "diagnostics": result["diagnostics"],
            "note": note,
        }
    except (OSError, ValueError, RuntimeError, KeyError, TypeError) as exc:
        print(f"syntyr {options.command}: {exc}", file=sys.stderr)
        return 2
    if options.command == "deps":
        if options.format == "json":
            report.pop("example")
            report.update({
                "id": example["id"],
                "required_stylesheets": example["required_stylesheets"],
                "native_feature_requirements": example["native_feature_requirements"],
            })
            print(json.dumps(report, indent=2, sort_keys=True))
        else:
            print(f"syntyr deps: target CSS {release}; {note}", file=sys.stderr)
            for sheet in example["required_stylesheets"]:
                print(sheet)
    elif options.format == "json":
        print(json.dumps(report, indent=2, sort_keys=True))
    else:
        print(f"syntyr show: target CSS {release}; {note}", file=sys.stderr)
        print(example["html"])
    return 0


def _print(value, output_format="text"):
    if output_format == "json":
        print(json.dumps(value, indent=2, sort_keys=True))
    elif isinstance(value, str):
        print(value)
    else:
        print(json.dumps(value, indent=2, sort_keys=True))


def _list_items(category: str) -> list[dict]:
    manifest = json.loads((registry_install.OUTPUT / "registry.json").read_text(encoding="utf-8"))
    items = []
    for item in manifest["items"]:
        # The shadcn manifest also advertises runtime-dependent items that
        # the local source-only installer deliberately refuses.
        source = json.loads((registry_install.OUTPUT / "r" / (item["name"] + ".json")).read_text(encoding="utf-8"))
        if source.get("meta", {}).get("runtimeJavaScript") is not False:
            continue
        files = item.get("files", [])
        item_category = "server" if any("/server/" in file.get("target", "") for file in files) else "blocks" if any("/blocks/" in file.get("target", "") for file in files) else "css"
        if category != "all" and item_category != category:
            continue
        items.append({
            "name": item["name"],
            "title": item["title"],
            "description": item["description"],
            "category": item_category,
            "dependencies": [
                dep.rsplit("/", 1)[-1].removesuffix(".json")
                for dep in item.get("registryDependencies", [])
            ],
        })
    return sorted(items, key=lambda item: item["name"])


def main(argv=None) -> int:
    args = list(sys.argv[1:] if argv is None else argv)
    delegates = {
        "check": (syntyr_check.main, [], "Validate literal HTML (source contract by default)"),
        "doctor": (syntyr_check.main, ["--doctor"], "Diagnose stylesheet composition and version conflicts"),
        "diff": (contract_diff.main, [], "Compare two public CSS contracts"),
        "info": (syntyr_agent.main, ["info"], "Inspect a pinned consumer installation"),
        "project-check": (syntyr_agent.main, ["check"], "Validate a pinned consumer project"),
    }
    if args and args[0] in delegates:
        handler, prefix, _ = delegates[args[0]]
        return handler([*prefix, *args[1:]])

    parser = argparse.ArgumentParser(prog="syntyr", description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    version = sub.add_parser("version", help="Show source and published release versions")
    version.add_argument("--format", choices=("text", "json"), default="text")
    search = sub.add_parser("search", help="Search the curated release-aware component catalog")
    search.add_argument("query", nargs="?", default="")
    manual = sub.add_parser("man", help="Read a component, selector or token reference")
    manual.add_argument("name", help="Component name, class or token (use -- before --syn-* tokens)")
    show = sub.add_parser("show", help="Emit a canonical HTML example by catalog ID")
    show.add_argument("name", help="Exact example ID from metadata/component-gallery.v1.json")
    show.add_argument("--release", choices=RELEASES, default=PUBLISHED)
    show.add_argument("--format", choices=("html", "json"), default="html")
    deps = sub.add_parser("deps", help="Inspect ordered CSS and native feature requirements of an example")
    deps.add_argument("name", help="Exact example ID from metadata/component-gallery.v1.json")
    deps.add_argument("--release", choices=RELEASES, default=PUBLISHED)
    deps.add_argument("--format", choices=("text", "json"), default="text")
    for command in (search, manual):
        command.add_argument("--release", choices=RELEASES, default=PUBLISHED)
        command.add_argument("--format", choices=("text", "json"), default="text")
    for name, (_, _, help_text) in delegates.items():
        sub.add_parser(name, help=help_text)
    listed = sub.add_parser("list", help="Discover available copy-owned items")
    listed.add_argument("--category", choices=("all", "css", "blocks", "server"), default="all")
    listed.add_argument("--format", choices=("text", "json"), default="text")

    add = sub.add_parser("add", help="Preview an offline installation; --apply writes new files")
    add.add_argument("item")
    add.add_argument("--project", type=Path, default=Path("."))
    add.add_argument("--host", choices=sorted({"html", *registry_install.SSR_HOSTS}), default="html")
    add.add_argument("--apply", action="store_true")
    add.add_argument("--format", choices=("text", "json"), default="text")

    verify = sub.add_parser("verify", help="Check installed files against syntyr.lock.json")
    verify.add_argument("--project", type=Path, default=Path("."))
    verify.add_argument("--format", choices=("text", "json"), default="text")

    options = parser.parse_args(args)
    try:
        if options.command == "list":
            items = _list_items(options.category)
            if options.format == "json":
                _print(items, options.format)
            else:
                for item in items:
                    deps = ",".join(item["dependencies"]) or "none"
                    print(f"{item['name']:28} {item['category']:7} CSS: {deps}  {item['description']}")
            return 0
        if options.command == "add":
            plan = registry_install.plan_install(options.item, options.project, host=options.host)
            if options.apply:
                registry_install.apply_install(plan, options.project)
            published = {key: value for key, value in plan.items() if key != "files"}
            published["files"] = [{key: value for key, value in entry.items() if key != "_content"}
                                  for entry in plan["files"]]
            published["applied"] = options.apply
            if options.format == "json":
                _print(published, options.format)
            else:
                for entry in published["files"]:
                    print(f"{entry['status']:9} {entry['path']}")
                if options.apply:
                    print("Installed with integrity lockfile; existing content was not overwritten.")
                else:
                    print("Dry run only; pass --apply to create missing files.")
            return 0
        if options.command == "verify":
            diagnostics = registry_install.verify_install(options.project)
            report = {"status": "error" if diagnostics else "ok", "diagnostics": diagnostics}
            if options.format == "json":
                _print(report, options.format)
            else:
                for item in diagnostics:
                    print(f"{item['path']}: {item['code']}: {item['message']}")
                if not diagnostics:
                    print("OK: installed Syntyr files match syntyr.lock.json")
            return 1 if diagnostics else 0
    except (registry_install.RegistryError, OSError, ValueError, KeyError) as exc:
        print(f"syntyr {options.command}: {exc}", file=sys.stderr)
        return 2
    if options.command in ("show", "deps"):
        return _example_command(options)
    if options.command in ("search", "man"):
        return _catalog_command(options)
    if options.command == "version":
        try:
            source = (ROOT / "VERSION").read_text(encoding="utf-8").strip()
        except (OSError, UnicodeError) as exc:
            print(f"syntyr version: {exc}", file=sys.stderr)
            return 2
        if options.format == "json":
            print(json.dumps({"source_version": source, "published_version": PUBLISHED},
                             sort_keys=True))
        else:
            print(f"Source: {source}\nPublished: {PUBLISHED}")
        return 0
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
