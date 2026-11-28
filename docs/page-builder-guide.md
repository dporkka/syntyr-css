# Syntyr visual page builder (experimental)

The [visual builder](page-builder.html) is a local-first, optional editing tool in the public Syntyr documentation. It assembles a small set of existing Syntyr CSS/HTML patterns; it is **not** an application framework, CMS, universal importer, SaaS hosting product, or complete GrapesJS integration.

## What works

- Add hero, feature-card, split-text, testimonial, FAQ, CTA, site header and footer sections from the palette. The canonical library also provides editorial intros, article contents, stacked feature rows, metric narratives, decision cards, FAQ sidebars, resource indexes and principles grids.
- Start with one of four **complete, editable single-page layouts**: creative portfolio, agency website, SaaS landing page, or local business. Or select a **multi-page website kit**: the same four categories include distinct interior pages and synchronized native site header/footer. Both import only validated, copy-owned blocks. Applying a kit replaces the *entire project* after a confirmation; save your editable JSON first.
- Replace individual images in image gallery, image-story, hero-photo and other image-based sections with optimized **PNG/JPEG/WebP uploads** (up to 2 MiB each). Captions, link destinations and descriptive alt text remain editable. Uploaded photos and matching full-size links export as local assets, never as long-lived blob URLs.
- Browse and search **99 copy-owned website/SaaS sections** from the generated canonical `metadata/section-composer.v1.json` library. Filter by category or curated **website use case** (landing page, SaaS, business, editorial, commerce, portfolio, navigation), view lightweight layout sketches, and select **Preview** for a full, real Syntyr-rendered section in a sandboxed dialog. Choose **Add** to insert any section with one click; the existing **Add after selected block** checkbox controls insertion position. All categories remain available via the All sections view. Edit the section's text and safe links after insertion; the library tracks the Blocks source manifest and snippets, not a second hand-edited section inventory.
- Search and insert **gallery components** from the generated `metadata/component-gallery.v1.json` contract (16 curated examples in the current source candidate). Edit their visible text, placeholders and safe links; examples carry the CSS modules needed and can be repeated without duplicate input IDs.
- The gallery is loaded from the same origin as the builder. If the JSON is missing, the original eight semantic page sections remain available; no external API or build service is required.
- Select sections in the outline or preview, edit text and safe links, reorder with keyboard-accessible **Up, Down, First, Last** buttons or drag-and-drop; duplicate or remove sections. Choose **Add after selected block** when inserting a new section in the middle of a page. Keyboard focus remains in the outline during reordering; native FAQ disclosures open in the preview.
- Switch among themes available to the unreleased source candidate and preview true 1200px desktop, 760px tablet, and 390px mobile iframe viewports. Narrow canvases scroll rather than silently scaling the device viewport.
- Undo and redo editing changes (limited in-memory history).
- Optionally create up to **10 pages** with safe one-segment slugs (such as `about`), switch between them, and edit a synchronized shared native header/footer. The `syntyr.site.v1` JSON project preserves all editable page documents and the shared layout. Removing an inner page does not remove the home page.
- Save a native **Hero, Features, Split, Testimonial, FAQ, or CTA** section as a reusable component, insert it on another page, and update every instance by editing an un-overridden field. Per-instance **Override on this page** toggles are field-specific; detach a section to keep its current content while unlinking it. This is a *content-linked section* pilot, not arbitrary nested HTML or a CSS class/component designer. Up to 20 masters and 200 references are allowed across a site. Existing `syntyr.site.v1` documents without `components` / `instances` import as empty libraries.
- Download a **static website ZIP** with `index.html`, optional `about/index.html`-style routes, the matching `syntyr.all.css`, any self-hosted SVG image assets, the MIT license and a brief publishing README. Every nested page uses relative CSS/image paths and the ZIP contains **no JavaScript**. Standalone HTML/CSS downloads remain available.
- Set the page title, optional search-result description (300-character limit), and HTML document language (including Portuguese for Brazil). The exported HTML contains escaped metadata and a correct `lang` attribute for accessibility and SEO. Existing `syntyr.page.v1` JSON projects without these optional settings still import.
- Download a JSON project and reopen that JSON to restore editability.

