"""Explicit, build-time localized public landing pages; no client dependency."""
from html import escape
if __package__:
    from . import locale_expansion as expansion
else:
    import locale_expansion as expansion

LOCALES = {
    "en": ("", "English"),
    "pt-BR": ("pt-br/", "Português (Brasil)"),
    "es": ("es/", "Español"),
}
LOCALES.update(expansion.LOCALES)
# Translate useful public content, not CSS identifiers or unreviewed release claims.
COPY = {
    "pt-BR": {
        "title": "Syntyr CSS | Framework CSS leve para HTML semântico",
        "description": "Crie sites e painéis SaaS com componentes CSS, temas e blocos de código aberto. Syntyr usa HTML semântico sem exigir JavaScript.",
        "heading": "Componentes CSS para interfaces modernas",
        "intro": "Syntyr é um sistema de design CSS-first para sites, aplicações e painéis administrativos. Use HTML semântico e estilos reutilizáveis sem depender de um framework JavaScript.",
        "features": "O que você pode criar",
        "items": ("Painéis SaaS, formulários, tabelas de dados e interfaces responsivas.",
                  "Temas e tokens de design para adaptar cores, tipografia e espaçamento.",
                  "Componentes e blocos reutilizáveis sob a licença MIT; consulte a compatibilidade da versão antes de copiar exemplos."),
        "resources": "Explore a documentação",
        "note": "Os recursos abaixo estão em inglês. A tradução desta página não significa que toda a documentação ou as ferramentas já estejam traduzidas.",
        "languages": "Idiomas",
        "skip": "Ir para o conteúdo",
    },
    "es": {
        "title": "Syntyr CSS | Framework CSS ligero para HTML semántico",
        "description": "Crea sitios web y paneles SaaS con componentes CSS, temas y bloques de código abierto. Syntyr utiliza HTML semántico sin exigir JavaScript.",
        "heading": "Componentes CSS para interfaces modernas",
        "intro": "Syntyr es un sistema de diseño CSS-first para sitios web, aplicaciones y paneles administrativos. Utiliza HTML semántico y estilos reutilizables sin depender de un framework JavaScript.",
        "features": "Qué puedes crear",
        "items": ("Paneles SaaS, formularios, tablas de datos e interfaces adaptables.",
                  "Temas y tokens de diseño para adaptar colores, tipografía y espaciado.",
                  "Componentes y bloques reutilizables bajo la licencia MIT; consulta la compatibilidad de la versión antes de copiar ejemplos."),
        "resources": "Explora la documentación",
        "note": "Los recursos siguientes están en inglés. La traducción de esta página no significa que toda la documentación o las herramientas estén traducidas.",
        "languages": "Idiomas",
        "skip": "Ir al contenido",
    },
}
COPY.update(expansion.pack(expansion.LANDING_FIELDS, expansion.LANDING))
RESOURCES = (
    ("docs/catalog.html", "Component catalog"),
    ("docs/blocks.html", "UI blocks"),
    ("docs/distribution.html", "Installation and distribution"),
    ("docs/reference.html", "Documentation search"),
    ("tools/", "Free developer tools"),
)

def language_nav(language: str, prefix: str, label: str) -> str:
    links = " · ".join(
        f'<a href="{prefix}{path or "./"}" hreflang="{code}" lang="{code}" data-site-language="{code}"'
        + (' aria-current="page"' if code == language else "")
        + f'>{escape(name)}</a>'
        for code, (path, name) in LOCALES.items()
    )
    return f'<nav aria-label="{escape(label, quote=True)}">{links}</nav>'

def landing(language: str) -> str:
    copy = COPY[language]
    e = lambda key: escape(copy[key], quote=True)
    items = "".join(f"<li>{escape(item)}</li>" for item in copy["items"])
    resources = "".join(
        f'<li><a href="../{path}" hreflang="en" lang="en">{escape(name)}</a></li>'
        for path, name in RESOURCES
    )
    return f"""<!doctype html>
<html lang="{language}" dir="{'rtl' if language == 'ar' else 'ltr'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>{e("title")}</title>
  <meta name="description" content="{e("description")}">
  <link rel="icon" href="../assets/syntyr-mark.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../dist/syntyr.core.css">
  <style>
    .locale-page {{ max-inline-size: 64rem; margin-inline: auto; padding: clamp(1rem, 4vw, 3rem); overflow-wrap: anywhere; }}
    .locale-page header {{ display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; border-block-end: 1px solid var(--syn-border-subtle); padding-block-end: 1rem; }}
    .locale-page main {{ padding-block: 2rem; }}
    .locale-page section {{ margin-block: 2rem; }}
    .locale-page a {{ text-decoration: underline; text-underline-offset: .2em; }}
    .locale-page nav a {{ display: inline-block; padding-block: .5rem; }}
  </style>
</head>
<body class="syn-root syn-page" data-syn-theme="studio">
<div class="locale-page">
  <a href="#main">{e("skip")}</a>
  <header><strong>Syntyr CSS</strong>{language_nav(language, "../", copy["languages"])}</header>
  <main id="main">
    <h1>{e("heading")}</h1><p>{e("intro")}</p>
    <section><h2>{e("features")}</h2><ul>{items}</ul></section>
    <section><h2>{e("resources")}</h2><p>{e("note")}</p><ul>{resources}</ul></section>
  </main>
  <footer>Copyright Syntyr · <a href="https://github.com/dporkka/syntyr-css" lang="en">GitHub</a></footer>
</div>
</body>
</html>
"""

def add_localized_landings(files: dict[str, bytes], site_url: str) -> None:
    """Publish only explicitly translated pages with reciprocal alternatives."""
    for language in COPY:
        path = LOCALES[language][0] + "index.html"
        files[path] = landing(language).encode("utf-8")
    alternates = {code: site_url + "/" + path for code, (path, _) in LOCALES.items()}
    alternates["x-default"] = site_url + "/"
    tags = "".join(f'  <link rel="alternate" hreflang="{code}" href="{escape(url, quote=True)}">\n'
                   for code, url in alternates.items())
    for language, (path, _) in LOCALES.items():
        key = path + "index.html"
        html = files[key].decode("utf-8")
        html = html.replace("</head>", tags + "</head>", 1)
        if language == "en":
            html = html.replace("</footer>", language_nav("en", "", "Languages") + "\n    </footer>", 1)
        files[key] = html.encode("utf-8")
