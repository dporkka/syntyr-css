"""Render one static page and one Markdown guide per public component and block.

Everything is derived from the component gallery, section composer and generated
registry already in the publish allowlist. Previews, install commands, prompts
and source are complete HTML; assets/piece.js only adds copy buttons and a
preview theme picker.
"""
from __future__ import annotations

from html import escape
import json
import posixpath
import re

if __package__:
    from .build_blocks import preview_markup
    from .build_shadcn_registry import CSS_MODULES, DEFAULT_REGISTRY_URL
    from .theme_registry import theme_options
else:
    from build_blocks import preview_markup
    from build_shadcn_registry import CSS_MODULES, DEFAULT_REGISTRY_URL
    from theme_registry import theme_options

GALLERY = {"component": ("Components", "/docs/catalog.html"), "block": ("Blocks", "/docs/blocks.html")}
MODULE_OF = {filename: module for module, filename in CSS_MODULES.items()}
RELATED_LIMIT = 4
# Demo URLs in both galleries are written relative to docs/.
DEMO_URL = re.compile(r'(\s(?:href|src|action)=")([^"]+)"', re.I)
SRCSET = re.compile(r'(\ssrcset=")([^"]+)"', re.I)

CANDIDATE_NOTE = "Unreleased source preview — use the matching candidate styles only. Do not mix with published alpha.4."
PUBLISHED_NOTE = ("Published CSS coverage only — not a behavioral or visual certification. "
                  "The example itself comes from the source candidate.")


WRAP_NOTE = 'Paste the HTML below inside an element with class="syn-root" and data-syn-theme="studio".'


def rebase_demo_urls(html: str) -> str:
    """Keep previewed demo images and links working outside docs/."""
    def rebase(url: str) -> str:
        if re.match(r"#|/|[a-z][a-z0-9+.-]*:", url, re.I):
            return url
        return posixpath.normpath(posixpath.join("/docs", url))

    def rebase_candidates(match: re.Match) -> str:
        # Each candidate is a URL with an optional width or density descriptor.
        candidates = [part.split(None, 1) for part in re.split(r",\s+", match[2].strip())]
        return match[1] + ", ".join(" ".join([rebase(url), *rest]) for url, *rest in candidates) + '"'

    return SRCSET.sub(rebase_candidates, DEMO_URL.sub(lambda m: f'{m[1]}{rebase(m[2])}"', html))


def fenced(text: str, language: str = "") -> str:
    longest = max((len(run) for run in re.findall(r"`+", text)), default=0)
    fence = "`" * max(3, longest + 1)
    return f"{fence}{language}\n{text}\n{fence}"


def related(items: list[dict], index: int) -> list[dict]:
    """The next pieces of the same category, wrapping, so every piece is linked."""
    order = items[index + 1:] + items[:index]
    return [item for item in order if item["category"] == items[index]["category"]][:RELATED_LIMIT]


def registry_writes(files: dict, names: list[str]) -> list[str]:
    """Every file the registry items write, once each, read from the published payloads."""
    return list(dict.fromkeys(
        file["target"].removeprefix("~/")
        for name in names for file in json.loads(files[f"registry/r/{name}.json"])["files"]))


