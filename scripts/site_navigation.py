"""Canonical homepage navigation for native desktop and mobile disclosures."""
from html import escape
from pathlib import Path
import argparse
import re

ROOT = Path(__file__).resolve().parents[1]
GROUPS = (
    ("Explore", (("Components", "docs/catalog.html"), ("Blocks", "docs/blocks.html"),
                 ("Layouts", "#showcase"),
                 ("Themes", "#themes"), ("Animations", "examples/animation-gallery.html"),
                 ("Icons & badges", "docs/trust-assets.html"), ("Playground", "docs/playground.html"))),
    ("Products", (("Products and roadmap", "docs/products.html"), ("Console Kit", "docs/console-kit.html"))),
    ("Developers", (("Semantic starter", "examples/semantic-starter.html"),
                    ("Framework integrations", "docs/framework-integrations.html"), ("Free tools", "tools/"),
                    ("GitHub", "https://github.com/dporkka/syntyr-css"))),
    ("Resources", (("Docs", "docs/"), ("Blog", "blog/"), ("Compare", "docs/compare.html"))),
)
CTA = ("Get started", "#quickstart")

def link(entry):
    label, href = entry
    return f'<a href="{escape(href, quote=True)}">{escape(label)}</a>'

def render_header_navigation():
    lines = ['      <nav class="site-nav" aria-label="Main navigation">']
    for name, entries in GROUPS:
        lines += ['        <details class="site-nav-group" name="site-category">',
                  f'          <summary>{escape(name)}</summary>',
                  '          <div class="site-nav-panel">']
        lines += ['            ' + link(entry) for entry in entries]
        lines += ['          </div>', '        </details>']
    lines += ['        ' + link(CTA), '      </nav>',
              '      <details class="site-mobile-menu">', '        <summary>Menu</summary>',
              '        <nav aria-label="Mobile navigation">']
    for name, entries in GROUPS:
        lines += [f'          <p class="site-nav-label">{escape(name)}</p>']
        lines += ['          ' + link(entry) for entry in entries]
    lines += ['          ' + link(CTA), '        </nav>', '      </details>']
    return "\n".join(lines)

def render_homepage(source):
    pattern = r'      <nav class="site-nav" aria-label="Main navigation">.*?      </details>\n(?=    </header>)'
    # Match the complete existing navigation pair, not an inner disclosure.
    result, count = re.subn(pattern, lambda _: render_header_navigation() + "\n", source, count=1, flags=re.S)
    if count != 1:
        raise ValueError("Expected exactly one homepage navigation region")
    return result

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    path = ROOT / "index.html"
    source = path.read_text()
    result = render_homepage(source)
    if args.check:
        raise SystemExit(0 if source == result else 1)
    path.write_text(result)
