# Optional Syntyr read-only MCP server

Syntyr CSS remains MIT-licensed, independent of MCP, JavaScript-free at runtime,
and free of required API keys or network services. This **local developer
adapter** is not included in the npm CSS package, CDN, or static-site build.

The official MCP Python SDK is the *only optional server dependency*. Requires
Python 3.11+ and [uv](https://docs.astral.sh/uv/) (or install `mcp>=2,<3` in a
dedicated Python environment).

From a checked-out Syntyr repository:

```sh
uv run --no-project --with 'mcp>=2,<3' python -m agent_mcp.server
```

Example local stdio client configuration (replace absolute checkout path):

```json
{
  "mcpServers": {
    "syntyr": {
      "command": "uv",
      "args": [
        "run", "--directory", "/absolute/path/to/syntyr-css",
        "--no-project", "--with", "mcp>=2,<3",
        "python", "-m", "agent_mcp.server"
      ]
    }
  }
}
```

The server offers these **read-only** tools:

- `search_components(query, release)` — curated verified components.
- `get_component(name, release)` — native element guidance and stylesheets.
- `get_interaction_contracts(name, release)` — source-candidate-only anatomy,
  state hooks, behavior ownership, accessibility obligations, fallbacks and
  descriptive intentions. Use an empty name to list contracts and explicitly
  pin `0.3.0-alpha.5`. Stylesheet identifiers can be passed directly to
  `validate_markup`; the candidate-only `headless/interactions.css` identifier
  refers to the optional adapter in `integrations/headless/`. These are not
  executable tools or a conformance claim.
- `lookup_api(name, release)` — class or token existence.
- `get_theme_tokens(query, release)` — property names, not computed values.
- `validate_markup(html, release, stylesheets)` — unknown `syn-*` classes,
  allowed theme/state values, missing CSS files, and structured repair hints.
  This is not an accessibility conformance audit.

### Optional selector-based inspection (source candidate only)

The separate Go inspector is never built or downloaded by the server. To enable
it, build the checked-in tool yourself with Go 1.26+ and configure the absolute
path to the trusted executable before launching the server:

```sh
(cd tools/html-inspector && go build -o /tmp/syntyr-html-inspect .)
export SYNTYR_HTML_INSPECTOR=/tmp/syntyr-html-inspect
```

Call `inspect_markup(html, release, selector="")` with explicit release
`0.3.0-alpha.5` (unreleased source candidate). It accepts literal HTML, not
a path or URL, and returns selected elements, curated component names and
advisory recipe-slot counts. Inputs are capped at 20,000 characters and selectors
at 256 characters; results contain at most 40 elements and a `truncated` flag.
The local executable has a five-second timeout. An unconfigured binary,
unsupported release, or invalid selector is a tool error. There is no automatic
repair, browser evaluation, or source-file access. Use `validate_markup` for
release-pinned class and stylesheet checks, and browser tests for rendered behavior.

### Transactional variant previews (experimental)

After inspection, call `plan_variant_changes(html, release, document_sha256,
operations)`. Each operation contains `element_id`, `selector`, `from`, and
`to`. The planner accepts one to eight independent class replacements on
distinct elements in the same exact snapshot; one invalid operation rejects
the entire response. All operations are evaluated against the original HTML,
not sequentially applied. A shared five-second execution budget bounds the
local inspector subprocesses. Returned changes are decoded attribute
before/after pairs, not source diffs. No files are written. Use the canonical
validator and browser testing after any human-applied edit.

### Exact source-patch previews

For literal HTML, `plan_html_source_patches` accepts the same arguments as
`plan_variant_changes` and produces UTF-8 byte offsets, expected token bytes,
replacement tokens, candidate digest, unified diff and combined static
contract/semantic diagnostics. A patch is returned only when the Go parser
can prove a unique candidate edit changes the intended DOM attribute and
nothing else. All byte ranges refer to the original snapshot. Unsupported
syntax, encoded class values, duplicate class attributes, overlapping edits,
or more than 16 matching source candidates reject the entire plan; the
semantic preview remains available. The combined validation includes existing
errors, not just introduced ones; `valid: false` is not permission to apply.
The combined DOM is also checked against all intended attribute mutations. No MCP application or write operation exists; a separate local CLI can materialize an explicitly approved new candidate file. The static validator does not
certify accessibility, browser behavior or rendered geometry.