def install(files: dict, kind: str, item: dict, published: str | None) -> dict:
    """Describe the exact install step; every referenced asset must be published."""
    sheets = item["required_stylesheets"]
    if kind == "block":
        return {
            "code": f"npx shadcn@latest add {DEFAULT_REGISTRY_URL}/{item['id']}.json",
            "language": "sh",
            "step": "Run this in the project root",
            "note": ("Copies the HTML, its stylesheets and the MIT license into your project. "
                     "Then load the stylesheets once in your app, in the order listed. "
                     "The command needs Node.js to run, and adds no package to your app."),
            "writes": registry_writes(files, [item["id"], *(MODULE_OF[name] for name in sheets)]),
        }
    if published:
        for name in sheets:
            if f"v/{published}/{name}" not in files:
                raise ValueError(f"Missing published stylesheet {name}: {item['id']}")
        origin = DEFAULT_REGISTRY_URL.removesuffix("/registry/r")
        return {
            "code": "\n".join(f'<link rel="stylesheet" href="{origin}/v/{published}/{name}">' for name in sheets),
            "language": "html",
            "step": "Load the published stylesheet" + ("s, in this order" if len(sheets) > 1 else ""),
            "note": f"{WRAP_NOTE} Host the pinned CSS yourself in production.",
            "writes": [],
        }
    for name in sheets:
        if f"registry/r/{MODULE_OF[name]}.json" not in files:
            raise ValueError(f"Missing registry stylesheet {name}: {item['id']}")
    return {
        "code": "npx shadcn@latest add " + " ".join(f"{DEFAULT_REGISTRY_URL}/{MODULE_OF[name]}.json" for name in sheets),
        "language": "sh",
        "step": "Run this in the project root to copy the stylesheets",
        "note": ("Then load the stylesheets once in your app, in the order listed. "
                 f"{WRAP_NOTE} The command needs Node.js to run, "
                 "and adds no package to your app."),
        "writes": registry_writes(files, [MODULE_OF[name] for name in sheets]),
    }


def prompt(kind: str, item: dict, setup: dict, guide_url: str, version: str, release: str,
           published: str | None) -> str:
    sheets = ", ".join(item["required_stylesheets"])
    steps = [f"Read the guide with the full HTML: {guide_url}"]
    if published:
        steps.append(f"Load the published Syntyr {published} CSS if the project does not already:\n   "
                     + setup["code"].replace("\n", "\n   "))
    else:
        items = [item["id"]] * (kind == "block") + [MODULE_OF[name] for name in item["required_stylesheets"]]
        view = "npx shadcn@latest view " + " ".join(f"{DEFAULT_REGISTRY_URL}/{name}.json" for name in items)
        steps += [
            f"The install writes these files: {', '.join(setup['writes'])}\n"
            "   Tell me which already exist, then wait for my approval before you install.\n"
            f"   To read their content first, run: {view}",
            f"After I approve, run: {setup['code']}\n   Do not add --overwrite.",
        ]
    steps += [
        f"Load these stylesheets once, in this order: {sheets}. Skip any that are already loaded, "
        "and do not add them next to syntyr.all.css.",
        "Convert the HTML to this project's framework. Keep the elements, labels, ARIA attributes and syn-* classes, "
        "inside an element with class syn-root. Make every id unique on the page.",
        "Replace the sample text, links, images and form actions with this project's real ones.",
        "Use only syn-* classes that exist in the loaded stylesheets. For anything else, write CSS in this project.",
        "Syntyr is styling only. Connect data, validation, permissions and saving to this project's own code.",
        "Check keyboard use, visible focus and a 320px wide screen, then list the files you changed.",
    ]
    boundary = (f"Its CSS classes are in the published {published} release."
                if published else f"It targets the unreleased {version} source. Do not mix it with {release} CSS.")
    return (f'Add the Syntyr CSS {kind} "{item["title"]}" to this project. {boundary}\n\n'
            + "\n".join(f"{number}. {step}" for number, step in enumerate(steps, 1)))


def guide(kind: str, item: dict, setup: dict, page_url: str, note: str, neighbours: list[tuple[str, str]],
          features: list[dict]) -> str:
    lines = [f"# {item['title']}", "", item["description"], "",
             f"- Type: Syntyr CSS {kind}, {item['category'].lower()}",
             f"- Page with preview: {page_url}",
             f"- Stylesheets, in order: {', '.join(item['required_stylesheets'])}",
             f"- Release: {note}",
             "- License: MIT", "",
             "## Install", "", setup["step"] + ":", "", fenced(setup["code"], setup["language"]), "", setup["note"]]
    if setup["writes"]:
        lines += ["", "Files written:", "", *(f"- `{name}`" for name in setup["writes"])]
    lines += ["", "## HTML", "", fenced(item["html"].strip(), "html"), "", "## Your app provides", "",
              "Real text, links, images and form actions, plus data, validation, permissions and saving. "
              "Syntyr is styling only."]
    if features:
        lines += ["", "## Browser features to check", "",
                  *(f"- [{f['name']}]({f['documentation_url']}): {f['fallback']}" for f in features)]
    lines += ["", "## Related", "", *(f"- [{title}]({url})" for title, url in neighbours)]
    return "\n".join(lines) + "\n"


