# Optional Syntyr HTML inspector (experimental)

Read-only, local HTML inspection using goquery and Cascadia. This independently
removable Go module is not part of the CSS build, npm package, or browser
runtime. Requires Go 1.26 or newer. The catalog is the repository's existing
`metadata/components.json`; no second component registry is maintained.

From the repository root:

```sh
(cd tools/html-inspector && go build -o /tmp/syntyr-html-inspect .)
/tmp/syntyr-html-inspect examples/operations-console.html
/tmp/syntyr-html-inspect --selector '.syn-app-shell' examples/operations-console.html
/tmp/syntyr-html-inspect --selector 'main > button, nav a' examples/operations-console.html
(cd tools/html-inspector && go test ./... && go vet ./...)
```

The standalone CLI also accepts `-` for stdin and `--limit N` for a bounded
report; zero (default) is unlimited. The `truncated` flag is true only if
additional matching elements were omitted.

Optional integration with the existing source-checkout agent CLI:

```sh
export SYNTYR_HTML_INSPECTOR=/tmp/syntyr-html-inspect
python3 scripts/syntyr_agent.py inspect-html --release 0.3.0-alpha.5 --selector '.syn-app-shell' examples/operations-console.html
```

This command and the optional MCP tool require an explicit candidate release,
limit HTML to 20,000 characters, return at most 40 elements, and do not build
or discover executables automatically. See [the MCP README](../../agent_mcp/README.md).

Use `--catalog FILE` to explicitly select a matching version 1 component catalog.
The default inventory finds elements with literal `syn-*` class tokens;
an explicit CSS selector can also select unstyled elements. JSON reports contain
the catalog source version, selected elements in document order, Syntyr class
tokens, matching curated component names, and matching recipe slot counts.
Recipe slots are checked within their root, excluding nested instances of the
same recipe and inert template content. A missing required or repeated
nonrepeatable slot is advisory (`missing` or `multiple`); otherwise `ok`.
Successful inspections exit zero, input/selector/catalog failures exit 2.
Use `--strict-recipes` in CI to exit 1 when any **selected** recipe reports a
slot violation. JSON is still emitted before the failure; default inspections
remain advisory. Strict mode rejects nonzero `--limit` to prevent false passes
from truncated reports. It also rejects variant preview and combined-proof flags. This is not a complete accessibility or HTML validator.

The catalog is curated, not exhaustive. This tool analyzes rendered static HTML
or fragments (up to 8 MiB), not JSX, Go templates, browser state, computed CSS,
accessibility conformance, or arbitrary framework source. Selector support
is Cascadia's static selector subset; HTML5 parsing can normalize source
markup. Recipe checks are structural hints, not a complete component contract.
No source changes, full HTML output, network fetching, or automatic repairs occur.
The JSON schema is experimental. Inspection also returns a SHA-256 digest of
the exact input bytes and an `element_id` for each selected parsed element.
IDs are document-order ordinals independent of selector and output limit; they
are valid only against that exact input digest and the same inspector version.
They are not DOM id attributes, persistent editor identifiers or source offsets.
HTML5 parsing can insert implicit elements and discard duplicate attributes.

## Preview a curated class variant (experimental)

The standalone CLI can propose a **single decoded class-attribute replacement**.
Inspect first, then copy the digest and element ID from the JSON report:

```sh
/tmp/syntyr-html-inspect --selector '.syn-button--primary' page.html
/tmp/syntyr-html-inspect --selector '.syn-button--primary' \
  --document-sha256 DIGEST_FROM_REPORT --element-id ID_FROM_REPORT \
  --preview-from syn-button--primary --preview-to syn-button--outline page.html
```

The result reports `before`, `after`, `attribute: "class"` and
`preview_only: true`. No HTML is serialized or written. It requires a matching
digest and selector, exactly one base class and original modifier, and two
known modifiers from the same curated class family; competing modifiers,
unknown variants, and recognizable dynamic class expressions are refused.
All unrelated decoded class tokens and whitespace are preserved. The result is
a semantic suggestion, not a source patch: HTML parsing decodes entities,
normalizes line endings, and uses the effective first duplicate attribute.
Do not apply the plan automatically or interpret IDs as byte offsets.
The preview checks class-family membership, not visual compatibility or
complete component semantics. The MCP and agent CLI also expose bounded multi-operation previews.
Save a local JSON request with the inspected `document_sha256` and an
`operations` array of objects containing `element_id`, `selector`, `from`,
and `to`, then run:

```sh
python3 scripts/syntyr_agent.py plan-html --release 0.3.0-alpha.5 --request plan.json page.html
```