### Agent verification loop

Call `validate_markup` with the generated **literal HTML**, explicit release,
and the stylesheets actually installed. The response preserves
`classes_checked`, `unknown_classes`, `missing_stylesheets`, and
`installed_stylesheets`; it additionally includes a deterministic `diagnostics`
array with 1-based source positions, errors, class-name `suggestions` limited
to the selected release, `allowed_values` for known states, and
`required_stylesheets` / `loaded_stylesheets` when a CSS module is missing.
Recognized `<link rel="stylesheet">` paths are used if `stylesheets` is
omitted; explicit values override detected links. An explicitly empty array
means **no Syntyr CSS is loaded** and produces missing-module diagnostics.
When the field is omitted and no stylesheet link is found,
`missing_stylesheets` lists recommended CSS entrypoints, but the validator
cannot assert what the application already loads. Dynamic template expressions
are skipped conservatively. The MCP tool never edits files or installs CSS.

```json
{
  "html": "<button class=\"syn-buttn\">Save</button>",
  "release": "0.3.0-alpha.4",
  "stylesheets": ["syntyr.core.css"]
}
```

Validate again after applying an appropriate class or stylesheet correction,
and verify actual rendered behavior with native keyboard and browser checks.
Do not apply suggestions automatically. A typo near an alpha.5-only selector
is **not** proof that the class exists in published alpha.4.

Version defaults to **published and immutable `0.3.0-alpha.4`**; explicitly
select `0.3.0-alpha.5` only when using the unreleased current-source CSS
candidate. The adapter reads actual checked-in stylesheets and maintained
metadata. The component inventory is curated, not exhaustive. Invalid
releases, selectors, components, and stylesheet names produce tool errors
instead of invented API responses. Do not assume a module is installed simply
because a selector exists.

This is a local stdio tool, *not* an HTTP MCP server, paid API, hosted service,
chatbot, code execution endpoint, or license checker. It never reads user
projects or network resources and does not handle payment credentials.

## Go source exports (candidate only)

Call get_go_export with target stdlib or templ and release 0.3.0-alpha.5.
It returns the same manifest as the local export_go.py CLI, including public
MIT file hashes and explicit unreleased status. The tool never writes a ZIP,
installs a dependency, accepts a path, or accesses private kits.

## Tests

Run the metadata contract tests with Python's standard library:

```sh
python3 -m unittest tests.test_agent_mcp -v
```

Run the real SDK integration and complete repository suite using the optional
SDK in an isolated uv environment:

```sh
uv run --no-project --with 'mcp>=2,<3' python -m unittest tests.test_agent_mcp_sdk -v
uv run --no-project --with 'mcp>=2,<3' python -m unittest discover -s tests -q
```

No MCP dependency is added to `package.json` or to browser-facing assets.

### Browser evidence for interaction contracts

The candidate interaction contracts describe obligations, not certified behavior.
Maintainers can trace them to existing real browser fixtures without duplicating
the interaction implementation:

```sh
python3 scripts/check_interaction_conformance.py --list
# Optional tooling: install the pinned Python Playwright and its browsers.
# Install the locked headless React example dependencies with npm ci.
python3 scripts/check_interaction_conformance.py
# Or select particular contracts:
python3 scripts/check_interaction_conformance.py dialog disclosure
```

Native dialog/disclosure and dropdown scenarios exercise real browser controls;
combobox and sortable-table scenarios exercise the optional React Aria example.
Results apply to these fixtures only, not all host implementations.


### Discover runnable interaction recipes

Call `get_interaction_contracts` for anatomy, state and ownership obligations,
then `get_interaction_recipes(contract="combobox", release="0.3.0-alpha.5")`
for source and test references. Omit the contract filter to list all eight
candidate recipes. Each relationship explicitly distinguishes an implementation,
an alternative, a fallback, or an example; an empty link list means no matching
contract exists yet. In particular, a native select is a fallback for a searchable
combobox, not a searchable combobox implementation.