Shared reusable components are portable JSON declarations containing a validated native block master and references to existing page sections. Export resolves each reference into ordinary HTML with escaped text and sanitized links; no browser JavaScript is emitted. Editing a master preserves explicit page overrides. Imported references to unknown components, missing blocks, mismatched types, duplicate placements, or undeclared override fields fail validation. Deleting a referenced section in the editor detaches that reference. Deleting a page removes references on that page, but keeps the shared component available elsewhere.

The builder runs entirely in your browser. It does not upload projects or require a server account. Save the JSON file before closing the page: unsaved edits are not persisted.

### Multi-page website kits (experimental alpha.5 source)

Choose **Website kit** in the builder to import a complete portfolio, agency, SaaS,
or local-business example with 3–4 editable pages. Each uses a shared native
header/footer and page-specific content, and exports via the existing
`syntyr.site.v1` JSON and static-site ZIP path. A plain single-page starter
remains available separately; selecting a website kit replaces your entire
unsaved editor project after confirmation. Use **Save Project** before switching.

Pages contain illustrative service offerings, projects, prices and hours, not
verified business information. Links to internal pages work in the exported
directory structure; forms and checkout require the consuming site's backend.
The kit generator and selection UI exist only in documentation tooling, not
in distributed Syntyr CSS or the downloaded website.

## Static-first export and assets

Page descriptions are optional and do not guarantee a search-engine snippet.
The default builder exports a single HTML document. Adding a page or enabling
shared layouts opts into a multi-page site project (up to ten pages), exported
as root `index.html` and `slug/index.html` files. The builder does not yet
generate a sitemap, edit route-condition templates, support nested route slugs,
or implement content-driven dynamic templates. The **Download HTML** control
still exports only the currently selected page; use the ZIP for a multi-page
site. The CSS and local image paths are relative to the page depth. Links with
leading `/` are origin-root absolute and need correct hosting; verify site
navigation after publishing. Language tags on the HTML element describe the document language,
but do **not** translate your content automatically.

The optional browser-based builder uses JavaScript **only as an authoring tool**.
Its static ZIP output contains ordinary HTML/CSS and required local images,
without a Syntyr script, framework or build step. Native `details` disclosures,
image links, download links and visual layouts work without client JavaScript.
Use the ZIP when composing image sections so assets stay alongside `index.html`.
The standalone HTML download is only complete if you also supply the matching
stylesheet and referenced images. Asset paths in the exported site are relative
to the page, not to Syntyr's docs.

### Editable images and project portability

The builder reads raster images **locally in the browser**. Accepted formats are
PNG, JPEG and WebP, with a 2 MiB limit per image, 20 embedded images maximum,
and a 10 MiB aggregate media budget. Unsupported types, HTML and uploaded
SVGs are rejected. Image filenames use SHA-256 hashes and a restricted
`assets/custom-<hash>.<png|jpg|webp>` path. Imports and downloads verify
that embedded bytes match those hashes using Web Crypto in a secure context;
a mismatched project is rejected instead of exporting mislabeled images.

A downloaded **project JSON embeds uploaded images** (as base64 data URLs)
alongside editable section fields; importing it restores images and URLs,
including when working offline. The source project is different from the
published static site: the **ZIP includes only images still referenced** in
the page, as regular asset files, and uses normal relative links. Unused
uploaded images are pruned when restored to their original samples.

Projects created before image replacement support are still importable: missing
image-source and alternative-text fields are populated from the trusted
original section definition. Previously edited captions, text and links are
retained. Malformed or unrecognized fields still fail strict validation.

The project JSON import limit is 32 MiB. Images may significantly increase
the project size; optimize photos before uploading. After choosing a new image,
**update the ALT field** to accurately describe its content (or clear it if
purely decorative). The example images are original placeholders, not actual
customer portfolios or before/after evidence. No image leaves the browser
until you choose to export the project or publish its static ZIP.

