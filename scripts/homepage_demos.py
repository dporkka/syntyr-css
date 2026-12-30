"""Render the homepage's native previews from published-compatible catalog HTML."""
from html import escape


DEMO_IDS = ("catalog-interaction-card-2", "catalog-interaction-card-1", "catalog-tables-title")
MOUNT = "<!-- published-homepage-demos -->"


def render_homepage_demos(homepage: str, examples: list[dict], release_matrix: dict) -> str:
    if homepage.count(MOUNT) != 1:
        raise ValueError("Expected one published homepage demo mount")

    by_id = {example["id"]: example for example in examples}
    compatible = {row["id"] for row in release_matrix["examples"] if row["published_css_covered"]}
    release = release_matrix["published_release"]
    cards = []
    for identifier in DEMO_IDS:
        example = by_id[identifier]
        if identifier not in compatible or example["required_stylesheets"] != ["syntyr.core.css"]:
            raise ValueError(f"Homepage demo must work with published core CSS: {identifier}")

        title = escape(example["title"])
        markup = example["html"]
        sandbox = "allow-same-origin allow-forms"
        note = ""
        if "invoker-commands" in example["native_feature_requirements"]:
            note = '<p>Opening requires <a href="docs/catalog.html#catalog-browser-support">browser support for invoker commands</a>.</p>'
        if identifier == "catalog-interaction-card-1":
            action = 'action="../examples/native-interactions.html"'
            if action not in markup:
                raise ValueError("Homepage search demo needs its documented sample form action")
            markup = markup.replace(action, 'action="https://syntyr-css.pages.dev/examples/native-interactions.html"', 1)
            preview_markup = markup.replace('<form ', '<form target="_blank" rel="noopener" ', 1).replace(
                'https://syntyr-css.pages.dev/examples/native-interactions.html', '/examples/native-interactions.html', 1)
            sandbox += " allow-popups"
            note = '<p>Submits to a sample page in a new tab. Set the form action to your own search route.</p>'
        else:
            preview_markup = markup

        css_path = f"/v/{release}/syntyr.core.css"
        preview = f'''<!doctype html>
<html lang="en"><meta charset="utf-8"><title>{title} preview</title>
<link rel="stylesheet" href="{css_path}">
<body class="syn-root" data-syn-theme="studio" style="margin:0">
<main style="box-sizing:border-box;min-height:100vh;display:grid;align-content:center;padding:1rem">
{preview_markup}
</main></body></html>'''
        source = (f'<link rel="stylesheet" href="https://syntyr-css.pages.dev{css_path}">\n'
                  f'<main class="syn-root" data-syn-theme="studio">\n{markup}\n</main>')
        cards.append(f'''<article class="site-demo syn-panel" aria-labelledby="home-{identifier}">
  <h3 id="home-{identifier}">{title}</h3>
  <iframe title="{title} preview" sandbox="{sandbox}" srcdoc="{escape(preview)}"></iframe>
  {note}
  <div class="site-demo-actions">
    <button type="button" class="syn-button syn-button--small" hidden
      data-syn-copy-target="source-{identifier}" data-syn-copy-status="status-{identifier}"
      aria-label="Copy HTML for {title}">Copy HTML</button>
    <a href="{escape(example['playground_url'])}" aria-label="Edit {title} in the alpha.5 playground">Edit in playground</a>
  </div>
  <details class="syn-details">
    <summary>View HTML</summary>
    <pre class="site-code" tabindex="0"><code id="source-{identifier}">{escape(source, quote=False)}</code></pre>
  </details>
  <p class="syn-caption" id="status-{identifier}" role="status"></p>
</article>''')
    return homepage.replace(MOUNT, '\n'.join(cards))
