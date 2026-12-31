"""Native Zola feed-discovery integration; requires an explicit ZOLA_BIN."""
from html.parser import HTMLParser
import os
from pathlib import Path
import subprocess
import sys
import tempfile
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from scripts.export_zola_starter import export
from scripts.verify_static_generators import verify_static_site


class Feeds(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = {}

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and a.get("rel") == "alternate" and a.get("type") in {
            "application/atom+xml", "application/rss+xml"
        }:
            self.links[a["href"]] = a["type"]


def main():
    zola = os.environ["ZOLA_BIN"]
    base = "https://example.com/docs/"
    mime = {"atom.xml": "application/atom+xml", "rss.xml": "application/rss+xml"}
    for enabled, names in ((True, None), (True, ["atom.xml"]), (True, ["rss.xml"]),
                           (True, ["atom.xml", "rss.xml"]), (False, ["atom.xml"])):
        with tempfile.TemporaryDirectory() as work:
            site = Path(work) / "site"
            export(site, preset="blog", base_url=base)
            config = site / "config.toml"
            if names is not None:
                config.write_text(config.read_text().replace(
                    "generate_feeds = true",
                    f"generate_feeds = {str(enabled).lower()}\nfeed_filenames = {names!r}"
                ))
            subprocess.run([zola, "build"], cwd=site, check=True)
            out = site / "public"
            verify_static_site(out, base_path="/docs/", site_origin="https://example.com")
            expected = {base + name: mime[name] for name in (names if names is not None else ["atom.xml"])} if enabled else {}
            for html in out.rglob("*.html"):
                parser = Feeds()
                parser.feed(html.read_text())
                assert parser.links == expected, (html, parser.links, expected)
            for href in expected:
                name = Path(urlsplit(href).path).name
                root = ET.parse(out / name).getroot()
                assert root.tag == ("{http://www.w3.org/2005/Atom}feed" if name == "atom.xml" else "rss")
            for name in set(mime) - {Path(urlsplit(h).path).name for h in expected}:
                assert not (out / name).exists(), name
            print("PASS", enabled, names)


if __name__ == "__main__":
    main()