For the generated section library, the manifest contains only reviewed,
copy-owned canonical HTML. Imported projects contain **no executable HTML
templates**; text and links are escaped and restricted to declared editable
fields. Category search and section selection are optional editor behaviors,
not dependencies in exported markup.

Static exports deliberately **do not implement** authentication, commerce,
newsletter subscriptions, server forms, real search/filter results or
dynamic data. Those blocks are *presentational* and their form actions/routes
must be wired to your own backend. Replace fictional examples and claims.
Save the project JSON separately to continue editing; ZIP HTML is not a
lossless project source file.

## Framework-independent output

Gallery-backed blocks use a `gallery:<catalog-example-id>` type with only typed,
string-valued editable properties. The trusted native HTML fragment comes from
the generated, publicly published manifest, **never from imported project JSON**.
Imported projects referencing missing gallery definitions or incompatible
editable-field schemas fail validation rather than executing arbitrary markup.
A changed definition with the same field names can still import, potentially
placing saved strings in different locations. Preserve an exported HTML copy
for long-term rendering when the optional source catalog changes. The manifest is an **unreleased alpha.5 source candidate**; these
examples are not promised in the published alpha.4 release.

Single-page projects retain the `syntyr.page.v1` schema with title, theme, optional description/language and media, plus ordered id/type/props blocks. Multi-page projects use `syntyr.site.v1` with a list of slug/page-document entries and two optional shared native blocks (`header` and `footer`). No arbitrary HTML templates are accepted from project JSON. Both formats can be reopened. The canonical validation and renderer are in page-builder-model.mjs, a dependency-free ESM module. Structural validation is synchronous; the optional media integrity boundary uses Web Crypto.

The exported index.html uses ordinary HTML sections, anchors, buttons-styled links, native FAQ disclosures, and existing syn-* classes. The local syntyr.all.css stylesheet must be hosted next to it; the page does not contain React, a builder script, or Syntyr editor dependencies. You can instead load CSS modules required by your chosen components using the [distribution guide](distribution.md).

An HTML export does **not** preserve editor metadata sufficiently for arbitrary HTML import; the JSON project is the editable source of truth. Proprietary embeds, CMS integrations, React/Vue/Svelte code generation, managed hosting, and collaboration are not yet implemented.

## Deploy your website

Every page starter and multi-page website kit uses the same portable static ZIP.
Choose a ZIP target in the builder to generate a provider package with public/
and any required configuration outside it. Docker and Coolify use the same
container recipe as Heroku; for Coolify choose Dockerfile and expose port 8080.
Alternatively, download and extract the portable ZIP. Copy the HTML routes, stylesheet and assets into an
otherwise empty `public/` directory in a new site repository (or upload that
directory directly). Keep the license with the distributed assets. Keep editable
project JSON, private source, secrets and provider configuration outside public/.
No build command or browser JavaScript is required for these exported sites.
These instructions are **not a live deployment** or an account integration.
Provider-specific server features, pricing and accounts are managed by the host.
Before publishing, replace fictional content, connect any real forms, and check
the homepage, every nested route, local CSS, images, HTTPS and missing-page 404s.
Do not enable a single-page-app fallback for these multi-page HTML sites.

### Publish from your own GitHub repository

The builder does not connect to your GitHub account or send your project to a
hosting service. You control the repository, account, visibility and deployment.

1. Choose a provider ZIP target, download it and extract into a new empty
   directory that is not inside an existing Git repository.
2. Review every extracted file and replace sample site content and placeholder
   provider names. Keep editable project JSON, credentials, private photos and
   other unpublished files outside the repository. Only publish content you
   have permission to share; a private repository is not a private website.
3. For a Git-connected host, keep public/ and generated provider configuration
   at their original locations. For GitHub Pages, use the dedicated instructions
   below instead: publish only the contents of public/ (including .nojekyll).