Recipe `stylesheets` identifiers are accepted by `validate_markup`. The
original `css` paths remain source references. Discovery never runs the tests,
executes interactions, or certifies accessibility. The published alpha.4 release
does not expose candidate recipes.

### Discover copy-owned public registry items

Use `search_registry(query, release, offset)` with explicit candidate
`0.3.0-alpha.5`. Results expose schema version 1, MIT license, item IDs,
formats, host requirements, dependency IDs, repository-relative registry paths
and file digests. Follow `next_offset` until null; the result is metadata,
not a remote download or evidence of publication.

Use `resolve_registry(name, release, host)` to retrieve a dependency-first
closure. The default host is HTML; explicitly select `react` for TSX, and
install compatible React and TypeScript in the host yourself. No files are
written. Use the existing registry generator and shadcn consumer workflow
for actual source files. Candidate registry items are not available through
the immutable alpha.4 contract. Pro and Studio repositories, paid
entitlements, third-party brands and untrusted URLs are outside this adapter.

Native SSR source recipes require an explicit matching host:
`livewire`, `liveview`, `blade`, `hotwire`, `templ`,
`go-html-template`, or `django`. Discovery returns the template format,
lifecycle and `source-recipe` qualification, not an assertion of compiled
framework compatibility. The local copy planner accepts the same host
through `--host`; no runtime is installed, and actual app integration is
manual. See the framework integration guide for the complete contract.

The canonical shadcn generator remains the only registry inventory; this
projection does not duplicate component sources.

### Public asset discovery

`search_assets(kind, query, release, offset)` accepts `component`, `animation`, `icon`, or
`template` (block templates, not arbitrary full sites). It projects the same
public website catalog and first-party icon manifest. Explicitly select
`0.3.0-alpha.5`; results are paginated source references, not raw SVG or paid
assets. No third-party or premium source is searched. For a component result,
pass its exact `catalog-…` ID to `get_component(name, release)` with the
explicit source candidate release. The response contains the canonical HTML,
classes and required stylesheets (not an arbitrary path or executable action).

### Optional authenticated Streamable HTTP (private self-hosting pilot)

Use the same read-only tools over the official SDK Streamable HTTP transport.
Set `SYNTYR_MCP_HTTP_TOKEN` in your environment from a trusted local secret
manager (at least 32 random bytes, base64url without padding). Do not put a
credential into the repository, a command-line argument, or a shared client
configuration. Start from the checkout:

```sh
uv run --no-project --with 'mcp>=2,<3' python -m agent_mcp.http --port 8765
```

Connect to `http://127.0.0.1:8765/mcp` with an Authorization Bearer header.
The listener is IPv4 loopback-only, stateless, limited to 64 KiB request bodies
and 16 concurrent connections, rejects unexpected Host and Origin headers,
and does not trust forwarded headers. An authorized encrypted tunnel may
provide remote access to the same loopback authority; do not expose this
pilot directly to the internet. This shared-secret gate is not per-customer
OAuth, license entitlement verification, or an approved ChatGPT remote app.
No external endpoint is provisioned. Stdio remains the default.

### Local Codex, Claude Code, Cursor and Copilot distribution

The public portable Skill is packaged from its canonical source, without CSS,
credentials, premium assets, hooks, or a marketplace entry. Export a new local
archive (an existing archive is never overwritten):

```sh
python3 scripts/export_agent_plugin.py --output /path/to/syntyr-plugin.zip
```

The archive contains the portable root manifest and compatibility manifests for
Codex and Claude Code. Extract to a trusted directory and use the respective
host's local plugin workflow; no automatic installation or publication occurs.
For optional MCP, generate a separate local stdio configuration from a trusted
checkout:

```sh
python3 scripts/export_agent_plugin.py --client codex
python3 scripts/export_agent_plugin.py --client claude
python3 scripts/export_agent_plugin.py --client cursor
python3 scripts/export_agent_plugin.py --client copilot
```

