"""Contracts for fixed-snapshot job analytics and selection."""
import sys
from pathlib import Path
import unittest
import threading
from urllib.request import urlopen
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "examples"))
import operations_insights_server as app

class JobAnalytics(unittest.TestCase):
    def test_equal_adjacent_periods_are_nonoverlapping(self):
        current, previous = app.job_periods("1h")
        self.assertEqual([j.id for j in current], ["j1", "j2"])
        self.assertEqual([j.id for j in previous], ["j3"])
        self.assertTrue(set(current).isdisjoint(previous))
        current, previous = app.job_periods("24h")
        self.assertEqual(len(current), 4)
        self.assertEqual(len(previous), 2)

    def test_breakdown_and_delta_use_actual_period_counts(self):
        page = app.render_analytics("range=1h")
        self.assertIn("2 current jobs", page)
        self.assertIn("1 previous job", page)
        self.assertIn("+1 job", page)
        self.assertIn("100% increase", page)
        self.assertIn("Successful: 1", page)
        self.assertIn("Failed: 1", page)
        self.assertIn("Running: 0", page)
        self.assertEqual(app.delta(1, 0), "+1 job; percentage unavailable (zero baseline)")
        self.assertEqual(app.delta(0, 0), "0 jobs; percentage unavailable (zero baseline)")

    def test_selected_job_timeline_and_filter_boundary(self):
        page = app.render_analytics("range=1h&selected=j2")
        self.assertIn('id="job-timeline"', page)
        self.assertIn("Admission accepted", page)
        self.assertIn("Execution failed", page)
        self.assertIn("range=1h&amp;selected=j2", page)
        self.assertNotIn('id="job-timeline"', app.render_analytics("range=1h&selected=j3"))
        self.assertNotIn("<script", page.lower())
        self.assertIn("Fictional", page)

    def test_http_route_read_only(self):
        with app.create_server(0) as server:
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                with urlopen(f"http://127.0.0.1:{server.server_port}/analytics?range=1h&selected=j1") as r:
                    self.assertIn(b"Job timeline", r.read())
                    self.assertIn("default-src 'none'", r.headers["Content-Security-Policy"])
            finally:
                server.shutdown()
                thread.join(5)
