import copy
import io
import json
import unittest
from contextlib import redirect_stdout
from pathlib import Path

from agent_mcp.catalog import CANDIDATE, PUBLISHED, SyntyrCatalog
from scripts import export_api_metadata as export
from scripts import syntyr_cli

ROOT = Path(__file__).resolve().parents[1]


class ComponentChoiceTests(unittest.TestCase):
    def setUp(self):
        self.components = json.loads((ROOT / "metadata/components.json").read_text())["components"]
        api = json.loads((ROOT / "metadata/syntyr-api.json").read_text())
        self.known = {item["name"] for item in api["classes"]}

    def rejects(self, message, change):
        components = copy.deepcopy(self.components)
        change(components[0])
        with self.assertRaisesRegex(ValueError, message):
            export.validate_component_choices(components, self.known)

    def test_every_curated_component_has_valid_guidance(self):
        export.validate_component_choices(self.components, self.known)

    def test_invalid_guidance_is_rejected(self):
        def use(value):
            return lambda c: c["choose"]["instead"][0].update(use=value)
        self.rejects("exactly when and instead", lambda c: c.pop("choose"))
        self.rejects("nonempty instead", lambda c: c["choose"].update(instead=[]))
        self.rejects("nonempty single-line", lambda c: c["choose"].update(when=" "))
        self.rejects("nonempty single-line", lambda c: c["choose"]["instead"][0].update(need="a | b"))
        self.rejects("invalid alternative", lambda c: c["choose"]["instead"][0].pop("need"))
        self.rejects("something unknown", use("syn-does-not-exist"))
        self.rejects("something unknown", use("<a href=x>"))
        self.rejects("recommends itself", use("Button"))
        self.rejects("recommends itself", use("syn-button"))

    def test_guide_matches_metadata_and_shows_no_raw_markers(self):
        guide = (ROOT / "docs/choosing-components.md").read_text()
        self.assertEqual(guide, export.choosing_guide(self.components))
        for component in self.components:
            self.assertIn(f"\n### {component['name']}\n", guide)
        page = (ROOT / "docs/choosing-components.html").read_text()
        self.assertNotIn("&lt;!--", page)
        self.assertIn("Check for a better fit", page)

    def test_guidance_is_returned_for_the_candidate_only(self):
        catalog = SyntyrCatalog()
        self.assertIn("choose", catalog.get_component("Button", CANDIDATE)["component"])
        self.assertNotIn("choose", catalog.get_component("Button", PUBLISHED)["component"])
        self.assertTrue(all("choose" in c for c in catalog.search_components("", CANDIDATE)["components"]))
        self.assertTrue(all("choose" not in c for c in catalog.search_components("", PUBLISHED)["components"]))

    def test_cli_prints_the_alternatives(self):
        output = io.StringIO()
        with redirect_stdout(output):
            self.assertEqual(syntyr_cli.main(["man", "Button", "--release", CANDIDATE]), 0)
        self.assertIn("USE TO: Trigger an action", output.getvalue())
        self.assertIn("INSTEAD: Native switch", output.getvalue())


if __name__ == "__main__":
    unittest.main()
