"""Real MCP SDK discovery and tool calls, not a mocked JSON-RPC interface."""
import asyncio
import os
import unittest

try:
    from mcp import Client
    from agent_mcp import server as adapter
except ImportError:
    Client = None
    adapter = None


@unittest.skipUnless(Client is not None, "Install optional MCP SDK to run integration")
class AgentMcpSdkTests(unittest.TestCase):
    def test_mcp_tools_are_discoverable_and_use_published_api(self):
        self.assertTrue(hasattr(adapter, "server"))
        async def run():
            async with Client(adapter.server) as client:
                listing = await client.list_tools()
                names = {tool.name for tool in listing.tools}
                self.assertGreaterEqual(names, {
                    "search_components", "get_component", "lookup_api",
                    "get_theme_tokens", "validate_markup", "get_interaction_contracts",
                    "get_interaction_recipes", "validate_composition", "search_registry", "resolve_registry", "search_assets", "get_go_export", "generate_glyph",
                    "inspect_markup", "plan_variant_changes", "plan_html_source_patches",
                })
                preflight = next(tool for tool in listing.tools if tool.name == "validate_composition")
                schema = preflight.input_schema
                item = schema["properties"]["interactions"]["items"]
                if "$ref" in item:
                    item = schema["$defs"][item["$ref"].rsplit("/", 1)[-1]]
                self.assertEqual(set(item["required"]), {"contract", "recipe", "relationship"})
                self.assertEqual(set(item["properties"]), {"contract", "recipe", "relationship", "intentions", "state_hooks"})
                self.assertEqual(set(item["properties"]["relationship"]["enum"]),
                                 {"implementation", "alternative", "fallback", "example"})
                self.assertIs(item["additionalProperties"], False)
                invalid_plan = await client.call_tool("validate_composition", {
                    "section_ids": ["hero-product"],
                    "interactions": [{"contract": "dialog", "recipe": "native-modal-dialog",
                                      "relationship": "implementation", "execute": "forbidden"}],
                    "stylesheets": ["syntyr.core.css", "syntyr.recipes.css"],
                    "release": "0.3.0-alpha.5",
                })
                self.assertTrue(invalid_plan.is_error)
                import shutil
                if shutil.which("node"):
                    glyph = await client.call_tool("generate_glyph", {"release": "0.3.0-alpha.5", "pattern": "fractal", "count": 4})
                    self.assertFalse(glyph.is_error)
                    self.assertEqual(len(glyph.structured_content["composition"]["frames"]), 4)
                    denied = await client.call_tool("generate_glyph", {"release": "0.3.0-alpha.4"})
                    self.assertTrue(denied.is_error)
                from scripts.export_go import describe
                for target in ("stdlib", "templ"):
                    export = await client.call_tool("get_go_export", {
                        "target": target, "release": "0.3.0-alpha.5",
                    })
                    self.assertFalse(export.is_error)
                    self.assertEqual(export.structured_content, describe(target, "0.3.0-alpha.5"))
                denied_export = await client.call_tool("get_go_export", {"target": "templ"})
                self.assertTrue(denied_export.is_error)
                assets = await client.call_tool("search_assets", {
                    "kind": "icon", "query": "search", "release": "0.3.0-alpha.5",
                })
                self.assertFalse(assets.is_error)
                self.assertIn("search", [i["id"] for i in assets.structured_content["items"]])
                components = await client.call_tool("search_assets", {
                    "kind": "component", "query": "shimmer", "release": "0.3.0-alpha.5",
                })
                self.assertFalse(components.is_error)
                self.assertIn("catalog-button-motion-title", [i["id"] for i in components.structured_content["items"]])
                for ident, module in (("catalog-button-motion-title", "syntyr.motion.css"),
                                      ("catalog-image-bento-title", "syntyr.recipes.css")):
                    example = await client.call_tool("get_component", {"name": ident, "release": "0.3.0-alpha.5"})
                    self.assertFalse(example.is_error)
                    self.assertIn(module, example.structured_content["component"]["stylesheets"])
                    self.assertTrue(example.structured_content["component"]["html"])
                    typed = await client.call_tool("get_component", {
                        "name": ident, "release": "0.3.0-alpha.5", "format": "tsx",
                    })
                    self.assertFalse(typed.is_error)
                    self.assertIn("export default function CatalogExample()", typed.structured_content["component"]["tsx"])
                    self.assertNotIn("html", typed.structured_content["component"])
                    rejected = await client.call_tool("get_component", {"name": ident, "format": "tsx"})
                    self.assertTrue(rejected.is_error)
                    denied = await client.call_tool("get_component", {"name": ident})
                    self.assertTrue(denied.is_error)
                registry = await client.call_tool("search_registry", {
                    "query": "activity", "release": "0.3.0-alpha.5",
                })
                self.assertFalse(registry.is_error)
                self.assertEqual(registry.structured_content["license"], "MIT")
                resolved = await client.call_tool("resolve_registry", {
                    "name": "react-primitives", "release": "0.3.0-alpha.5", "host": "react",
                })
                self.assertFalse(resolved.is_error)
                self.assertEqual(resolved.structured_content["order"], ["core", "react-primitives"])
                denied = await client.call_tool("resolve_registry", {
                    "name": "react-primitives", "release": "0.3.0-alpha.5",
                })
                self.assertTrue(denied.is_error)
                contracts = await client.call_tool("get_interaction_contracts", {
                    "name": "dialog", "release": "0.3.0-alpha.5",
                })
                self.assertFalse(contracts.is_error)
                self.assertEqual(contracts.structured_content["contracts"][0]["id"], "dialog")
                recipes = await client.call_tool("get_interaction_recipes", {
                    "contract": "combobox", "release": "0.3.0-alpha.5",
                })
                self.assertFalse(recipes.is_error)
                self.assertEqual({r["id"] for r in recipes.structured_content["recipes"]},
                                 {"native-select", "react-aria-combobox", "optional-application-controls"})
                plan = await client.call_tool("validate_composition", {
                    "section_ids": ["hero-product"], "interactions": [],
                    "stylesheets": ["syntyr.core.css"], "release": "0.3.0-alpha.5",
                })
                self.assertFalse(plan.is_error)
                self.assertFalse(plan.structured_content["valid"])
                self.assertEqual(plan.structured_content["missing_stylesheets"], ["syntyr.recipes.css"])
                plan_valid = await client.call_tool("validate_composition", {
                    "section_ids": ["hero-product"], "interactions": [],
                    "stylesheets": ["syntyr.core.css", "syntyr.recipes.css"],
                    "release": "0.3.0-alpha.5",
                })
                self.assertFalse(plan_valid.is_error)
                self.assertTrue(plan_valid.structured_content["valid"])
                unavailable_recipes = await client.call_tool("get_interaction_recipes", {})
                self.assertTrue(unavailable_recipes.is_error)
                unavailable = await client.call_tool("get_interaction_contracts", {})
                self.assertTrue(unavailable.is_error)
                result = await client.call_tool("lookup_api", {
                    "name": "syn-button--primary", "release": "0.3.0-alpha.4",
                })
                self.assertFalse(result.is_error)
                structured = result.structured_content
                self.assertEqual(structured["release_status"], "published")
                self.assertEqual(structured["entry"]["stylesheet"], "syntyr.core.css")
                invalid = await client.call_tool("get_component", {
                    "name": "Form compositions", "release": "0.3.0-alpha.4",
                })
                self.assertTrue(invalid.is_error)
                self.assertIn("unavailable", str(invalid.content).lower())
                check = await client.call_tool("validate_markup", {
                    "html": '<button class="syn-buttn" data-syn-theme="industrial">Go</button>',
                    "release": "0.3.0-alpha.4", "stylesheets": ["syntyr.core.css"],
                })
                self.assertFalse(check.is_error)
                result = check.structured_content
                self.assertEqual(result["unknown_classes"], ["syn-buttn"])
                self.assertEqual({d["code"] for d in result["diagnostics"]},
                                 {"unknown-class", "invalid-attribute-value"})
                typo = next(d for d in result["diagnostics"] if d["code"] == "unknown-class")
                self.assertIn("syn-button", [s["name"] for s in typo["suggestions"]])
                published_inspect = await client.call_tool("inspect_markup", {
                    "html": "<p>Hi</p>", "release": "0.3.0-alpha.4",
                })
                self.assertTrue(published_inspect.is_error)
                if os.environ.get("SYNTYR_HTML_INSPECTOR"):
                    inspected = await client.call_tool("inspect_markup", {
                        "html": '<button class="syn-button">Go</button>',
                        "release": "0.3.0-alpha.5", "selector": "button",
                    })
                    self.assertFalse(inspected.is_error)
                    self.assertEqual(inspected.structured_content["elements"][0]["components"], ["Button"])
                    html = '<button class="syn-button syn-button--primary">Go</button>'
                    snapshot = await client.call_tool("inspect_markup", {
                        "html": html, "release": "0.3.0-alpha.5", "selector": "button",
                    })
                    report = snapshot.structured_content
                    request = {"html": html, "release": "0.3.0-alpha.5",
                               "document_sha256": report["document_sha256"],
                               "operations": [{"element_id": report["elements"][0]["element_id"],
                                               "selector": "button", "from": "syn-button--primary",
                                               "to": "syn-button--outline"}]}
                    plan = await client.call_tool("plan_variant_changes", request)
                    self.assertFalse(plan.is_error)
                    self.assertTrue(plan.structured_content["preview_only"])
                    self.assertEqual(plan.structured_content["changes"][0]["after"], "syn-button syn-button--outline")
                    patch = await client.call_tool("plan_html_source_patches", request)
                    self.assertFalse(patch.is_error)
                    self.assertTrue(patch.structured_content["validation"]["valid"])
                    self.assertEqual(patch.structured_content["patches"][0]["replacement"], "syn-button--outline")
                    request["operations"] *= 2
                    duplicate = await client.call_tool("plan_variant_changes", request)
                    self.assertTrue(duplicate.is_error)
                for tool in listing.tools:
                    self.assertIs(tool.annotations.read_only_hint, True)
        asyncio.run(run())


if __name__ == "__main__":
    unittest.main()
