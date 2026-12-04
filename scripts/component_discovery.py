"""Build public search records from the canonical gallery, blocks and API."""
import json
from html import escape, unescape
from html.parser import HTMLParser
import re
from pathlib import PurePosixPath
if __package__:
    from . import locale_expansion as expansion
    from .localized_site import LOCALES
    from .catalog_locale_report import load_packs, source_items, coverage
else:
    import locale_expansion as expansion
    from localized_site import LOCALES
    from catalog_locale_report import load_packs, source_items, coverage

LABELS = {
    "en": ("Components and blocks", "CSS classes", "Design tokens", "Animation and SVG", "Search Syntyr"),
    "pt-BR": ("Componentes e blocos", "Classes CSS", "Tokens de design", "Animações e SVG", "Buscar no Syntyr"),
    "es": ("Componentes y bloques", "Clases CSS", "Tokens de diseño", "Animaciones y SVG", "Buscar en Syntyr"),
}
LABELS.update(expansion.LABELS)
# Cross-language vocabulary, indexed on actual source categories rather than fabricated entries.
ALIASES = {
    "interactive": "botões botones ações acciones controles 按钮 ボタン Schaltflächen boutons أزرار",
    "forms": "formulários formularios campos validação validación 表单 フォーム Formulare formulaires نماذج",
    "data": "dados datos tabelas tablas métricas 数据 データ Tabellen tableaux بيانات",
    "navigation": "navegação navegación menus busca búsqueda 导航 ナビゲーション Navigation تنقل",
    "layout": "layout leiaute diseño grade cuadrícula",
    "feedback": "alertas notificações notificaciones estado",
    "marketing": "marketing página inicial portada produto producto",
    "applications": "aplicações aplicaciones painel panel dashboard",
    "technical": "técnico terminal código",
    "services": "serviços servicios",
    "portfolio": "portfólio portafolio",
    "editorial": "artigos artículos conteúdo contenido",
    "publishing": "publicação publicación",
    "commerce": "comércio comercio loja tienda",
    "company": "empresa equipe equipo",
}
class Anchors(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.ids = set()
        self.headings = []
        self.pending = None
        self.feed(html)
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids.add(attrs["id"])
            if tag in ("h2", "h3"):
                self.pending = (tag, attrs["id"], [])
    def handle_data(self, text):
        if self.pending:
            self.pending[2].append(text)
    def handle_endtag(self, tag):
        if self.pending and self.pending[0] == tag:
            _, key, fragments = self.pending
            self.headings.append((key, "".join(fragments).strip()))
            self.pending = None

def records(files, api):
    gallery = json.loads(files["metadata/component-gallery.v1.json"])
    blocks = json.loads(files["metadata/section-composer.v1.json"])
    for path, items, kind in (
        ("docs/catalog.html", gallery["examples"], "component"),
        ("docs/blocks.html", blocks["sections"], "block"),
    ):
        anchors = Anchors(files[path].decode()).ids
        for item in items:
            key = item["id"] if kind == "component" else "block-title-" + item["id"]
            if key not in anchors:
                raise ValueError(f"Missing public catalog anchor: {path}#{key}")
            classes = item.get("classes", []) if kind == "component" else re.findall(r"\bsyn-[\w-]+", item["html"])
            keywords = " ".join([item["category"], ALIASES.get(item["category"].lower(), ""),
                                 *item.get("keywords", []), *sorted(set(classes))])
            yield kind, "/" + path + "#" + key, item["title"], item["description"], keywords
    for key, kind, path in (("classes", "class", "docs/components.html"),
                            ("tokens", "token", "docs/theme-customization.html")):
        if path not in files:
            raise ValueError(f"Missing public API guide: {path}")
        for item in api[key]:
            yield kind, "/" + path, item["name"], item["description"], item["module"]
    for path in ("docs/animation.html", "docs/symbols.html"):
        for key, title in Anchors(files[path].decode()).headings:
            yield "motion", "/" + path + "#" + key, title, "", "animation animação animación movimento movimiento SVG ícones iconos fade slide 动画 アニメーション Animation Animations الحركة"

def asset_records(files, api):
    """One deterministic, public-only inventory; no private premium sources."""
    yield from records(files, api)
    path = "docs/trust-assets.html"
    anchors = Anchors(files[path].decode()).ids
    manifest = json.loads(files["assets/trust/manifest.json"])
    if manifest["license"] != "MIT":
        raise ValueError("Unexpected trust asset license")
    for item in manifest["assets"]:
        key = "trust-" + item["id"]
        if key not in anchors:
            raise ValueError("Missing trust asset anchor: " + key)
        for filename in (item["icon"], item["badge"], *item["variants"].values()):
            if "assets/trust/" + filename not in files:
                raise ValueError("Missing public trust asset: " + filename)
        yield ("trust", "/" + path + "#" + key, item["label"], item["condition"],
               item["category"] + " badge SVG icon selo ícone confianza")
    path = "examples/animation-gallery.html"
    html = files[path].decode()
    for match in re.finditer(r'<article[^>]*id="(loading-[a-z0-9-]+)"[^>]*data-loading-keywords="([^"]*)"[^>]*>\s*<h3[^>]*>([^<]+)</h3>', html):
        key, keywords, title = match.groups()
        yield ("motion", "/" + path + "#" + key, title, "Loading preview and HTML source",
               keywords + " loading animation skeleton carregamento animación")


    path = "examples/ascii.html"
    if "examples/glyph-presets.json" in files:
        anchors = Anchors(files[path].decode()).ids
        glyphs = json.loads(files["examples/glyph-presets.json"])
        if not isinstance(glyphs, list) or len(files["examples/glyph-presets.json"]) > 1_000_000:
            raise ValueError("Invalid public glyph catalog")
        seen = set()
        for item in glyphs:
            key, family, name = item["id"], item["family"], item["name"]
            if not re.fullmatch(r"[a-z0-9-]+", key) or key in seen or key not in anchors or family not in ("braille", "ascii", "unicode"):
                raise ValueError("Invalid public glyph anchor")
            seen.add(key)
            yield ("motion", "/" + path + "#" + key, name, "Literal CSS glyph animation preview", family + " " + key.replace("-", " ") + " glyph animation")


INDEX_PATH = "metadata/public-asset-index.v1.json"


def detail_path(kind, href):
    path, sep, fragment = href.partition("#")
    if kind not in {"component", "block", "motion", "trust"} or not sep:
        return None
    key = fragment
    if kind == "motion" and not key.startswith("loading-"):
        key = PurePosixPath(path).stem + "-" + key
    if not re.fullmatch(r"[a-z0-9-]+", key):
        raise ValueError("Invalid public detail identifier: " + key)
    return "/library/" + kind + "/" + key + "/"


def add_asset_details(files, entries):
    gallery = {r["id"]: r for r in json.loads(files["metadata/component-gallery.v1.json"])["examples"]}
    blocks = {"block-title-" + r["id"]: r for r in json.loads(files["metadata/section-composer.v1.json"])["sections"]}
    trust = {"trust-" + r["id"]: r for r in json.loads(files["assets/trust/manifest.json"])["assets"]}
    loading = {}
    for match in re.finditer(r'<article[^>]*id="(loading-[a-z0-9-]+)"[^>]*>(.*?)</article>', files["examples/animation-gallery.html"].decode(), re.S):
        key, card = match.groups()
        source = re.search(r'<details class="loading-source">.*?<pre><code>(.*?)</code></pre>', card, re.S)
        if source is None:
            raise ValueError("Missing loading export: " + key)
        loading[key] = unescape(source.group(1))
    for row in entries:
        kind, href = row["kind"], row["href"]
        detail = detail_path(kind, href)
        if detail is None:
            continue
        path = detail.lstrip("/") + "index.html"
        if path in files:
            raise ValueError("Duplicate public detail path: " + path)
        key = href.partition("#")[2]
        name = escape(row["title"])
        desc = escape(row["description"] or ("Explore " + row["title"] + " in the Syntyr public library."))
        source = escape(href, quote=True)
        status = row["availability"]
        body = []
        if status == "standalone-mit-svg":
            item = trust[key]
            badge = escape("/assets/trust/" + item["badge"], quote=True)
            icon = escape("/assets/trust/" + item["icon"], quote=True)
            body.append(f'<p>Original MIT SVG template. Use only where the stated condition is true; not a certification or provider mark.</p><img src="{badge}" alt="{name}" width="264" height="48"><p><a href="{badge}" download>Download badge SVG</a> · <a href="{icon}" download>Download icon SVG</a></p>')
        else:
            if status == "published-css-coverage-only":
                body.append('<p>Published CSS coverage only — not a behavioral or visual certification. The example itself comes from the source candidate.</p>')
                if gallery[key]["required_stylesheets"] == ["syntyr.core.css"]:
                    body.append('<p><a href="/v/0.3.0-alpha.4/syntyr.core.css" download>Download published alpha.4 CSS</a></p>')
            else:
                body.append('<p>Unreleased source preview — use the matching candidate styles only. Do not mix with published alpha.4.</p>')
            if kind in {"component", "block"}:
                item = gallery[key] if kind == "component" else blocks[key]
                body.append('<h2>HTML source</h2><pre style="white-space:pre-wrap;overflow-wrap:anywhere"><code>' + escape(item["html"]) + '</code></pre>')
            if kind == "motion":
                if key in loading:
                    snippet = loading[key]
                    export = detail.lstrip("/") + "snippet.txt"
                    files[export] = (snippet + "\n").encode("utf-8")
                    body.append('<h2>HTML source</h2><pre style="white-space:pre-wrap;overflow-wrap:anywhere"><code>' + escape(snippet) + '</code></pre>')
                    body.append(f'<p><a href="{detail}snippet.txt" download>Download HTML snippet</a> · <a href="/dist/syntyr.core.css" download>Candidate core CSS</a> · <a href="/dist/syntyr.motion.css" download>Candidate motion CSS</a></p>')
                else:
                    body.append('<p><a href="/examples/animation-gallery.html">Explore interactive motion previews</a> · <a href="/examples/animation-editor.html">Customize animations and export</a></p>')
            body.append('<p><a href="/docs/distribution.html">Installation and release compatibility guide</a></p>')
        body.append(f'<p><a class="syn-button syn-button--primary" href="{source}">View original preview and source</a></p>')
        body.append('<p><a href="/LICENSE">MIT license</a> · <a href="/search/">Back to search</a></p>')
        # Heading-only references are useful for navigation, not independent SEO landing pages.
        robots = '<meta name="robots" content="noindex,follow">' if kind == "motion" else ""
        files[path] = (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{name} | Syntyr public library</title><meta name="description" content="{desc}">{robots}<link rel="stylesheet" href="/dist/syntyr.core.css"></head><body class="syn-root syn-page" data-syn-theme="studio"><main class="syn-shell syn-stack" data-public-asset-detail><h1>{name}</h1><p>{desc}</p>{"".join(body)}</main></body></html>').encode("utf-8")
        row["detail_href"] = detail


def publish_asset_index(files, api):
    matrix = json.loads(files["metadata/catalog-release-compatibility.v1.json"])
    coverage = {r["id"]: r["published_css_covered"] for r in matrix["examples"]}
    entries = []
    seen = set()
    for kind, href, title, description, keywords in asset_records(files, api):
        identity = (kind, href, title)
        if identity in seen:
            raise ValueError("Duplicate discovery entry: " + repr(identity))
        seen.add(identity)
        availability = "source-preview"
        if kind == "trust":
            availability = "standalone-mit-svg"
        elif kind == "component" and coverage.get(href.partition("#")[2], False):
            availability = "published-css-coverage-only"
        entries.append(dict(kind=kind, href=href, title=title, description=description,
                            keywords=keywords, availability=availability))
    add_asset_details(files, entries)
    files[INDEX_PATH] = (json.dumps(dict(schema_version=1, published_release=matrix["published_release"],
        source_candidate=matrix["source_candidate"], entries=entries), ensure_ascii=False, indent=2) + "\n").encode("utf-8")
    return entries


def search_sections(files, api, language, entries=None):
    labels = LABELS[language]
    groups = [({"component", "block"}, labels[0]), ({"class"}, labels[1]),
              ({"token"}, labels[2]), ({"motion", "trust"}, labels[3])]
    items = entries if entries is not None else publish_asset_index(files, api)
    out = []
    for kinds, title in groups:
        rows = []
        for item in items:
            kind, href, name, desc, keywords = (item[k] for k in ("kind", "href", "title", "description", "keywords"))
            if kind not in kinds:
                continue
            detail = item.get("detail_href")
            detail_link = f' <a href="{escape(detail, quote=True)}" lang="en">Asset details</a>' if detail else ""
            rows.append(f'<li data-search-entry data-search-kind="{kind}" data-keywords="{escape(keywords, quote=True)}">'
                        f'<a href="{escape(href, quote=True)}" lang="en" hreflang="en">{escape(name)}</a>'
                        f'<p lang="en">{escape(desc)}{detail_link}</p></li>')
        out.append(f'<section data-search-section><h2>{escape(title)}</h2><ul>{"".join(rows)}</ul></section>')
    return "".join(out)

def shortcut_pages(files):
    # Public guide counterparts and localized entry points, not arbitrary demos.
    guides = {name.removesuffix(".md") + ".html" for name in files
              if name.startswith("docs/") and name.endswith(".md")}
    # Keep explicitly script-free SEO comparison landing pages unchanged.
    guides = {name for name in guides if name != "docs/faq.html"
              and not name.startswith("docs/compare")}
    return (guides | {"index.html", "docs/index.html", "docs/reference.html",
                      "docs/catalog.html", "docs/blocks.html"} |
            {prefix + section + "index.html" for prefix, _ in LOCALES.values()
             for section in ("", "start/")}) & files.keys()

def add_shortcuts(files):
    for path in sorted(shortcut_pages(files)):
        html = files[path].decode()
        language = next((code for code, (prefix, _) in LOCALES.items()
                         if prefix and path.startswith(prefix)), "en")
        prefix = LOCALES[language][0]
        link = (f'<p><a href="/{prefix}search/#site-search-input" data-global-search '
                f'aria-keyshortcuts="Control+k Meta+k">{escape(LABELS[language][4])}</a></p>')
        files[path] = html.replace("</head>", '<script src="/assets/search-shortcut.js" defer></script>\n</head>', 1).replace("</main>", link + "\n</main>", 1).encode()

def add_catalog_locale(files):
    packs = load_packs()
    if set(packs) != set(LOCALES) - {"en"}:
        raise ValueError("Catalog locale coverage mismatch")
    coverage(packs, source_items())
    # External JS only, data serialized rather than evaluated; no private input.
    script_path = "assets/catalog-locale.js"
    marker = "/* BUILD_CATALOG_LOCALES */ {}"
    template = files[script_path].decode()
    if template.count(marker) != 1:
        raise ValueError("Missing catalog locale template marker")
    files[script_path] = template.replace(marker, json.dumps(packs, ensure_ascii=False)).encode()
    options = "".join(f'<option value="{code}" lang="{code}">{escape(name)}</option>'
                      for code, (_, name) in LOCALES.items())
    selector = ('<p id="catalog-language-control" hidden><label for="catalog-language">Catalog language / Idioma</label> '
                '<select id="catalog-language" class="syn-input">' + options + '</select></p>'
                '<p id="catalog-language-note" class="syn-caption" hidden>Optional partial catalog translation.</p>')
    for path, marker, script in (("docs/catalog.html", '<div id="catalog-controls"', '<script defer src="catalog.js">'),
                                 ("docs/blocks.html", '<div class="blocks-controls"', '<script src="blocks.js" defer>')):
        html = files[path].decode()
        if marker not in html or script not in html:
            raise ValueError(f"Missing catalog localization mount: {path}")
        html = html.replace(marker, selector + marker, 1).replace(script, '<script src="/assets/catalog-locale.js" defer></script>\n' + script, 1)
        files[path] = html.encode()
