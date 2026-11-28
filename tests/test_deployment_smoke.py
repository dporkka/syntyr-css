from pathlib import Path
from tempfile import TemporaryDirectory
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import unittest
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from deployment_smoke import check_site, SmokeError

class DeploymentSmokeTests(unittest.TestCase):
    def test_real_http_server_checks_routes_assets_and_missing_page(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "about").mkdir()
            (root / "index.html").write_text("<h1>Home</h1>")
            (root / "about/index.html").write_text("<h1>About</h1>")
            (root / "site.css").write_text("body{}")
            (root / "logo.svg").write_text("<svg/>")
            class Handler(SimpleHTTPRequestHandler):
                def __init__(self, *a, **kw):
                    super().__init__(*a, directory=root, **kw)
                def log_message(self, *a):
                    pass
            with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
                thread = Thread(target=server.serve_forever, daemon=True)
                thread.start()
                try:
                    origin = f"http://127.0.0.1:{server.server_port}"
                    report = check_site(root, origin)
                    self.assertEqual(report["checked"], 5)
                    self.assertEqual(report["status"], "passed")
                    self.assertIn("/about/", report["paths"])
                    self.assertIn("/logo.svg", report["paths"])
                    with self.assertRaises(SmokeError):
                        check_site(root, origin + "/about")
                finally:
                    server.shutdown()
                    thread.join()

    def test_rejects_insecure_remote_origins_and_secret_sources(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "index.html").write_text("test")
            for url in ("http://example.com", "https://a:b@example.com", "https://example.com/?q=x"):
                with self.assertRaises(SmokeError):
                    check_site(root, url)
            (root / ".env").write_text("private")
            with self.assertRaises(SmokeError):
                check_site(root, "https://example.com")

    def test_fails_on_asset_html_fallback_or_stale_bytes(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp) / "expected"
            actual = Path(tmp) / "actual"
            root.mkdir()
            actual.mkdir()
            for path in (root, actual):
                (path / "index.html").write_text("<h1>Home</h1>")
            (root / "site.css").write_text("body{}")
            (actual / "site.css").write_text("body{color:red}")
            class Handler(SimpleHTTPRequestHandler):
                def __init__(self,*a,**kw):
                    super().__init__(*a,directory=actual,**kw)
                def log_message(self,*a):
                    pass
            with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server:
                thread=Thread(target=server.serve_forever,daemon=True)
                thread.start()
                try:
                    with self.assertRaisesRegex(SmokeError,"site.css"):
                        check_site(root,f"http://127.0.0.1:{server.server_port}")
                finally:
                    server.shutdown()
                    thread.join()

    def test_reports_access_denial_redirect_and_soft_404_as_failures(self):
        from http.server import BaseHTTPRequestHandler
        for mode, message in (("denied", "403"), ("redirect", "302"), ("fallback", "expected HTTP 404")):
            with self.subTest(mode=mode), TemporaryDirectory() as tmp:
                root = Path(tmp)
                (root / "index.html").write_bytes(b"<h1>Home</h1>")
                class Handler(BaseHTTPRequestHandler):
                    def do_GET(self):
                        if mode == "denied":
                            self.send_response(403)
                        elif mode == "redirect":
                            self.send_response(302)
                            self.send_header("Location", "https://example.com/")
                        else:
                            self.send_response(200)
                            self.send_header("Content-Type", "text/html")
                        self.end_headers()
                        if mode == "fallback":
                            self.wfile.write(b"<h1>Home</h1>")
                    def log_message(self,*a):
                        pass
                with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server:
                    thread=Thread(target=server.serve_forever,daemon=True)
                    thread.start()
                    try:
                        with self.assertRaisesRegex(SmokeError,message):
                            check_site(root,f"http://127.0.0.1:{server.server_port}")
                    finally:
                        server.shutdown()
                        thread.join()

    def test_custom_error_document_is_checked_at_missing_route_not_direct_url(self):
        from http.server import BaseHTTPRequestHandler
        for stale in (False, True):
            with self.subTest(stale=stale), TemporaryDirectory() as tmp:
                root = Path(tmp)
                (root / "index.html").write_bytes(b"<h1>Home</h1>")
                (root / "404.html").write_bytes(b"<h1>Not found</h1>")
                class Handler(BaseHTTPRequestHandler):
                    def do_GET(self):
                        if self.path == "/404.html":
                            self.send_response(308)
                            self.send_header("Location", "/404")
                            self.end_headers()
                            return
                        self.send_response(200 if self.path == "/" else 404)
                        self.send_header("Content-Type", "text/html")
                        self.end_headers()
                        self.wfile.write(b"<h1>Home</h1>" if self.path == "/" else
                                         b"Stale error" if stale else b"<h1>Not found</h1>")
                    def log_message(self,*a):
                        pass
                with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server:
                    thread = Thread(target=server.serve_forever,daemon=True)
                    thread.start()
                    try:
                        origin = f"http://127.0.0.1:{server.server_port}"
                        if stale:
                            with self.assertRaisesRegex(SmokeError, "404.html"):
                                check_site(root, origin)
                        else:
                            self.assertEqual(check_site(root, origin)["checked"], 2)
                    finally:
                        server.shutdown()
                        thread.join()
