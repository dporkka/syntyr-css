#!/usr/bin/env python3
"""Build six native static fixtures and run an explicit browser/theme matrix.

Maintainer-only. Requires an existing Astro dependency installation and
Playwright/browser installation; never installs packages or browsers.
Outputs must use a new directory so prior evidence is not overwritten.
"""
import argparse
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
THEMES = ("studio", "noir")
ENGINES = ("chromium", "firefox", "webkit")


def resolve_executable(value):
    # Bare executable names retain PATH lookup; explicit paths belong to the
    # caller's working directory, not a generated fixture's directory.
    if os.sep in value or (os.altsep and os.altsep in value):
        return str(Path(value).expanduser().resolve())
    return value


def run(command, log, *, env=None, cwd=ROOT):
    with log.open("x", encoding="utf-8") as stream:
        result = subprocess.run(command, cwd=cwd, env=env, stdout=stream,
                                stderr=subprocess.STDOUT, check=False)
    if result.returncode:
        print(f"FAIL {log.name}: exit {result.returncode}", flush=True)
    return result.returncode == 0


def qualify(output, hugo, zola, browsers):
    output.mkdir()
    py = sys.executable
    scripts = ROOT / "scripts"
    failed = []
    for theme in THEMES:
        print(f"Building native {theme} fixtures", flush=True)
        astro = output / f"astro-{theme}"
        hugo_out = output / f"hugo-{theme}"
        zola_source = output / f"zola-{theme}"
        zola_out = zola_source / "public"
        env = {**os.environ, "SYNTYR_EDITORIAL_THEME": theme, "HUGO_PARAMS_THEME": theme}
        build_steps = [
            (["npm", "run", "build", "--prefix", "examples/astro", "--", "--outDir", str(astro)],
             f"astro-{theme}-build.log", ROOT),
            ([py, str(scripts / "build_hugo_cms_starter.py"), "--hugo", hugo,
              "--preset", "documentation", "--output", str(hugo_out)], f"hugo-{theme}-build.log", ROOT),
            ([py, str(scripts / "export_zola_starter.py"), "--theme", theme,
              "--output", str(zola_source)], f"zola-{theme}-export.log", ROOT),
            ([zola, "build"], f"zola-{theme}-build.log", zola_source),
        ]
        for command, name, cwd in build_steps:
            if not run(command, output / name, env=env, cwd=cwd):
                return 1
        for label, path in (("astro", astro), ("hugo", hugo_out), ("zola", zola_out)):
            command = [py, str(scripts / "verify_static_generators.py"), str(path),
                       "--base-path", f"/syntyr-{label}/"]
            if label == "zola":
                command += ["--site-origin", "https://example.com"]
            if not run(command, output / f"{label}-{theme}-verify.log", env=env):
                return 1
        for engine in browsers:
            browser_env = {**env, "SYNTYR_EDITORIAL_BROWSER": engine}
            # Optional cached executable override per engine. No browser installation.
            override = os.environ.get(f"SYNTYR_{engine.upper()}_EXECUTABLE")
            if override:
                browser_env["SYNTYR_EDITORIAL_EXECUTABLE"] = override
            else:
                browser_env.pop("SYNTYR_EDITORIAL_EXECUTABLE", None)
            command = ["node", str(ROOT / "tests/static_editorial_browser.cjs"),
                       str(astro), str(hugo_out), str(zola_out)]
            label = f"{engine}-{theme}"
            if run(command, output / f"{label}.log", env=browser_env):
                print(f"PASS {label}", flush=True)
            else:
                failed.append(label)
    print(f"Completed {2 * len(browsers) - len(failed)}/{2 * len(browsers)} requested browser/theme runs", flush=True)
    if failed:
        print("Failed or blocked: " + ", ".join(failed), flush=True)
    return int(bool(failed))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path, help="New evidence directory")
    parser.add_argument("--hugo", default="hugo")
    parser.add_argument("--zola", default="zola")
    parser.add_argument("--browsers", nargs="+", choices=ENGINES, default=ENGINES)
    args = parser.parse_args()
    if len(set(args.browsers)) != len(args.browsers):
        parser.error("Duplicate browser")
    # Resolve only existing parent: mkdir refuses any existing leaf/symlink.
    path = args.output.expanduser().absolute()
    path = path.parent.resolve() / path.name
    if path.exists() or path.is_symlink():
        parser.error("Output already exists")
    raise SystemExit(qualify(path, resolve_executable(args.hugo), resolve_executable(args.zola), args.browsers))