The MCP tool is `plan_variant_changes`. The planner permits at most eight
distinct targets and rejects the entire request if any operation fails.
It never applies changes. For exact literal token edits, append
`--source-patches` to the agent CLI command, or call the MCP
`plan_html_source_patches` tool. The standalone single-variant preview accepts
`--source-patch`. The Go proof reparses candidate edits and compares the tree
to the expected single-attribute mutation; ambiguous or unsupported syntax
fails closed. Each patch is a zero-based UTF-8 byte range with exclusive end,
expected bytes and replacement. The agent planner combines non-overlapping
patches in memory, reports the candidate digest, unified diff and canonical
static contract/semantic validation. Source patch mode has an 80,000-byte
Go input limit and at most 16 candidate edits per operation; encoded class
values and duplicate class attributes are intentionally unsupported.
Source-patch plans also verify the entire combined candidate DOM against all
intended mutations. The standalone Go tool and MCP remain preview-only.

### Materialize an explicitly approved candidate

Review the source-patch plan and its static diagnostics first. Copy the
`result_sha256` from that plan into the local CLI command:

```sh
python3 scripts/syntyr_agent.py apply-html --release 0.3.0-alpha.5 \
  --request plan.json --approve-result-sha256 APPROVED_RESULT_DIGEST \
  --output candidate.html page.html
```

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:faa2f3f73d37df03c3a0669b081323a57b02eccd5ec767e948c383e3a3c5ceb3 -->

This recomputes the plan against the current source, verifies the combined
DOM and static contract, checks the exact candidate digest, and atomically
publishes a **new** .html file using an exclusive hard link. The original
is not overwritten; existing outputs and symlink paths are rejected.
Requires a local filesystem supporting hard links and a trusted output
directory. In-place edits, automatic application, browser validation,
and a hostile-filesystem sandbox are not supported. Delete the candidate
to roll back; replacing the source remains a separate human decision.

If publication succeeds but staging cleanup fails, the CLI returns success
with a `cleanup_warning` identifying the leftover staging file. After an
interrupted apply, compare the SHA-256 of any existing candidate with the
approved digest before deciding whether to retry. The CLI refuses to replace
an existing candidate.

<!-- /coderabbit-ai-generated:v1 -->

 Use the existing
`python3 scripts/syntyr_check.py FILE` for canonical class, attribute,
stylesheet and optional semantic validation.

### Experimental native literal validation

The validator probe is developer-only. It is not wired to MCP transport.
Python remains authoritative for all public diagnostics. Semantic checks now
participate in the differential oracle; ambiguous source syntax can defer. The Python oracle
generates the original 100 example documents and edge/design/semantic cases,
and the Go differential test asserts exact diagnostic objects or specifically
enumerated deferrals. From the repository root:

```sh
oracle=$(mktemp)
PYTHONHASHSEED=0 python3 -B benchmarks/native/validator_corpus.py > "$oracle"
(cd tools/html-inspector && SYNTYR_PROBE_CORPUS="$oracle" go test -count=1 -race ./...)
rm "$oracle"
```

This is a diagnostic parity gate, not a throughput threshold. Performance
measurement is opt-in and requires a separate explicit output path via
SYNTYR_PROBE_SUPPORTED. No new CSS or browser runtime dependencies.


To compare a local file without changing canonical diagnostics or exit status:

```sh
SYNTYR_HTML_INSPECTOR=/absolute/path/to/trusted/inspector \
  python3 scripts/syntyr_check.py --native-shadow --semantic file.html
```

The explicit flag runs the local Go binary on a bounded JSON request and reports
match, mismatch or deferral on stderr. Python always supplies the result.
Explicit stylesheet overrides are not shadowed yet. No native server, remote
tool exposure, automatic binary installation or network calls are added.


Use `--native-worker` instead of `--native-shadow` for multi-file local
comparisons. On POSIX a single owned child receives one release contract
and up to 256 strictly ordered requests. The client checks the contract
SHA-256 and sequence on every reply, caps request and response frames at
2 MiB, and kills/reaps the child on timeout or protocol failure. Non-POSIX,
unsupported HTML, missing binary, explicit stylesheet overrides and exhausted
sessions retain canonical Python behavior. No persistent daemon or MCP endpoint
is created; Python remains authoritative even for an exact match.

### Experimental public catalog snapshots

Export from the canonical public source checkout, pin its bytes, and run the
read-only native lookup or registry dependency resolver:

```sh
python3 benchmarks/native/catalog_snapshot.py 0.3.0-alpha.5 > /tmp/syntyr-catalog.json
digest=$(sha256sum /tmp/syntyr-catalog.json | cut -d' ' -f1)
./syntyr-html-inspect --catalog-query 0.3.0-alpha.5 "$digest" lookup syn-button < /tmp/syntyr-catalog.json
./syntyr-html-inspect --catalog-query 0.3.0-alpha.5 "$digest" resolve livewire-form livewire < /tmp/syntyr-catalog.json
```

