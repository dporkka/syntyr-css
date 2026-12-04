// Optional, copy-owned HTML fragment demo: server controls data and responses;
// Syntyr provides presentation-only CSS and semantic HTML classes.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createServer as createHTTPServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { field, notice, button, table, pagination } from '../components.mjs';
import { pageData } from '../server.mjs';

// Allowlist the only static assets this standalone demo serves.
const assets = new Map([
  ['/assets/syntyr.core.css', {
    body: readFileSync(fileURLToPath(new URL('../../../dist/syntyr.core.css', import.meta.url))),
    type: 'text/css; charset=utf-8',
  }],
  ['/scripts/htmx-validation.js', {
    body: readFileSync(fileURLToPath(new URL('./htmx-validation.js', import.meta.url))),
    type: 'text/javascript; charset=utf-8',
  }],
]);

const htmlType = 'text/html; charset=utf-8';
const streamType = 'text/event-stream; charset=utf-8';

function response(res, status, type, body, { head = false, headers = {} } = {}) {
  res.writeHead(status, {
    'Content-Type': type,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
    ...headers,
  });
  res.end(head ? undefined : body);
}

function scopedPageHref(route, href) {
  if (!href) return '';
  // pageData emits only same-origin root links. Keep links within the selected
  // demo route so navigation never falls through to the other Node example.
  if (href !== '/' && !href.startsWith('/?')) throw new TypeError('Unexpected pagination path');
  return route + href.slice(1);
}

export function renderWorkspace(mode, data) {
  const isHtmx = mode === 'htmx';
  const path = `/${mode}`;
  // Stable wrapper is replaced atomically. Neither framework owns the
  // outer .syn-root, and the same components render initial and updated HTML.
  const attributes = isHtmx
    ? 'hx-get="/htmx" hx-target="#resource-workspace" hx-swap="outerHTML" hx-push-url="true"'
    : `data-indicator:_fetching="" data-on:submit="!$_fetching && @get('/datastar')" data-attr:aria-busy="String($_fetching)"`;
  const input = isHtmx ? field(data.query) : field(data.query).replace(
    'type="search"', 'type="search" data-bind:q=""',
  );
  const submit = isHtmx ? button(data.searchButton) : button(data.searchButton).replace(
    'type="submit"', 'type="submit" data-attr:disabled="$_fetching" data-attr:data-syn-state="$_fetching ? \'loading\' : null"',
  );
  return `<div id="resource-workspace" class="syn-stack">
    <form class="syn-form" action="${path}" method="get" role="search" ${attributes}>
      ${input}
      ${submit}
      ${isHtmx ? '' : '<output role="status" data-show="$_fetching" style="display:none">Searching…</output>'}
    </form>
    ${notice(data.notice)}
    ${data.showResults === false ? '' : `<section id="resource-results" class="syn-stack" role="region" aria-label="Search results" aria-live="polite">
      ${table(data.records)}
      ${pagination({
        ...data.pager,
        prevURL: scopedPageHref(path, data.pager.prevURL),
        nextURL: scopedPageHref(path, data.pager.nextURL),
      })}
    </section>`}
  </div>`;
}