4. Create a new empty private repository using [GitHub](https://github.com/new),
   or use the optional GitHub CLI workflow below. Do not use both workflows for
   the same repository.

From the reviewed, freshly extracted provider package directory, initialize
a local repository (Git must be installed):

```sh
git init -b main
git add -- public/ README.txt
# If present, add only the generated provider files you reviewed:
# git add -- Dockerfile fly.toml
# git add -- netlify.toml
# git add -- vercel.json
# git add -- wrangler.toml
git status --short
git diff --cached --stat
git commit -m "Add reviewed static website"
```

Review the staged contents before committing. For an already-created empty
GitHub repository, replace OWNER and REPOSITORY with your own values:

```sh
git remote add origin https://github.com/OWNER/REPOSITORY.git
git push -u origin main
```

Alternatively, if GitHub CLI is installed and you have authenticated to the
correct account, create a **new private repository** and push that commit:

```sh
gh auth status
gh repo create OWNER/REPOSITORY --private --source=. --remote=origin --push
```

These commands publish to GitHub only when you run them. They do not create a
hosting service. In the chosen provider dashboard, import the new repository,
review its branch, configuration, access permissions and pricing, and deploy.
Use a preview first; do not attach an existing production domain until the
home page, routes, assets and missing-page behavior are verified.

### Heroku

Use a separate app with the Dockerfile below. Install the Heroku CLI and Docker,
authenticate, then run `heroku container:login`, `heroku container:push web -a YOUR_APP`
and `heroku container:release web -a YOUR_APP` from the site repository.
The web process must bind to the injected PORT. See
[Heroku Docker deployment](https://devcenter.heroku.com/articles/container-registry-and-runtime).

### Koyeb

Create a Web Service from the site repository, choose its Dockerfile builder,
and configure HTTP routing to port 8080 at /. Use the Dockerfile below.
See [Koyeb deployment documentation](https://www.koyeb.com/docs/deploy).

### Netlify

Upload the contents of public/ as a folder through [Netlify Drop](https://app.netlify.com/drop).
For Git integration, use no build command and publish public/. Do not point
the existing Syntyr documentation or admin hosting project at this directory.

### Cloudflare Pages

Create a separate Pages project and use [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/).
Upload public/ or run `npx wrangler pages deploy public --project-name YOUR_PROJECT`
after creating the project and authenticating. The Pages ZIP includes public/404.html to disable the default SPA fallback. If using a portable export instead, create a top-level 404.html before uploading. Verify an unknown route returns HTTP 404. No Pages Functions are needed.

### Railway

Create a service from the site repository containing the Dockerfile below.
Generate a public domain under Networking; the HTTP target port must match PORT
(or 8080 when PORT is not set). See
[Railway static site guide](https://railway.com/guides/migrate-static-site).

### Render

Create a new [Static Site](https://render.com/docs/static-sites) from the site
repository. Set Publish Directory to public/ and use an empty build command
(or `true` if a command is required). No web service is necessary.

### Vercel

Import the site repository using [Vercel New Project](https://vercel.com/new),
or deploy the extracted package using the [Vercel CLI](https://vercel.com/docs/cli/deploy).
Configure it as a new project with framework Other, no build/install commands,
and output directory public. Confirm directory index routes work on the preview
URL before assigning a custom domain.

### Cloudflare Workers

Create a Wrangler configuration at the site repository root, outside public/.
Replace the example name with your own unique Worker name. Static Assets needs
no Worker script for this site.

```toml
name = "my-syntyr-site"
compatibility_date = "2026-11-28"

[assets]
directory = "./public"
html_handling = "auto-trailing-slash"
not_found_handling = "none"
```

Authenticate with Wrangler, run `npx wrangler dev` to preview locally and
`npx wrangler deploy` when ready to publish. See
[Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/).

### Docker

Select Docker as the ZIP target. Build and run the included Dockerfile using
the commands under [shared container setup](#shared-container-setup). Use a
reverse proxy or hosting platform to terminate HTTPS for public traffic.

### Coolify

Select Coolify and push the extracted package to your own repository. In
[Coolify](https://coolify.io/docs/), choose a Dockerfile-based application,
expose port 8080, and configure your domain and HTTPS. Review the deployment
before exposing public traffic.

### GitHub Pages

Select GitHub Pages. Publish the **contents** of public/ at the root of a
dedicated publishing branch (including the generated .nojekyll file), not
the entire package. In Settings → Pages, select Deploy from a branch and
choose that branch and / (root). For a project site served under a repository
subpath, check every root-relative link and asset; use an origin-root custom
domain or adapt those links before publishing. See
[GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

### Fly.io

Select Fly.io. The package includes a Dockerfile and fly.toml with an internal
port of 8080 and HTTPS redirection. Replace the example app name with a unique
name belonging to your account, create the app with flyctl, then run
`fly deploy` from the extracted repository. Review machine counts, regional
placement and costs before deploying. See [Fly.io deployment](https://fly.io/docs/launch/deploy/).

### DigitalOcean App Platform

Select DigitalOcean App Platform. Push the extracted package to your own
repository, then create a Static Site component with the repository root as
source and public as the output directory. Use no build command (or a no-op
if required), and do not configure an SPA catch-all. Review the preview URL
and pricing before publication. See [App Platform](https://docs.digitalocean.com/products/app-platform/).

### Nulang Cloud (experimental)

The [Nulang Cloud adapter](nulang-cloud-hosting.html) remains a separate
offline preparation workflow; it is not a live hosting integration. Export
a portable ZIP and follow the adapter's documented limitations. No Nulang
credentials or publication are implied.

### Shared container setup

For Heroku, Koyeb and Railway, place this example Dockerfile at the root of the
new site repository. It copies only the reviewed public/ files, runs a non-root
static file server and honors the host's PORT (8080 by default). Select a
supported image version and pin its digest for repeatable production builds.

```dockerfile
FROM docker.io/library/caddy:2-alpine
WORKDIR /srv
COPY public/ /srv/
USER 65532:65532
ENV XDG_CONFIG_HOME=/tmp XDG_DATA_HOME=/tmp
EXPOSE 8080
CMD ["sh", "-c", "exec caddy file-server --root /srv --listen :${PORT:-8080}"]
```

Preview with `docker build -t syntyr-site .` and
`docker run --rm -p 8080:8080 syntyr-site`. Review the provider's account,
networking, security headers and custom domain configuration before publication.

## Security boundaries

Imported project data is strictly validated: only recognized string block types and string fields, unique safe IDs, a known theme, up to 50 blocks, bounded property lengths, and a 32 MiB UTF-8 JSON import cap compatible with the maximum valid exported project size. Repeating gallery snippets scopes internal HTML IDs and their `for`,
`list`, `commandfor`, and ARIA references to each block instance.
The gallery manifest is restricted to checked-in, validated markup; links
are normalized to local anchors/paths or HTTPS. Every user-controlled text value is HTML escaped, and unsupported href protocols (including javascript: and data:) are rendered as #. The preview is inside a sandboxed iframe without script or form-submission permissions. The exported result is still **static HTML**, not a backend application.

This experimental tool is deliberately separate from the MIT CSS core. It uses only small first-party documentation scripts; adopting a heavyweight editor engine such as GrapesJS should be justified through comparative testing, not as a mandatory dependency.

## Maintainer verification

Run from repository root:

    node --test tests/page_builder_model.test.mjs tests/page_builder_gallery.test.mjs tests/page_builder_sections.test.mjs tests/page_builder_zip.test.mjs tests/page_builder_custom_media.test.mjs tests/page_builder_starters.test.mjs tests/site_builder_model.test.mjs tests/synced_components.test.mjs tests/site_builder_model.test.mjs
    python3 scripts/build_section_composer.py --check
    python3 -m unittest tests.test_cloudflare_site -v
    python3 scripts/build_cloudflare_site.py --check

For the optional browser smoke test:

    python3 tests/page_builder_browser.py
    python3 tests/site_builder_browser.py
    python3 tests/site_builder_upload_race_browser.py
    python3 tests/synced_components_browser.py
    python3 tests/page_builder_sections_browser.py
    python3 tests/page_builder_starter_media_browser.py
    python3 tests/static_sections_mobile_browser.py

The browser smoke test requires Playwright and a local browser installation. Validate keyboard access, small screens, malicious imported JSON, and download/export before treating this as a stable product.
