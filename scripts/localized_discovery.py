"""Localized, static quickstarts and public-only searchable directories."""
from html import escape, unescape
import json
import re
if __package__:
    from .localized_site import LOCALES, COPY
    from . import locale_expansion as expansion
    from .locale_integrity import validate
    from .component_discovery import search_sections, add_shortcuts, add_catalog_locale, LABELS, publish_asset_index, INDEX_PATH
else:
    from localized_site import LOCALES, COPY
    import locale_expansion as expansion
    from locale_integrity import validate
    from component_discovery import search_sections, add_shortcuts, add_catalog_locale, LABELS, publish_asset_index, INDEX_PATH

# Localize human-facing terms, never the stable CSS class names.
TEXT = {
    "en": dict(start="Get started with Syntyr CSS", search="Search Syntyr",
               description="Install Syntyr CSS locally and build your first semantic HTML interface without a JavaScript runtime.",
               steps=("Download syntyr.core.css from a published GitHub release.", "Save it in your application's static CSS directory.", "Load the stylesheet and use the Syntyr classes in your HTML."),
               example="Your first component", more="Full distribution guide (English)", languages="Languages",
               query="Search documentation, components and tools", empty="No matching pages.", count="Matching pages",
               note="Search public pages by title, description or keyword. English pages are marked.",
               english="English", home="Home"),
    "pt-BR": dict(start="Comece a usar o Syntyr CSS", search="Buscar no Syntyr",
                  description="Instale o Syntyr CSS localmente e crie sua primeira interface com HTML semântico, sem exigir JavaScript.",
                  steps=("Baixe syntyr.core.css de uma versão publicada no GitHub.", "Salve o arquivo no diretório de CSS estático da sua aplicação.", "Carregue a folha de estilos e use as classes do Syntyr no HTML."),
                  example="Seu primeiro componente", more="Guia completo de distribuição (em inglês)", languages="Idiomas",
                  query="Buscar documentação, componentes e ferramentas", empty="Nenhuma página encontrada.", count="Páginas encontradas",
                  note="Busque páginas públicas por título, descrição ou palavra-chave. As páginas em inglês estão identificadas.",
                  english="Inglês", home="Início"),
    "es": dict(start="Empieza a usar Syntyr CSS", search="Buscar en Syntyr",
               description="Instala Syntyr CSS localmente y crea tu primera interfaz con HTML semántico sin exigir JavaScript.",
               steps=("Descarga syntyr.core.css de una versión publicada en GitHub.", "Guarda el archivo en el directorio de CSS estático de tu aplicación.", "Carga la hoja de estilos y utiliza las clases de Syntyr en el HTML."),
               example="Tu primer componente", more="Guía completa de distribución (en inglés)", languages="Idiomas",
               query="Buscar documentación, componentes y herramientas", empty="No se encontraron páginas.", count="Páginas encontradas",
               note="Busca páginas públicas por título, descripción o palabra clave. Las páginas en inglés están identificadas.",
               english="Inglés", home="Inicio"),
}

TEXT.update(expansion.pack(expansion.QUICK_FIELDS, expansion.QUICK))

