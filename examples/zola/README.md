# Syntyr + Zola

A fictional, script-free content-site source starter. Export from the repository
root after building the current CSS candidate:

```sh
python3 scripts/build.py
python3 scripts/export_zola_starter.py --output /tmp/syntyr-zola
cd /tmp/syntyr-zola
sha256sum -c SHA256SUMS
zola build
zola serve
```

For a custom deployment and palette, pass both options at export time:

```sh
python3 scripts/export_zola_starter.py --output /tmp/syntyr-noir --theme noir --base-url https://example.com/docs/
```

Choose `--preset documentation` (default), `blog`, `portfolio` or
`business`. Each uses the same native layouts and an independent Markdown
content tree; the blog adds dated posts and an Atom feed.

These options are included in the exported configuration's checksum.
The default fictional content remains noindexed.

Only Zola is required after export (tested with Zola 0.23.6). The source archive carries its own exact
semantic CSS bundle and MIT license; the alpha.5 source candidate is not a
published release. Set `base_url` to the real site URL, including any subpath,
before publishing. The default URL is a reserved example domain. Choose a
Syntyr theme with `extra.syntyr_theme`; set `extra.demo_noindex = false` only
after replacing the fictional content.

From the Syntyr checkout, verify the generated output using:

```sh
python3 scripts/verify_static_generators.py /tmp/syntyr-zola/public --base-path /syntyr-zola/ --site-origin https://example.com
```

The verifier accepts absolute stylesheet URLs only for the explicitly specified
site origin. No external runtime, fonts or stylesheets are necessary.

### Feed discovery

The blog preset uses Zola's native Atom feed by default. To publish RSS or
both built-in formats, set the top-level `feed_filenames` list in config.toml
to `["rss.xml"]` or `["atom.xml", "rss.xml"]`. The base layout advertises
only configured built-in feed names with the appropriate MIME types. For
custom feed filenames/templates, provide matching discovery markup yourself.

From the Syntyr checkout, run the optional native feed regression:

```sh
ZOLA_BIN=/path/to/zola python3 tests/zola_feed_acceptance.py
```
