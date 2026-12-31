import test from 'node:test';
import assert from 'node:assert/strict';
import { createAuthenticatedFragmentServer } from '../server.mjs';

const payload = encodeURIComponent(JSON.stringify({ q: 'CRM' }));
const stream = { Accept: 'text/event-stream' };
async function request(path, headers, authorize = req => req.headers.authorization === 'Bearer fixture-only') {
  const server = createAuthenticatedFragmentServer({ authorize });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const response = await fetch('http://127.0.0.1:' + server.address().port + path, { headers });
    return {status: response.status, body: await response.text(), headers: response.headers};
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

test('protected native page and stream fail closed before rendering or parsing signals', async () => {
  for (const [path, headers] of [['/datastar', {}], ['/datastar?datastar=invalid', stream]]) {
    const denied = await request(path, headers);
    assert.equal(denied.status, 403);
    assert.equal(denied.headers.get('cache-control'), 'no-store');
    assert.doesNotMatch(denied.body, /resource-workspace|datastar-patch-elements/);
  }
  assert.throws(() => createAuthenticatedFragmentServer({}), /authorize/);
});

test('authorized native fallback and bounded one-shot stream share existing components', async () => {
  const headers = { Authorization: 'Bearer fixture-only' };
  const page = await request('/datastar?q=CRM', headers);
  assert.equal(page.status, 200);
  assert.match(page.body, /<!doctype html>/);
  assert.match(page.body, /value="CRM"/);
  const patch = await request('/datastar?datastar=' + payload, {...headers,...stream});
  assert.equal(patch.status, 200);
  assert.match(patch.headers.get('content-type'), /text\/event-stream/);
  assert.equal(patch.body.trimEnd().split('\n').length, 2);
  assert.match(patch.body, /id="resource-workspace"/);
  assert.equal(patch.headers.get('cache-control'), 'no-store');
  assert.match(patch.headers.get('vary'), /Authorization/i);
  const huge = await request('/datastar?datastar=' + 'x'.repeat(17000), {...headers,...stream});
  assert.equal(huge.status, 414);
  assert.doesNotMatch(huge.body, /datastar-patch-elements/);
});

test('authority failures and truthy nonboolean or async results do not grant access', async () => {
  for (const authorize of [() => {throw new Error('private detail')}, () => 'true', async () => true]) {
    const denied = await request('/datastar?datastar=' + payload, stream, authorize);
    assert.equal(denied.status, 403);
    assert.doesNotMatch(denied.body, /private detail|resource-workspace/);
  }
});

test('protected mode cannot fall through to the unauthenticated HTMX workspace', async () => {
  const result = await request('/htmx?q=CRM', {});
  assert.equal(result.status, 404);
  assert.doesNotMatch(result.body, /resource-workspace/);
});

test('protected documents never load third-party scripts or link to unprotected data routes', async () => {
  const page = await request('/datastar', {Authorization:'Bearer fixture-only'});
  assert.equal(page.status, 200);
  assert.doesNotMatch(page.body, /<script|href="\/htmx"|cdn\.jsdelivr/);
  assert.throws(() => createAuthenticatedFragmentServer({
    authorize: () => true, runtime: Buffer.from('unverified')
  }), /runtime/i);
});
