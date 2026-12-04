"""Build public search records from the canonical gallery, blocks and API."""
import json
from html import escape
from html.parser import HTMLParser
import re
if __package__:
    from . import locale_expansion as expansion
else:
    import locale_expansion as expansion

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

def search_sections(files, api, language):
    labels = LABELS[language]
    groups = [({"component", "block"}, labels[0]), ({"class"}, labels[1]),
              ({"token"}, labels[2]), ({"motion"}, labels[3])]
    items = list(records(files, api))
    out = []
    for kinds, title in groups:
        rows = []
        for kind, href, name, desc, keywords in items:
            if kind not in kinds:
                continue
            rows.append(f'<li data-search-entry data-search-kind="{kind}" data-keywords="{escape(keywords, quote=True)}">'
                        f'<a href="{escape(href, quote=True)}" lang="en" hreflang="en">{escape(name)}</a>'
                        f'<p lang="en">{escape(desc)}</p></li>')
        out.append(f'<section data-search-section><h2>{escape(title)}</h2><ul>{"".join(rows)}</ul></section>')
    return "".join(out)

def add_shortcuts(files):
    # Explicit documentation pages only: avoid stealing shortcuts inside demos/editors.
    for path in ("index.html", "docs/index.html", "docs/reference.html", "docs/catalog.html", "docs/blocks.html"):
        html = files[path].decode()
        link = '<p><a href="/search/#site-search-input" data-global-search aria-keyshortcuts="Control+k Meta+k">Search Syntyr</a></p>'
        files[path] = html.replace("</head>", '<script src="/assets/search-shortcut.js" defer></script>\n</head>', 1).replace("</main>", link + "\n</main>", 1).encode()