def copy_button(target: str, label: str, primary: bool = False) -> str:
    style = " syn-button--primary" if primary else ""
    return f'<button type="button" class="syn-button{style}" data-piece-copy="{target}" hidden>{label}</button>'


def add_piece_pages(files: dict, entries: list[dict], detail_path, site_url: str) -> None:
    gallery = json.loads(files["metadata/component-gallery.v1.json"])
    composer = json.loads(files["metadata/section-composer.v1.json"])
    matrix = json.loads(files["metadata/catalog-release-compatibility.v1.json"])
    version = matrix["source_candidate"]
    rows = {row["href"].partition("#")[2]: row for row in entries if row["kind"] in GALLERY}
    for kind, items, prefix in (("component", gallery["examples"], ""), ("block", composer["sections"], "block-title-")):
        plural, listing = GALLERY[kind]
        for index, item in enumerate(items):
            key = prefix + item["id"]
            row = rows[key]
            path = detail_path(kind, row["href"])
            page_file = path.lstrip("/") + "index.html"
            if page_file in files:
                raise ValueError("Duplicate public detail path: " + page_file)
            is_published = row["availability"] == "published-css-coverage-only"
            published = matrix["published_release"] if is_published else None
            note = PUBLISHED_NOTE if published else CANDIDATE_NOTE
            setup = install(files, kind, item, published)
            features = [gallery["native_browser_features"][name] for name in item.get("native_feature_requirements", [])]
            neighbours = [(other["title"], detail_path(kind, "#".join((listing, prefix + other["id"]))))
                          for other in related(items, index)]
            guide_path = path + "guide.md"
            ask = prompt(kind, item, setup, site_url + guide_path, version, matrix["published_release"], published)
            files[guide_path.lstrip("/")] = guide(
                kind, item, setup, site_url + path, note,
                [(title, site_url + href) for title, href in neighbours], features).encode()
            row["detail_href"] = path
            row["guide_href"] = guide_path

            preview = rebase_demo_urls(preview_markup(item["html"]) if kind == "block" else item["html"])
            name, source = escape(item["title"]), escape(item["html"].strip())
            sheets = "".join(f'<link rel="stylesheet" href="/dist/{sheet}">' for sheet in item["required_stylesheets"])
            writes = ("<p>Files written:</p><ul>" + "".join(f"<li><code>{escape(f)}</code></li>" for f in setup["writes"]) + "</ul>"
                      if setup["writes"] else "")
            release_css = (f'<p><a href="/v/{published}/syntyr.core.css" download>Download published alpha.4 CSS</a></p>'
                           if published and item["required_stylesheets"] == ["syntyr.core.css"] else "")
            browser = ("<h2>Browser features to check</h2><ul>" + "".join(
                f'<li><a href="{escape(f["documentation_url"], quote=True)}">{escape(f["name"])}</a>: {escape(f["fallback"])}</li>'
                for f in features) + "</ul>") if features else ""
            playground = f"/docs/playground.html#component={'block-' if kind == 'block' else ''}{item['id']}"
            links = "".join(f'<li><a href="{escape(href, quote=True)}">{escape(title)}</a></li>' for title, href in neighbours)
            files[page_file] = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{name} | Syntyr public library</title>
