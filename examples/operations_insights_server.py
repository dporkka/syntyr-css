"""Local, read-only Syntyr log explorer; fictional events, no production access.

Run python3 examples/operations_insights_server.py --port 8765.
The host application must authorize scope before querying any real event store.
"""
from dataclasses import dataclass
from html import escape
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlencode, urlsplit
import argparse
import json

ROOT = Path(__file__).resolve().parents[1]
CSS = {"/dist/" + name: ROOT / "dist" / name for name in
       ("syntyr.core.css", "syntyr.recipes.css")}
LEVELS = {"all": "All levels", "info": "Info", "warning": "Warning", "error": "Error"}
RANGES = {"1h": ("Last hour", 60), "24h": ("Last 24 hours", 1440)}
VARIANTS = {"info": "", "warning": " syn-status--warning", "error": " syn-status--danger"}

@dataclass(frozen=True)
class Event:
    id: str
    source: str
    level: str
    age: int
    message: str
    trace: str

EVENTS = (
    Event("e1", "gateway", "info", 5, "Gateway admitted", "sample-a1"),
    Event("e2", "worker", "error", 22, "Worker retry exhausted", "sample-b2"),
    Event("e3", "worker", "warning", 85, "Worker queue delayed", "sample-c3"),
    Event("e4", "scheduler", "info", 300, "Snapshot recorded", "sample-d4"),
)

def filters(raw):
    try:
        values = parse_qs(raw, max_num_fields=16, keep_blank_values=True)
    except ValueError:
        values = {}
    def first(key):
        return values.get(key, [""])[0][:120]
    q, level, window, selected = (first(key) for key in ("q", "level", "range", "selected"))
    return q.strip(), level if level in LEVELS else "all", window if window in RANGES else "24h", selected

def options(items, current):
    return "".join(f'<option value="{escape(key, quote=True)}"{" selected" if key == current else ""}>{escape(label)}</option>'
                   for key, label in items)