# Curated cross-language search vocabulary keyed by real public paths.
ALIASES = {
    "docs/catalog.html": ("components buttons inputs dashboard", "componentes botões formulário painel", "componentes botones formulario panel"),
    "docs/blocks.html": ("blocks templates layouts", "blocos modelos layouts", "bloques plantillas diseños"),
    "docs/animation.html": ("animation motion fade slide", "animação movimento transição", "animación movimiento transición"),
    "docs/form-builder.html": ("form builder fields input", "criador de formulário campos", "creador de formulario campos"),
    "docs/theme-customization.html": ("theme colors design tokens", "tema cores tokens", "tema colores tokens"),
    "docs/accessibility.html": ("accessibility keyboard screen reader", "acessibilidade teclado leitor de tela", "accesibilidad teclado lector de pantalla"),
    "docs/distribution.html": ("install download css", "instalação baixar css", "instalación descargar css"),
    "docs/data-grid.html": ("data grid table dashboard", "tabela dados painel", "tabla datos panel"),
    "docs/compare.html": ("css framework alternative comparison", "framework css alternativa comparação", "framework css alternativa comparación"),
    "docs/trust-assets.html": ("trust badges SVG icons", "selos confiança ícones SVG", "sellos confianza iconos SVG"),
    "examples/animation-gallery.html": ("animation gallery fade slide", "galeria animação transição", "galería animación transición"),
    "examples/animation-timeline.html": ("animation timeline circuit", "linha do tempo animação circuito", "línea de tiempo animación circuito"),
    "tools/index.html": ("free tools calculators", "ferramentas gratuitas calculadoras", "herramientas gratuitas calculadoras"),
}

SEARCH_PATHS = frozenset(prefix + "search/index.html" for prefix, _ in LOCALES.values())
EXAMPLE = '<link rel="stylesheet" href="/css/syntyr.core.css">\n<section class="syn-root" data-syn-theme="grid">\n  <button class="syn-button syn-button--primary">OK</button>\n</section>'

def route_prefix(language):
    return LOCALES[language][0]

def path_href(path):
    return "/" + (path.removesuffix("index.html") if path.endswith("/index.html") or path == "index.html" else path)

def nav(language, section):
    copy = TEXT[language]
    links = " · ".join(
        f'<a href="/{prefix}{section}/" lang="{code}" hreflang="{code}" data-site-language="{code}"'
        + (' aria-current="page"' if code == language else "") + f'>{escape(label)}</a>'
        for code, (prefix, label) in LOCALES.items()
    )
    return f'<nav aria-label="{copy["languages"]}">{links}</nav>'

def page(language, section, title, description, body, extra_head=""):
    copy = TEXT[language]
    prefix = route_prefix(language)
    page_title = title if "Syntyr CSS" in title else title + " | Syntyr CSS"
    return f"""<!doctype html>
<html lang="{language}" dir="{'rtl' if language == 'ar' else 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="{escape(description, quote=True)}">
<title>{escape(page_title)}</title>
<link rel="icon" href="/assets/syntyr-mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="/dist/syntyr.core.css">
{extra_head}
<style>
.discovery {{ max-inline-size: 64rem; margin-inline: auto; padding: clamp(1rem,4vw,3rem); overflow-wrap:anywhere; }}
.discovery header, .discovery nav {{ display:flex; flex-wrap:wrap; gap:.75rem; align-items:center; }}
.discovery header {{ justify-content:space-between; margin-block-end:2rem; }}
.discovery li {{ margin-block:.75rem; }}
.discovery input {{ inline-size:100%; }}
.discovery pre {{ white-space:pre-wrap; overflow-wrap:anywhere; }}
.discovery a {{ text-decoration:underline; text-underline-offset:.2em; }}
.discovery [hidden] {{ display:none!important; }}
</style>
</head>
<body class="syn-root syn-page" data-syn-theme="studio">
<div class="discovery">
<header><a href="/{prefix}">{escape(copy["home"])}</a>{nav(language, section)}</header>
<main id="main"><h1>{escape(title)}</h1>{body}</main>
</div>
</body>
</html>
"""