export function renderDocument(mode, data, { protectedMode = false, hasRuntime = false } = {}) {
  const scripts = protectedMode
    ? (hasRuntime ? '<script type="module" src="/assets/datastar-v1.0.5.js"></script>' : '')
    : mode === 'htmx'
    ? `<script defer src="https://unpkg.com/htmx.org@2.0.8/dist/htmx.min.js"></script>
       <script defer src="/scripts/htmx-validation.js"></script>`
    : '<script type="module" src="https://cdn.jsdelivr.net/gh/starfederation/datastar@v1.0.5/bundles/datastar.js"></script>';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Syntyr component fragments — ${mode === 'htmx' ? 'HTMX' : 'Datastar'}</title>
  <link rel="stylesheet" href="/assets/syntyr.core.css">
  ${scripts}
</head>
<body class="syn-root syn-page" data-syn-theme="studio">
  <main class="syn-shell syn-stack">
    <header><h1 class="syn-heading">Syntyr server HTML fragments</h1>
      <p>Native GET search with optional ${mode === 'htmx' ? 'HTMX' : 'Datastar'} enhancement.</p>
      ${protectedMode ? '' : '<nav aria-label="Examples" class="syn-inline"><a href="/htmx">HTMX</a><a href="/datastar">Datastar</a></nav>'}
    </header>
    ${renderWorkspace(mode, data)}
  </main>
</body>
</html>`;
}

function parseSignals(raw) {
  // Limit parsing work and reject malformed / wrong-shape data. No arbitrary
  // serialized signal object is ever inserted into HTML or JavaScript.
  if (raw === null || raw.length > 4096) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object' || typeof parsed.q !== 'string') return null;
    return parsed.q;
  } catch {
    return null;
  }
}

function ssePatch(html) {
  // SSE fields are line-based; escaping HTML is not sufficient to prevent
  // CR/LF injection into SSE record boundaries. Flatten the final markup.
  return `event: datastar-patch-elements\ndata: elements ${html.replace(/[\r\n]/g, ' ')}\n\n`;
}

// This optional mode expects an already-established host authority. It never
// interprets Datastar signals as identity or grants access on truthy values.
// Scope is supplied exclusively by the host. Never accept a tenant identifier
// from a query string or a signal. Callbacks must be synchronous and bounded.
function syncDecision(callback, ...args) {
  const value = callback(...args);
  if (value && typeof value.then === 'function') {
    Promise.resolve(value).catch(() => {});
    throw new TypeError('Asynchronous authority is not supported');
  }
  return value;
}

function scopedPrincipal(scope, req) {
  const principal = syncDecision(scope.resolvePrincipal, req);
  const valid = value => typeof value === 'string' && value.length > 0 && value.length <= 128;
  if (!principal || !valid(principal.id) || !valid(principal.tenantId)) return null;
  return Object.freeze({id: principal.id, tenantId: principal.tenantId});
}

function scopedRows(scope, principal) {
  const rows = syncDecision(scope.listResources, principal);
  if (!Array.isArray(rows) || rows.length > 256) throw new TypeError('Resource limit exceeded');
  const visible = [];
  const ids = new Set();
  for (const row of rows) {
    if (!row || row.tenantId !== principal.tenantId) continue;
    if (typeof row.id !== 'string' || !row.id || row.id.length > 128 || ids.has(row.id)) throw new TypeError('Invalid resource identity');
    ids.add(row.id);
    if (typeof row.title !== 'string' || row.title.length > 256 || typeof row.description !== 'string' || row.description.length > 1024) throw new TypeError('Invalid resource');
    const candidate = Object.freeze({id: row.id, tenantId: row.tenantId, title: row.title, description: row.description});
    if (syncDecision(scope.canReadResource, principal, candidate) === true) visible.push(candidate);
  }
  return visible;
}

function scopedQuery(url, isStream) {
  const allowed = isStream ? ['datastar'] : ['q','page'];
  for (const key of url.searchParams.keys()) {
    if (!allowed.includes(key) || url.searchParams.getAll(key).length !== 1) return null;
  }
  if (!isStream) return url.searchParams.get('q') ?? '';
  const raw = url.searchParams.get('datastar');
  const q = parseSignals(raw);
  if (q === null) return null;
  return Object.keys(JSON.parse(raw)).length === 1 ? q : null;
}

export function createScopedFragmentServer({resolvePrincipal, listResources, canReadResource, runtime} = {}) {
  if (![resolvePrincipal,listResources,canReadResource].every(fn => typeof fn === 'function')) {
    throw new TypeError('Scoped authority callbacks are required');
  }
  return createFragmentServer({authorize: () => false, runtime,
    scope: Object.freeze({resolvePrincipal, listResources, canReadResource})});
}

export function createAuthenticatedFragmentServer({ authorize, runtime } = {}) {
  if (typeof authorize !== 'function') throw new TypeError('authorize callback required');
  return createFragmentServer({ authorize, runtime });
}

export function createFragmentServer({ authorize = null, runtime, scope = null } = {}) {
  const protectedMode = authorize !== null;
  if (protectedMode && typeof authorize !== 'function') throw new TypeError('authorize callback required');
  let localRuntime = null;
  if (runtime !== undefined) {
    if (!protectedMode || !(runtime instanceof Uint8Array) || runtime.byteLength > 65536) {
      throw new TypeError('Invalid Datastar runtime');
    }
    localRuntime = Buffer.from(runtime);
    if (createHash('sha256').update(localRuntime).digest('hex') !==
        '7380e0344b7f937d80ad70ededa1c28578173157ee4748be1850991491d911fd') {
      throw new TypeError('Unverified Datastar runtime');
    }
  }
  const server = createHTTPServer({
    maxHeaderSize: 32768, headersTimeout: 5000, requestTimeout: 10000,
  }, (req, res) => {
    const head = req.method === 'HEAD';
    if (req.method !== 'GET' && !head) {
      response(res, 405, 'text/plain; charset=utf-8', 'Method not allowed', {
        headers: { Allow: 'GET, HEAD' },
      });
      return;
    }
    const privateHeaders = protectedMode ? { Vary: 'Accept, Authorization, Cookie' } : { Vary: 'Accept' };
    if ((req.url || '').length > 16384) {
      response(res, 414, 'text/plain; charset=utf-8', 'Request URI too long', { head, headers: privateHeaders });
      return;
    }
    let url;
    try { url = new URL(req.url, 'http://localhost'); }
    catch { response(res, 400, 'text/plain; charset=utf-8', 'Bad request', { head }); return; }
    // URLSearchParams tolerates malformed percent escapes. Reject ambiguous
    // query encoding for both native GET and enhanced fragment/SSE requests.
    if (/%(?![0-9a-f]{2})/i.test(url.search)) {
      response(res, 400, 'text/plain; charset=utf-8', 'Invalid query encoding', { head });
      return;
    }
    if (protectedMode && localRuntime && url.pathname === '/assets/datastar-v1.0.5.js') {
      response(res, 200, 'text/javascript; charset=utf-8', localRuntime, { head, headers: privateHeaders });
      return;
    }
    if (protectedMode && url.pathname !== '/datastar' && !(scope && url.pathname === '/datastar/stream') && url.pathname !== '/assets/syntyr.core.css') {
      response(res, 404, 'text/plain; charset=utf-8', 'Not found', { head, headers: privateHeaders });
      return;
    }
    let principal = null;
    if (protectedMode && (url.pathname === '/datastar' || url.pathname === '/datastar/stream')) {
      let allowed = false;
      try {
        if (scope) {
          principal = scopedPrincipal(scope, req);
          allowed = principal !== null;
        } else {
        const decision = authorize(req);
        // Do not accept promises; consume rejected promises defensively.
        if (decision && typeof decision.then === 'function') Promise.resolve(decision).catch(() => {});
        allowed = decision === true;
        }
      } catch { /* Fail closed without disclosing authority errors. */ }
      if (!allowed) {
        response(res, 403, 'text/plain; charset=utf-8', 'Access denied', { head, headers: privateHeaders });
        return;
      }
    }
    if (url.pathname === '/') {
      response(res, 302, 'text/plain; charset=utf-8', '', { head, headers: { Location: '/htmx' } });
      return;
    }
    const asset = assets.get(url.pathname);
    if (asset) {
      response(res, 200, asset.type, asset.body, { head });
      return;
    }
    if (url.pathname !== '/htmx' && url.pathname !== '/datastar' && !(scope && url.pathname === '/datastar/stream')) {
      response(res, 404, 'text/plain; charset=utf-8', 'Not found', { head });
      return;
    }
    const mode = url.pathname.slice(1);
    if (mode === 'htmx') {
      const data = pageData(url.searchParams.get('q') ?? '', url.searchParams.get('page') ?? '');
      const fragment = req.headers['hx-request']?.toLowerCase() === 'true'
        && req.headers['hx-history-restore-request']?.toLowerCase() !== 'true';
      const isError = data.status !== 200;
      response(res, fragment && isError ? 422 : data.status, htmlType,
        fragment ? renderWorkspace(mode, data) : renderDocument(mode, data), {
          head,
          headers: {
            Vary: 'HX-Request, HX-History-Restore-Request',
            ...(fragment && isError ? { 'X-Syntyr-Validation': 'invalid' } : {}),
          },
        });
      return;
    }
    const isStream = req.headers.accept?.toLowerCase().includes('text/event-stream') === true;
    const q = scope ? scopedQuery(url, isStream) : isStream ? parseSignals(url.searchParams.get('datastar')) : url.searchParams.get('q') ?? '';
    if (q === null) {
      response(res, 400, 'text/plain; charset=utf-8', 'Invalid Datastar signals', { head, headers: privateHeaders });
      return;
    }
    if (scope && url.pathname === '/datastar/stream' && (!isStream || head)) {
      response(res, 400, 'text/plain; charset=utf-8', 'Streaming GET required', {head, headers: privateHeaders});
      return;
    }
    let visible;
    try { if (scope) visible = scopedRows(scope, principal); }
    catch {
      response(res, 403, 'text/plain; charset=utf-8', 'Access denied', {head, headers: privateHeaders});
      return;
    }
    const data = pageData(q, isStream ? '' : url.searchParams.get('page') ?? '', visible);
    if (scope && url.pathname === '/datastar/stream') {
      // Finite snapshot updates: recheck the same principal and every row before
      // each event. No queue, replay, or unbounded subscription is permitted.
      res.writeHead(200, {'Content-Type':streamType,'Cache-Control':'no-store',
        'X-Content-Type-Options':'nosniff', ...privateHeaders});
      let timer, count = 0;
      const deadline = Date.now() + 5000;
      const cleanup = () => { if (timer) clearTimeout(timer); };
      const finish = () => { cleanup(); if (!res.destroyed && !res.writableEnded) res.end(); };
      res.once('close', cleanup);
      res.once('error', cleanup);
      const emit = () => {
        if (res.destroyed || res.writableEnded || Date.now() >= deadline) return finish();
        try {
          const current = scopedPrincipal(scope, req);
          if (!current || current.id !== principal.id || current.tenantId !== principal.tenantId) return finish();
          const patch = ssePatch(renderWorkspace('datastar', pageData(q, '', scopedRows(scope,current))));
          if (Buffer.byteLength(patch) > 65536 || !res.write(patch)) return finish();
          if (++count >= 3) return finish();
          timer = setTimeout(emit,250);
        } catch { finish(); }
      };
      emit();
      return;
    }
    const body = isStream ? ssePatch(renderWorkspace(mode, data)) : renderDocument(mode, data, { protectedMode, hasRuntime: localRuntime !== null });
    // One finite patch, not an unbounded subscription. Limit rendered output.
    if (protectedMode && Buffer.byteLength(body) > 65536) {
      response(res, 413, 'text/plain; charset=utf-8', 'Response limit exceeded', { head, headers: privateHeaders });
      return;
    }
    response(res, isStream ? 200 : data.status, isStream ? streamType : htmlType, body,
      { head, headers: privateHeaders });
  });
  if (protectedMode) {
    server.maxConnections = 32;
    server.setTimeout(10000, socket => socket.destroy());
  }
  return server;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const addr = process.env.SYNTYR_ADDR || '127.0.0.1';
  const port = Number(process.env.SYNTYR_PORT || 8770);
  createFragmentServer().listen(port, addr, () => {
    console.log(`Syntyr HTML fragment demo at http://${addr}:${port}/htmx and /datastar`);
  });
}
