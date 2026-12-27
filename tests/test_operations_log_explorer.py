"""Behavior and HTTP boundary for the optional operations explorer."""
import sys
from pathlib import Path
import unittest
import threading
from urllib.request import urlopen, Request
from urllib.error import HTTPError
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "examples"))
import operations_insights_server as app

class ExplorerTests(unittest.TestCase):
    def test_combine_query_level_and_time_window(self):
        page = app.render("q=worker&level=error&range=1h")
        self.assertIn("1 of 4 events", page)
        self.assertIn("Worker retry exhausted", page)
        self.assertNotIn("Gateway admitted", page)
        self.assertIn('value="worker"', page)
        self.assertIn('value="error" selected', page)
        self.assertIn('value="1h" selected', page)

    def test_inspector_cannot_select_filtered_out_event(self):
        page = app.render("level=info&selected=e2")
        self.assertNotIn("Worker retry exhausted", page)
        self.assertNotIn('id="inspector"', page)
        self.assertIn("Select a visible event", page)

    def test_selection_preserves_filters_and_escapes_payload(self):
        page = app.render("q=worker&level=error&selected=e2")
        self.assertIn('id="inspector"', page)
        self.assertIn("q=worker&amp;level=error&amp;range=24h&amp;selected=e2", page)
        self.assertIn("&lt;sample&gt;", page)
        self.assertNotIn("<sample>", page)
        self.assertNotIn("<script", page.lower())

    def test_empty_and_untrusted_filters(self):
        page = app.render("q=%3Cscript%3E&level=invalid&range=invalid")
        self.assertIn("0 of 4 events", page)
        self.assertIn("&lt;script&gt;", page)
        self.assertNotIn("<script>", page)
        self.assertIn("No matching events", page)
        self.assertLess(len(app.render("q=" + "a"*20000)), 14000)

    def test_http_allowlist_and_read_only(self):
        server = app.create_server(0)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        base = "http://127.0.0.1:" + str(server.server_port)
        try:
            with urlopen(base + "/?level=error") as result:
                self.assertIn(b"Worker retry exhausted", result.read())
                self.assertIn("default-src 'none'", result.headers["Content-Security-Policy"])
            with urlopen(base + "/dist/syntyr.core.css") as result:
                self.assertIn("text/css", result.headers["Content-Type"])
            for path in ("/.env", "/README.md", "/dist/../.git/config"):
                with self.assertRaises(HTTPError) as ctx:
                    urlopen(base + path)
                self.assertEqual(ctx.exception.code, 404)
                ctx.exception.close()
            with self.assertRaises(HTTPError) as ctx:
                urlopen(Request(base + "/", data=b"x", method="POST"))
            self.assertEqual(ctx.exception.code, 405)
            ctx.exception.close()
        finally:
            server.shutdown()
            thread.join(5)
            server.server_close()