This is not a standalone distribution or native installer. The snapshot comes
from the canonical Python public catalog, never the commercial repositories.
The caller-pinned digest establishes snapshot identity, not publisher
authenticity. Only the explicit source candidate supports registry discovery.
No network, filesystem acquisition, writes, arbitrary paths or MCP exposure.

### Offline registry installer

The Python unified CLI now exposes `list`, dry-run `add`, explicit `add --apply`
and `verify`. Native server recipes require `--host`. Existing consumer files
are never intentionally overwritten. A schema-1 lock records local installed
file digests; it is not a signature or an authorization token. A cooperating
installer guard serializes writes and stages complete assets before no-clobber publication. Published assets
are never removed by failure recovery; retry the same item to complete it. A crash can leave a guard, private staging directory and/or complete copied files;
inspect and reconcile manually before removing a stale guard. This does not
claim power-loss atomicity or protection against a hostile process concurrently
replacing project directories. The original CSS archive is unaffected.

### Embedded read-only native CLI

Build the existing Go tool with its checked-in public release snapshots:

```sh
python3 -B benchmarks/native/build_distribution.py --check
(cd tools/html-inspector && CGO_ENABLED=0 go build -trimpath -buildvcs=false -o /tmp/syntyr-native .)
/tmp/syntyr-native --native-cli version
/tmp/syntyr-native --native-cli lookup 0.3.0-alpha.4 syn-root
/tmp/syntyr-native --native-cli resolve 0.3.0-alpha.5 livewire-form livewire
/tmp/syntyr-native --native-cli plan livewire-form livewire ./my-app
```

The four commands run without Python, source checkout, network access or
runtime catalog generation. The plan contains ordered public paths, byte
counts, SHA-256 digests and create/identical/conflict status, never source
content. Plans are generated from the canonical Python installer for all
supported local hosts and verified against regenerated metadata in CI.
The native preview is read-only and intended for a stable project directory;
it is not authorization for later writes or a hostile-filesystem sandbox.
Use the Python installer for explicit apply and lockfile verification.
No native-first HTML validation or MCP transport is enabled.

### Installer recovery and filesystem requirements

Use an existing, trusted project directory. All missing installation destinations
must share the project staging filesystem and support hard links. Separate
mounts, including bind mounts that reject cross-mount links, are unsupported.
Known cross-device parents are rejected before publishing; an unexpected EXDEV
during publication stops safely and may leave earlier complete assets.
Move to a supported layout before retrying; do not repeatedly retry an EXDEV.

If an install fails, inspect the original item with the Python planner. Existing
identical files are adopted on retry, conflicts require manual resolution, and
the prior lockfile tracks only the previously committed installation.
After an interrupted process, confirm that the installer has exited and no
other writer is active before removing its stale .syntyr-installing guard.
Inspect orphan .syntyr-stage-* directories separately; never delete published
consumer files as recovery. Use the same item and host for the retry.
This is per-file atomic publication, not a multi-file transaction.

### Additional native discovery and contract comparison

The native CLI emits JSON for these operations:

```sh
syntyr-native --native-cli search 0.3.0-alpha.4 button
syntyr-native --native-cli man 0.3.0-alpha.5 Button
syntyr-native --native-cli show 0.3.0-alpha.4 catalog-buttons-title
syntyr-native --native-cli deps 0.3.0-alpha.4 catalog-buttons-title
syntyr-native --native-cli diff before.json after.json --fail-on-breaking
```

Search and component-name queries use the canonical Python 3.14 Unicode 16.0.0
casefold and whitespace tables, embedded at build time. Queries are limited to
256 Unicode scalar values. Invalid UTF-8 and over-limit queries fail closed. Show/deps only expose canonical examples qualified for
the requested CSS release. Diff compares explicit schema-1 JSON contracts
(up to 4 MiB each, at most one stdin input), rejects duplicate object keys,
and exits 1 on breaking changes only when requested. It does not prove visual
or behavioral compatibility. The CSS public API and runtime are unchanged.

### Portable native candidate packages

```sh
GOMAXPROCS=2 python3 -B scripts/package_native_cli.py --target linux/amd64 /existing/path/syntyr-native-linux-amd64.zip
```

Packaging requires the reviewed public checkout, Python 3.14 (Unicode
16.0.0), the Go toolchain and its already-cached verified modules. It does
not download code. The standalone executable requires neither Python nor
the source checkout. The separate deterministic ZIP includes the executable,
README, project license, linked Go-module and runtime notices, Unicode
license and per-member SHA-256 manifest. It will not overwrite an archive.
These are candidate artifacts, not published releases or publisher signatures.
Target compilation is distinct from runtime, signing and notarization
qualification. The CSS release archive is independent and unchanged.

The casefold and whitespace snapshot is generated by Python from its
Unicode 16.0.0 data. Unicode notice: UNICODE-LICENSE.txt (retrieved from
https://www.unicode.org/license.txt). This data is not commercial source code.