def add_discovery(files, site_url, noindex, api, revisions):
    validate(LOCALES, COPY, TEXT, LABELS, revisions)
    for language, copy in TEXT.items():
        prefix = route_prefix(language)
        steps = "".join(f"<li>{escape(step)}</li>" for step in copy["steps"])
        alternate = "".join(
            f'<link rel="alternate" hreflang="{code}" href="{site_url}/{path}start/">\n'
            for code, (path, _) in LOCALES.items()
        ) + f'<link rel="alternate" hreflang="x-default" href="{site_url}/start/">'
        body = (f'<p>{escape(copy["description"])}</p><ol>{steps}</ol>'
                '<p><a href="https://github.com/dporkka/syntyr-css/releases">GitHub Releases</a></p>'
                f'<h2>{escape(copy["example"])}</h2><pre dir="ltr"><code>{escape(EXAMPLE)}</code></pre>'
                f'<p><a href="/docs/distribution.html" hreflang="en">{escape(copy["more"])}</a></p>'
                f'<p><a href="/{prefix}search/">{escape(copy["search"])}</a></p>')
        files[prefix + "start/index.html"] = page(language, "start", copy["start"], copy["description"], body, alternate).encode()
        key = prefix + "index.html"
        html = files[key].decode()
        links = f'<p><a href="start/">{escape(copy["start"])}</a> · <a href="search/">{escape(copy["search"])}</a></p>'
        if language == "en":
            # Add search to both existing navigation variants without changing the homepage layout.
            html = html.replace('<a href="docs/">Docs</a>', '<a href="docs/">Docs</a> <a href="search/">Search</a>')
            files[key] = html.replace("</main>", links + "\n</main>", 1).encode()
        else:
            files[key] = html.replace("<main id=\"main\">", "<main id=\"main\">" + links, 1).encode()

    # Derive the directory from the public build allowlist, not the repository tree.
    entries = []
    for path, data in sorted(files.items()):
        if not path.endswith(".html") or path in noindex or path in SEARCH_PATHS:
            continue
        html = data.decode("utf-8")
        title = re.search(r"<title[^>]*>(.*?)</title>", html, re.I | re.S)
        if not title:
            continue
        lang = re.search(r'<html\b[^>]*\blang="([^"]+)"', html, re.I)
        language = lang.group(1) if lang else "en"
        desc = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', html, re.I)
        entries.append((path, language, unescape(title.group(1)).strip(),
                        unescape(desc.group(1)).strip() if desc else ""))

    asset_index = publish_asset_index(files, api, site_url)
    # Compact titles and links for the on-demand English command menu.
    commands = [[item["title"], item["href"], item["kind"]] for item in asset_index]
    commands.extend([title, path_href(path), "page"] for path, lang, title, _ in entries if lang == "en")
    files["assets/library-index.json"] = json.dumps(commands, ensure_ascii=False).encode()
    for language, copy in TEXT.items():
        prefix = route_prefix(language)
        rows = []
        for path, lang, title, desc in entries:
            if lang not in (language, "en"):
                continue
            aliases = " ".join(ALIASES.get(path, ("", "", "")))
            flag = f' <span>({escape(copy["english"])})</span>' if lang != language else ""
            rows.append(f'<li data-search-entry data-keywords="{escape(aliases, quote=True)}">'
                        f'<a href="{escape(path_href(path), quote=True)}" lang="{escape(lang)}" hreflang="{escape(lang)}">{escape(title)}</a>{flag}'
                        f'<p lang="{escape(lang)}">{escape(desc)}</p></li>')
        body = (f'<p>{escape(copy["note"])}</p>'
                f'<div id="site-search-controls" hidden><label for="site-search-input">{escape(copy["query"])}</label>'
                '<input type="search" id="site-search-input" class="syn-input" autocomplete="off">'
                f'<p role="status" id="site-search-status" data-empty="{escape(copy["empty"], quote=True)}" data-count="{escape(copy["count"], quote=True)}"></p></div>'
                '<ul id="site-search-list">' + "".join(rows) + '</ul>' + search_sections(files, api, language, asset_index)
                + f'<p><a href="/{INDEX_PATH}" lang="en">Public asset index (JSON)</a></p>')
        files[prefix + "search/index.html"] = page(language, "search", copy["search"], copy["note"], body,
                                                    '<link rel="stylesheet" href="/assets/library.css"><script src="/assets/localized-search.js" defer></script>\n<script src="/assets/search-shortcut.js" defer></script>').encode()

    add_shortcuts(files)
    add_catalog_locale(files)
