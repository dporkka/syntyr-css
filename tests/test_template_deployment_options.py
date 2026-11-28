from pathlib import Path
import unittest
from html.parser import HTMLParser

ROOT = Path(__file__).resolve().parents[1]
PROVIDERS = ("heroku", "koyeb", "netlify", "cloudflare-pages", "railway", "render", "vercel", "cloudflare-workers", "docker", "coolify", "github-pages", "fly-io", "digitalocean")

class Cards(HTMLParser):
    def __init__(self):
        super().__init__()
        self.providers = []
    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if tag == "article" and "data-deploy-provider" in data:
            self.providers.append(data["data-deploy-provider"])

class TemplateDeployTests(unittest.TestCase):
    def test_builder_exposes_all_providers(self):
        dom = Cards()
        dom.feed((ROOT / "docs/page-builder.html").read_text())
        self.assertEqual(tuple(dom.providers), PROVIDERS)
        html = (ROOT / "docs/page-builder.html").read_text()
        guide = (ROOT / "docs/page-builder-guide.html").read_text()
        self.assertIn('href="#deploy"', html)
        for provider in PROVIDERS:
            anchor = {"fly-io": "flyio", "digitalocean": "digitalocean-app-platform"}.get(provider, provider)
            self.assertIn(f'href="page-builder-guide.html#{anchor}"', html)
            self.assertIn(f'id="{anchor}"', guide)
            self.assertIn(f'value="{provider}"', html)
    def test_export_readme_points_to_portable_deployment_guide(self):
        script = (ROOT / "docs/page-builder.js").read_text()
        self.assertIn("page-builder-guide.html#deploy-your-website", script)
        self.assertIn("Cloudflare Workers", script)
    def test_guide_separates_static_and_container_hosts(self):
        guide = (ROOT / "docs/page-builder-guide.md").read_text()
        for name in ("Heroku", "Koyeb", "Netlify", "Cloudflare Pages", "Railway", "Render", "Vercel", "Cloudflare Workers", "Dockerfile", "wrangler", "public/", "PORT"):
            self.assertIn(name, guide)
        self.assertIn("## Deploy your website", guide)
        self.assertIn("not a live deployment", guide)

    def test_github_handoff_is_customer_controlled(self):
        html = (ROOT / "docs/page-builder.html").read_text()
        guide = (ROOT / "docs/page-builder-guide.html").read_text()
        script = (ROOT / "docs/page-builder.js").read_text()
        self.assertIn('href="https://github.com/new"', html)
        self.assertIn('href="page-builder-guide.html#publish-from-your-own-github-repository"', html)
        self.assertIn('id="publish-from-your-own-github-repository"', guide)
        self.assertIn("gh repo create", guide)
        self.assertIn("--private", guide)
        self.assertIn("git status --short", guide)
        self.assertIn("publish-from-your-own-github-repository", script)
