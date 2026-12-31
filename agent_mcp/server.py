"""Optional local MCP server for Syntyr's published CSS API.

Install the official MCP Python SDK separately; the @syntyr/css npm package,
CSS assets, website, and build never import this adapter.
"""
from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

from mcp.server import MCPServer
from mcp.types import ToolAnnotations
from mcp.server.mcpserver.exceptions import ToolError

from .catalog import CatalogError, SyntyrCatalog, PUBLISHED
from .html_inspector import inspect_markup as inspect_literal_markup, plan_variants, plan_source_patches

catalog = SyntyrCatalog()
READ_ONLY = ToolAnnotations(readOnlyHint=True, destructiveHint=False, idempotentHint=True, openWorldHint=False)


def checked(method, *args):
    try:
        return method(*args)
    except CatalogError as error:
        # Expected invalid release/component input is a client-visible tool
        # error, not a hidden stack trace or a fabricated result.
        raise ToolError(str(error)) from None
server = MCPServer("Syntyr CSS", instructions=(
    "Read-only CSS component reference. Pin release explicitly. "
    "Default release is published 0.3.0-alpha.4. "
    "Release 0.3.0-alpha.5 is an unreleased source candidate. "
    "Never fabricate selectors, runtime behavior, or payment entitlements."
))


@server.tool(annotations=READ_ONLY, structured_output=True)
def generate_glyph(release: str, format: str = "json", family: str = "braille",
                   pattern: str = "wave", columns: int = 8, rows: int = 3,
                   count: int = 8, seed: int = 1) -> dict[str, Any]:
    """Generate bounded deterministic public alpha.5 candidate glyph assets locally. No files or network."""
    return checked(catalog.generate_glyph, release, format, family, pattern, columns, rows, count, seed)


@server.tool(annotations=READ_ONLY, structured_output=True)
def search_assets(kind: str, query: str = "", release: str = PUBLISHED, offset: int = 0) -> dict[str, Any]:
    """Discover public source-candidate component examples, animations, icons and block templates."""
    return checked(catalog.search_assets, kind, query, release, offset)


@server.tool(annotations=READ_ONLY, structured_output=True)
def search_registry(query: str = "", release: str = PUBLISHED, offset: int = 0) -> dict[str, Any]:
    """Discover public candidate registry items, formats and explicit dependencies."""
    return checked(catalog.search_registry, query, release, offset)


@server.tool(annotations=READ_ONLY, structured_output=True)
def resolve_registry(name: str, release: str = PUBLISHED, host: str = "html") -> dict[str, Any]:
    """Plan a public registry dependency closure without installing files."""
    return checked(catalog.resolve_registry, name, release, host)


@server.tool(annotations=READ_ONLY, structured_output=True)
def get_go_export(target: str, release: str = PUBLISHED) -> dict[str, Any]:
    """Inspect a public source-candidate Go export manifest (stdlib or templ)."""
    return checked(catalog.get_go_export, target, release)


@server.tool(annotations=READ_ONLY, structured_output=True)
def search_components(query: str = "", release: str = PUBLISHED) -> dict[str, Any]:
    """Search curated, verified Syntyr components and required CSS files."""
    return checked(catalog.search_components, query, release)


@server.tool(annotations=READ_ONLY, structured_output=True)
def get_component(name: str, release: str = PUBLISHED, format: str = "html") -> dict[str, Any]:
    """Retrieve native HTML or opt-in typed static React TSX for an exact public candidate catalog ID."""
    return checked(catalog.get_component, name, release, format)


@server.tool(annotations=READ_ONLY, structured_output=True)
def get_interaction_contracts(name: str = "", release: str = PUBLISHED) -> dict[str, Any]:
    """List or inspect candidate-only UI anatomy, state hooks and behavior ownership."""
    return checked(catalog.get_interaction_contracts, name, release)


@server.tool(annotations=READ_ONLY, structured_output=True)
def get_interaction_recipes(contract: str = "", release: str = PUBLISHED) -> dict[str, Any]:
    """Discover candidate-only implementation, alternative and fallback recipe references."""
    return checked(catalog.get_interaction_recipes, contract, release)


class CompositionInteraction(BaseModel):
    """A bounded, explicitly declared recipe/contract relationship."""
    model_config = ConfigDict(extra="forbid", strict=True)

    contract: str = Field(min_length=1, max_length=128)
    recipe: str = Field(min_length=1, max_length=128)
    relationship: Literal["implementation", "alternative", "fallback", "example"]
    intentions: list[str] = Field(default_factory=list, max_length=40)
    state_hooks: list[str] = Field(default_factory=list, max_length=40)


@server.tool(annotations=READ_ONLY, structured_output=True)
def validate_composition(section_ids: list[str], interactions: list[CompositionInteraction],
                         stylesheets: list[str], runtime_policy: Literal["scriptless", "host-enabled"] = "scriptless",
                         release: str = PUBLISHED) -> dict[str, Any]:
    """Preflight candidate section IDs, declared interaction requirements and CSS modules."""
    return checked(catalog.validate_composition, section_ids,
                   [entry.model_dump() for entry in interactions], stylesheets, runtime_policy, release)


@server.tool(annotations=READ_ONLY, structured_output=True)
def lookup_api(name: str, release: str = PUBLISHED) -> dict[str, Any]:
    """Look up a concrete syn-* class or --syn-* token in the chosen release."""
    return checked(catalog.lookup_api, name, release)


@server.tool(annotations=READ_ONLY, structured_output=True)
def get_theme_tokens(query: str = "", release: str = PUBLISHED) -> dict[str, Any]:
    """List verified CSS theme properties; not computed or invented values."""
    return checked(catalog.get_theme_tokens, query, release)


@server.tool(annotations=READ_ONLY, structured_output=True)
def validate_markup(html: str, release: str = PUBLISHED,
                    stylesheets: list[str] | None = None,
                    contracts: bool = False) -> dict[str, Any]:
    """Validate literal markup; return pinned-release diagnostics and repair hints, not WCAG.

    Set contracts=true with the source candidate to also check curated component rules.
    """
    return checked(catalog.validate_markup, html, release, stylesheets, contracts)


@server.tool(annotations=READ_ONLY, structured_output=True)
def inspect_markup(html: str, release: str, selector: str = "") -> dict[str, Any]:
    """Inspect candidate-only literal HTML with an optional configured local binary."""
    return checked(inspect_literal_markup, html, release, selector)


@server.tool(annotations=READ_ONLY, structured_output=True)
def plan_variant_changes(html: str, release: str, document_sha256: str,
                         operations: list[dict[str, str]]) -> dict[str, Any]:
    """Preview up to eight independent variant changes against one inspected snapshot."""
    return checked(plan_variants, html, release, document_sha256, operations)


@server.tool(annotations=READ_ONLY, structured_output=True)
def plan_html_source_patches(html: str, release: str, document_sha256: str,
                             operations: list[dict[str, str]]) -> dict[str, Any]:
    """Preview exact source patches and validate the combined literal HTML."""
    return checked(plan_source_patches, html, release, document_sha256, operations)

from .widget import register_widget
register_widget(server, search_registry, READ_ONLY)


if __name__ == "__main__":
    server.run()