Review and merge the output into your own configuration, never replace existing
servers blindly. Codex uses `~/.codex/config.toml`; Claude Code uses project
`.mcp.json`; Cursor uses `.cursor/mcp.json`; VS Code Copilot editor-managed
configuration uses `.vscode/mcp.json`. Copilot's portable CLI configuration has
a separate schema; the `copilot` output is specifically the VS Code form.
See [Codex MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli),
[Claude Code plugins](https://code.claude.com/docs/en/plugins),
[Cursor MCP](https://cursor.com/docs/context/mcp), and
[VS Code MCP configuration](https://code.visualstudio.com/docs/agents/reference/mcp-configuration).

For a private tunnel, keep the same local and remote port so the HTTP Host
allowlist remains exact. An authorized SSH operator can use
`ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:8765:127.0.0.1:8765 user@approved-host`
with normal host-key verification, then connect to local loopback as above.
Do not change SSH policy, expose the listener, or forward credentials to an
untrusted host. Actual tunnel and host-specific client acceptance are separate
from the local TCP integration test. A ChatGPT hosted interactive integration
requires a separately registered reachable HTTPS MCP service with OAuth and
an approved UI contract; this skill archive is not that service.

### OAuth-compatible public resource adapter and optional UI

`agent_mcp.oauth.create_resource_app(issuer, resource, introspect)` creates a
separate public-only SDK resource server. The deployment operator must supply
an approved asynchronous introspection callable that authenticates to the
trusted issuer and verifies the access token (never trusts decoded JWT claims).
It requires canonical HTTPS URLs, exact issuer/audience, a nonexpired token,
nonempty subject/client identity, and `catalog:read`. The SDK publishes
protected resource metadata; invalid credentials fail before tool execution.
The adapter neither provisions an authorization server nor implements a login
flow or commercial entitlement. Configure TLS, bounded concurrency and trusted
proxy forwarding externally before any authorized hosting. No production server
is enabled. Synthetic introspection fixtures are not live provider acceptance.

`browse_registry` is an optional presentation tool linked to
`ui://syntyr/registry-v1.html`. The underlying public search remains usable
without UI. The widget uses the MCP Apps message bridge, filters the returned
bounded page locally and inserts metadata as text only, without external
resources or network requests. Hosted ChatGPT connection, UI review and
marketplace submission are separate gates.


For exact public source-candidate catalog IDs, `get_component(name, release,
format="tsx")` returns the same reviewed static React TSX as the source CLI
and playground download. The default remains HTML. TSX does not accept free
markup, published-release requests, premium IDs or arbitrary paths.

The process-backed `generate_glyph` tool is intentionally limited to the local
server. It is not exposed by the OAuth public resource adapter until an approved
remote execution quota and concurrency policy are qualified.

### Preflight a candidate composition

The read-only `validate_composition` tool checks a declared assembly of
canonical section IDs and separate interaction requirements. It reuses the
section composer and interaction recipe catalogs rather than defining new HTML.

```json
{
  "section_ids": ["hero-product"],
  "interactions": [
    {
      "contract": "combobox",
      "recipe": "react-aria-combobox",
      "relationship": "implementation",
      "intentions": ["filter", "select"],
      "state_hooks": ["aria-expanded"]
    }
  ],
  "stylesheets": ["syntyr.core.css", "syntyr.recipes.css", "headless/interactions.css"],
  "runtime_policy": "host-enabled",
  "release": "0.3.0-alpha.5"
}
```

The default `scriptless` policy rejects headless recipes but permits server
behavior; `host-enabled` permits optional host-side controllers. Required
stylesheet IDs are exact catalog identifiers, not a bundle coverage analysis.
Alternatives, examples and fallbacks cannot claim the original contract's
intentions or state hooks. Results describe the declared plan only, not a
rendered document, actual widget state values, a security policy, or WCAG
certification. The tool never installs, renders or executes anything. This tool is exposed by the local adapter; the separately allowlisted public OAuth resource adapter is unchanged.
