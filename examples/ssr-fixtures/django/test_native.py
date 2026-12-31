"""Native Django rendering and HTTP method/CSRF acceptance."""
from django.test import SimpleTestCase, Client
from django.template.loader import render_to_string
from django.urls import reverse


class NativeSearchTests(SimpleTestCase):
    def setUp(self):
        self.path = reverse("syntyr-projects")

    def test_search_uses_native_template_and_casefolded_filter(self):
        response = self.client.get(self.path, {"q": "  AIRPORT  "})
        self.assertContains(response, "Airport displays")
        self.assertNotContains(response, "Station expansion")
        self.assertContains(response, "1 project found")
        self.assertContains(response, 'value="AIRPORT"', html=False)
        self.assertContains(response, 'for="syntyr-project-query"')
        self.assertContains(response, 'href="/static/css/syntyr.core.css"')

    def test_hostile_query_is_escaped_in_attribute(self):
        query = '"><img src=x onerror=alert(1)>'
        response = self.client.get(self.path, {"q": query})
        self.assertContains(response, "&quot;&gt;&lt;img src=x onerror=alert(1)&gt;")
        self.assertNotContains(response, "<img")
        self.assertContains(response, "No matching projects")

    def test_query_is_bounded(self):
        response = self.client.get(self.path, {"q": "x" * 120})
        self.assertContains(response, 'value="' + "x" * 100 + '"')
        self.assertNotContains(response, "x" * 101)

    def test_method_and_csrf_boundaries(self):
        # The public recipe is read-only; it must not accept writes even when
        # the test client bypasses CSRF. Real middleware rejects tokenless POST.
        self.assertEqual(self.client.post(self.path).status_code, 405)
        self.assertEqual(Client(enforce_csrf_checks=True).post(self.path).status_code, 403)

    def test_button_escapes_label_and_preserves_disabled_semantics(self):
        html = render_to_string("syntyr/button.html", {
            "label": "<b>untrusted</b>", "primary": True, "submit": True, "disabled": True,
        })
        self.assertIn("&lt;b&gt;untrusted&lt;/b&gt;", html)
        self.assertNotIn("<b>", html)
        self.assertIn('type="submit" disabled', html)
        self.assertIn("syn-button--primary", html)
