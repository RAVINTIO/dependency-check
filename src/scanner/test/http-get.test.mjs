import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getBody, GONE, TIMEOUT_MS, cached } from '../lib/http-get.mjs';

function spy(status, body, headers = {}) {
  const state = { cancelled: false, init: null, url: null };
  const fetch = async (url, init) => {
    state.url = url;
    state.init = init;
    const stream = new ReadableStream({
      start(c) { c.enqueue(new TextEncoder().encode(body)); c.close(); },
      cancel() { state.cancelled = true; },
    });
    return new Response(stream, { status, headers });
  };
  return { fetch, state };
}

test('reads a JSON body under the cap with a timeout signal and headers', async () => {
  const { fetch, state } = spy(200, '{"a":1}');
  assert.deepStrictEqual(await getBody(fetch, 'https://r.test/x', { json: true, maxBytes: 100, headers: { accept: 'a/b' } }), { a: 1 });
  assert.equal(state.url, 'https://r.test/x');
  assert.deepStrictEqual(state.init.headers, { accept: 'a/b' });
  assert.ok(state.init.signal instanceof AbortSignal);
  assert.equal(TIMEOUT_MS, 30_000);
});

test('reads text when json is false', async () => {
  assert.equal(await getBody(spy(200, 'plain').fetch, 'https://r.test/x', { json: false, maxBytes: 100 }), 'plain');
});

test('gives GONE on 404 and releases the body', async () => {
  const { fetch, state } = spy(404, 'nope');
  assert.equal(await getBody(fetch, 'https://r.test/x', { json: true, maxBytes: 100 }), GONE);
  assert.equal(state.cancelled, true);
});

test('a JSON null body is not GONE', async () => {
  assert.equal(await getBody(spy(200, 'null').fetch, 'https://r.test/x', { json: true, maxBytes: 100 }), null);
});

test('throws a status error on another failure and releases the body', async () => {
  const { fetch, state } = spy(503, 'busy');
  await assert.rejects(getBody(fetch, 'https://r.test/x', { json: true, maxBytes: 100 }), (e) => e.message === 'status 503' && e.kind === 'status');
  assert.equal(state.cancelled, true);
});

test('refuses a body over the cap', async () => {
  await assert.rejects(getBody(spy(200, 'x'.repeat(11)).fetch, 'https://r.test/x', { json: false, maxBytes: 10 }));
  assert.equal(await getBody(spy(200, 'x'.repeat(10)).fetch, 'https://r.test/x', { json: false, maxBytes: 10 }), 'x'.repeat(10));
});

test('same-origin redirect mode follows only the first origin', async () => {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push([String(url), init.redirect]);
    return calls.length === 1 ? new Response(null, { status: 301, headers: { location: 'https://evil.test/' } }) : new Response('{}');
  };
  await assert.rejects(getBody(fetch, 'https://r.test/x', { json: true, maxBytes: 100, redirect: 'same-origin' }));
  assert.deepStrictEqual(calls, [['https://r.test/x', 'manual']]);
});

test('cached keeps one read per key, rejections included', async () => {
  let n = 0;
  const read = cached(async (key) => { n += 1; if (key === 'bad') throw new Error('x'); return `v:${key}`; });
  assert.deepStrictEqual(await Promise.all([read('a'), read('a'), read('b')]), ['v:a', 'v:a', 'v:b']);
  await assert.rejects(read('bad'));
  await assert.rejects(read('bad'));
  assert.equal(n, 3);
});