<meta name="description" content="{escape(item['description'], quote=True)}">
{sheets}
<link rel="stylesheet" href="/docs/blocks.css">
<link rel="stylesheet" href="/assets/piece.css">
<link rel="alternate" type="text/markdown" href="{guide_path}">
<script src="/assets/piece.js" defer></script>
</head>
<body class="syn-root syn-page" data-syn-theme="studio">
<a class="library-skip" href="#piece-main">Skip to main content</a>
<header class="library-header"><a class="library-brand" href="/"><img src="/assets/syntyr-mark.svg" alt="" width="32" height="32"> SYNTYR</a></header>
<main class="syn-shell piece" id="piece-main" tabindex="-1" data-public-asset-detail>
<nav class="piece-trail" aria-label="Breadcrumb"><a href="{listing}">{plural}</a> <span aria-hidden="true">/</span> <span aria-current="page">{name}</span></nav>
<h1 class="syn-title">{name}</h1>
<p class="syn-lede">{escape(item['description'])}</p>
<p class="syn-caption">{note}</p>
<div class="syn-actions">{copy_button('piece-prompt', 'Copy prompt', True)}{copy_button('piece-html', 'Copy HTML')}<a class="syn-button" href="{escape(playground, quote=True)}">Edit in playground</a></div>
<p class="syn-caption" role="status" id="piece-status"></p>
<section aria-labelledby="piece-preview-title">
<div class="piece-heading"><h2 id="piece-preview-title">Preview</h2><div class="piece-theme" id="piece-theme-control" hidden><label class="syn-label" for="piece-theme">Theme</label> <select class="syn-select" id="piece-theme">{theme_options(indent="")}</select></div></div>
<div class="piece-preview syn-root" id="piece-preview" data-syn-theme="studio">
{preview}
</div>
</section>
<section aria-labelledby="piece-install-title">
<h2 id="piece-install-title">Install</h2>
<p>{escape(setup['step'])}:</p>
<pre class="piece-code"><code id="piece-install">{escape(setup['code'])}</code></pre>
{copy_button('piece-install', 'Copy install')}
<p>{escape(setup['note'])}</p>{writes}{release_css}
</section>
<section aria-labelledby="piece-html-title">
<h2 id="piece-html-title">HTML source</h2>
<pre class="piece-code piece-code--long" tabindex="0" role="region" aria-labelledby="piece-html-title"><code id="piece-html">{source}</code></pre>
</section>
<section aria-labelledby="piece-prompt-title">
<h2 id="piece-prompt-title">Prompt for your coding agent</h2>
<p>Paste this into Claude Code, Codex, Cursor or another agent. <a href="/docs/agent-setup.html">Set up your agent once</a> to ask for pieces by name instead.</p>
<pre class="piece-code"><code id="piece-prompt">{escape(ask)}</code></pre>
<p><a href="{guide_path}">Text guide for agents (Markdown)</a></p>
</section>
{browser}
<section aria-labelledby="piece-related-title">
<h2 id="piece-related-title">More in {escape(item['category'].lower())}</h2>
<ul>{links}</ul>
</section>
<p><a class="syn-button" href="{escape(row['href'], quote=True)}">View original preview and source</a></p>
<p><a href="/docs/distribution.html">Installation and release compatibility guide</a> · <a href="/LICENSE">MIT license</a> · <a href="/search/">Back to search</a></p>
</main>
</body>
</html>
""".encode()


def add_gallery_links(files: dict, entries: list[dict]) -> None:
    """Link every gallery card to its own page, in static HTML."""
    marks = {
        "component": lambda key: f'<a class="syn-button catalog-edit" href="playground.html#component={key}">Edit in playground</a>',
        "block": lambda key: '<button type="button" class="syn-button blocks-copy" data-block-copy',
    }
    for kind, mark in marks.items():
        listing = GALLERY[kind][1].lstrip("/")
        html = files[listing].decode()
        for row in entries:
            if row["kind"] != kind:
                continue
            key = row["href"].partition("#")[2]
            heading = html.find(f'id="{key}"')
            at = html.find(mark(key), heading)
            if heading < 0 or at < 0 or 'data-block-id="' in html[heading:at]:
                raise ValueError(f"Missing gallery card for {key}")
            link = (f'<a class="syn-button piece-link" href="{row["detail_href"]}" '
                    f'aria-label="Install and prompt for {escape(row["title"], quote=True)}">Install and prompt</a>')
            if kind == "component":
                at += len(mark(key))
            html = html[:at] + link + html[at:]
        files[listing] = html.encode()