def render(raw):
    q, level, window, selected = filters(raw)
    rows = [e for e in EVENTS if (level == "all" or level == e.level)
            and e.age <= RANGES[window][1]
            and q.casefold() in f"{e.source} {e.message} {e.trace}".casefold()]
    chosen = next((e for e in rows if e.id == selected), None)
    def link(e):
        return "/?" + escape(urlencode({"q": q, "level": level, "range": window, "selected": e.id}), quote=True) + "#inspector"
    def current_attr(e):
        return ' aria-current="true"' if e == chosen else ''
    entries = "".join(
        f'<li><div><strong>{escape(e.message)}</strong><p class="syn-caption">{escape(e.source)} · {e.age} min before sample snapshot</p>'
        f'<span class="syn-status{VARIANTS[e.level]}">{LEVELS[e.level]}</span></div>'
        f'<a class="syn-button syn-button--outline" href="{link(e)}"'
        f'{current_attr(e)}>Inspect {escape(e.id)}</a></li>'
        for e in rows)
    inspector = '<p class="syn-muted">Select a visible event to inspect its sample evidence.</p>'
    if chosen:
        payload = json.dumps({"event_id": chosen.id, "trace_id": chosen.trace,
                              "message": chosen.message, "tag": "<sample>"}, indent=2)
        inspector = f"""<section id="inspector" tabindex="-1" class="syn-app-card" aria-labelledby="inspector-title">
        <h2 id="inspector-title" class="syn-heading">Event inspector</h2>
        <dl class="syn-record-fields"><div><dt>Event</dt><dd>{escape(chosen.id)}</dd></div>
        <div><dt>Trace</dt><dd>{escape(chosen.trace)}</dd></div>
        <div><dt>Source</dt><dd>{escape(chosen.source)}</dd></div></dl>
        <details class="syn-details"><summary>Structured sample payload</summary>
        <pre class="syn-code-scroll" tabindex="0" aria-label="Sample JSON payload"><code>{escape(payload)}</code></pre></details></section>"""
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Syntyr · Sample log explorer</title>
    <link rel="stylesheet" href="/dist/syntyr.core.css"><link rel="stylesheet" href="/dist/syntyr.recipes.css"></head>
    <body class="syn-root syn-page" data-syn-theme="studio" data-syn-density="compact">
    <main class="syn-workspace" id="main"><h1 class="syn-heading">Log explorer</h1>
    <nav aria-label="Sample console views"><a href="/analytics">Job analytics and timeline</a></nav>
    <p class="syn-muted">Fictional events at a fixed sample snapshot; read-only localhost reference, not live telemetry.</p>
    <section class="syn-app-card" aria-label="Event filters">
    <form method="get" action="/" class="syn-filter-bar">
      <div class="syn-filter-field syn-filter-field--query"><label class="syn-label" for="q">Search events</label>
      <input class="syn-input" id="q" name="q" type="search" maxlength="120" value="{escape(q, quote=True)}"></div>
      <div class="syn-filter-field"><label class="syn-label" for="level">Level</label>
      <select class="syn-select" id="level" name="level">{options(LEVELS.items(), level)}</select></div>
      <div class="syn-filter-field"><label class="syn-label" for="range">Time range</label>
      <select class="syn-select" id="range" name="range">{options(((k,v[0]) for k,v in RANGES.items()), window)}</select></div>
      <div class="syn-filter-actions"><button class="syn-button syn-button--primary" type="submit">Apply filters</button>
      <a class="syn-button syn-button--ghost" href="/">Clear filters</a></div>
    </form></section>
    <div class="syn-detail-layout"><section class="syn-detail-main syn-app-card" aria-labelledby="events-title">
    <h2 id="events-title" class="syn-heading">Events</h2><p class="syn-caption">{len(rows)} of {len(EVENTS)} events</p>
    {('<ul class="syn-activity-list">' + entries + '</ul>') if rows else '<p>No matching events. Adjust the filters.</p>'}
    </section><div class="syn-detail-aside">{inspector}</div></div>
    <p class="syn-caption">Real integrations must enforce server-side scope, validate filters, redact secrets and bound query cost. URL selection is not authorization.</p>
    </main></body></html>"""

@dataclass(frozen=True)
class Job:
    id: str
    name: str
    age: int
    state: str
    transitions: tuple

# Ages are minutes before a fixed fictional snapshot. Assignment is by
# admission time, not completion time; prior periods are equal-length.
JOBS = (
    Job("j1", "Gateway deployment", 10, "success",
        ((10, "Admission accepted"), (9, "Execution started"), (8, "Execution completed"))),
    Job("j2", "Worker deployment", 60, "failed",
        ((60, "Admission accepted"), (59, "Execution started"), (55, "Execution failed"))),
    Job("j3", "Scheduler job", 61, "success",
        ((61, "Admission accepted"), (60, "Execution completed"))),
    Job("j4", "Metrics job", 1200, "running",
        ((1200, "Admission accepted"), (1199, "Execution started"))),
    Job("j5", "Historical deployment", 1441, "success",
        ((1441, "Admission accepted"), (1440, "Execution completed"))),
    Job("j6", "Historical cleanup", 2880, "failed",
        ((2880, "Admission accepted"), (2879, "Execution failed"))),
)
JOB_STATES = {"success": "Successful", "failed": "Failed", "running": "Running"}
JOB_VARIANTS = {"success": "success", "failed": "danger", "running": "warning"}

def job_periods(window):
    minutes = RANGES[window][1]
    return (
        [job for job in JOBS if 0 <= job.age <= minutes],
        [job for job in JOBS if minutes < job.age <= 2 * minutes],
    )

def delta(current, previous):
    change = current - previous
    count = f"{change:+d}" if change else "0"
    label = "job" if abs(change) == 1 else "jobs"
    if not previous:
        return f"{count} {label}; percentage unavailable (zero baseline)"
    direction = "increase" if change > 0 else "decrease" if change < 0 else "change"
    return f"{count} {label}; {abs(change) / previous:.0%} {direction}"

def render_analytics(raw):
    _, _, window, selected = filters(raw)
    current, previous = job_periods(window)
    chosen = next((job for job in current if job.id == selected), None)
    def count(jobs, state):
        return sum(job.state == state for job in jobs)
    breakdown = "".join(
        f'<li><strong>{label}: {count(current, state)}</strong>'
        f'<span class="syn-caption">Previous: {count(previous, state)}</span></li>'
        for state, label in JOB_STATES.items()
    )
    def job_entry(job):
        href = "/analytics?" + escape(urlencode({"range": window, "selected": job.id}), quote=True) + "#job-timeline"
        active = ' aria-current="true"' if job == chosen else ''
        return (f'<li><div><strong>{escape(job.name)}</strong><p class="syn-caption">'
                f'Admitted {job.age} min before sample snapshot</p>'
                f'<span class="syn-status syn-status--{JOB_VARIANTS[job.state]}">{JOB_STATES[job.state]}</span></div>'
                f'<a class="syn-button syn-button--outline" href="{href}"{active}>Inspect {job.id}</a></li>')
    entries = "".join(job_entry(job) for job in current)
    inspector = '<p class="syn-muted">Select a job from the current period to inspect its timeline.</p>'
    if chosen:
        transitions = "".join(
            f'<li><div><strong>{escape(label)}</strong><p class="syn-caption">'
            f'{age} min before sample snapshot</p></div></li>'
            for age, label in chosen.transitions
        )
        inspector = f"""<section class="syn-app-card" id="job-timeline" tabindex="-1" aria-labelledby="timeline-title">
        <h2 class="syn-heading" id="timeline-title">Job timeline</h2>
        <p>{escape(chosen.name)} · {JOB_STATES[chosen.state]}</p>
        <ol class="syn-activity-list">{transitions}</ol></section>"""
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Syntyr · Job analytics</title>
    <link rel="stylesheet" href="/dist/syntyr.core.css"><link rel="stylesheet" href="/dist/syntyr.recipes.css"></head>
    <body class="syn-root syn-page" data-syn-theme="studio" data-syn-density="compact">
    <main class="syn-workspace" id="main"><h1 class="syn-heading">Job analytics</h1>
    <nav aria-label="Sample console views"><a href="/">Log explorer</a></nav>
    <p class="syn-muted">Fictional jobs at a fixed sample snapshot. Counts are grouped by admission time and final observed state at that snapshot, not completion time or historical as-of status.</p>
    <form class="syn-filter-bar" method="get" action="/analytics">
    <div class="syn-filter-field"><label class="syn-label" for="range">Time range</label>
    <select class="syn-select" id="range" name="range">{options(((k,v[0]) for k,v in RANGES.items()), window)}</select></div>
    <div class="syn-filter-actions"><button class="syn-button syn-button--primary" type="submit">Apply period</button>
    <a class="syn-button syn-button--ghost" href="/analytics">Reset period</a></div></form>
    <section class="syn-kpi-grid" aria-label="Adjacent equal-length periods">
    <article class="syn-app-card"><h2 class="syn-stat-label">Current period</h2><p class="syn-stat-value">{len(current)}</p><p>{len(current)} current {"job" if len(current) == 1 else "jobs"}</p></article>
    <article class="syn-app-card"><h2 class="syn-stat-label">Previous period</h2><p class="syn-stat-value">{len(previous)}</p><p>{len(previous)} previous {"job" if len(previous) == 1 else "jobs"}</p></article>
    <article class="syn-app-card"><h2 class="syn-stat-label">Change</h2><p>{delta(len(current), len(previous))}</p>
    <p class="syn-caption">Compared with the immediately preceding equal-length period.</p></article></section>
    <section class="syn-app-card" aria-labelledby="breakdown-title"><h2 class="syn-heading" id="breakdown-title">State breakdown</h2>
    <ul class="syn-activity-list">{breakdown}</ul></section>
    <div class="syn-detail-layout"><section class="syn-detail-main syn-app-card" aria-labelledby="jobs-title">
    <h2 class="syn-heading" id="jobs-title">Current period jobs</h2>
    {('<ul class="syn-activity-list">' + entries + '</ul>') if current else '<p>No jobs in this period.</p>'}</section>
    <div class="syn-detail-aside">{inspector}</div></div>
    <p class="syn-caption">Read-only reference. Production consumers must authorize and scope data, bound query cost, disclose freshness and distinguish unavailable data from zero.</p>
    </main></body></html>"""


class Handler(BaseHTTPRequestHandler):
    def reply(self, status, body, mime="text/plain; charset=utf-8"):
        self.send_response(status)
        if status == 405:
            self.send_header("Allow", "GET, HEAD")
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "default-src 'none'; style-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)
    def log_message(self, format, *args):
        # Do not write URL query contents into sample access logs.
        pass
    def do_GET(self):
        try:
            url = urlsplit(self.path)
        except ValueError:
            self.reply(400, b"Invalid URL")
            return
        if url.path == "/":
            self.reply(200, render(url.query).encode(), "text/html; charset=utf-8")
        elif url.path == "/analytics":
            self.reply(200, render_analytics(url.query).encode(), "text/html; charset=utf-8")
        elif url.path in CSS:
            self.reply(200, CSS[url.path].read_bytes(), "text/css; charset=utf-8")
        else:
            self.reply(404, b"Not found")
    do_HEAD = do_GET
    def do_POST(self):
        self.reply(405, b"Read-only reference")

def create_server(port=8765):
    return ThreadingHTTPServer(("127.0.0.1", port), Handler)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()
    with create_server(args.port) as server:
        print(f"Sample explorer: http://127.0.0.1:{server.server_port}", flush=True)
        server.serve_forever()
