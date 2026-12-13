// Covers the npm search client: exact name match, number checks, failures, and the run cache (REQ-051).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { MAX_SEARCH_BYTES, NpmSearchError, SEARCH_URL, createNpmSearchClient } from '../lib/npmsearch.mjs';

const BASE = 'https://registry.example.test';

/**
 * Returns a fake fetch that records each call and answers through a router.
 * @param {(url: URL) => Response | Promise<Response>} route
 */
function fakeFetch(route) {
  /** @type {Array<{ url: URL, init: RequestInit }>} */
  const calls = [];
  const fetch = async (/** @type {any} */ input, init = {}) => {
    const url = new URL(String(input));
    calls.push({ url, init });
    return route(url);
  };
  return { fetch, calls };
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const result = (name, weekly, monthly, dependents) => ({ downloads: { weekly, monthly }, dependents, package: { name } });

describe('REQ-051 npm search client', () => {
  it('uses the public registry by default', () => {
    assert.equal(SEARCH_URL, 'https://registry.npmjs.org');
  });

  it('AC-1 keeps the result whose name matches exactly', async () => {
    const { fetch, calls } = fakeFetch(() =>
      json({ objects: [result('left-pad-x', 9, 9, '9'), result('left-pad', 1500, 2000, '12')] }),
    );
    const client = createNpmSearchClient({ fetch, url: BASE });
    assert.deepEqual(await client.stats('left-pad'), { found: true, weekly: 1500, monthly: 2000, dependents: 12 });
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url.origin + calls[0].url.pathname, `${BASE}/-/v1/search`);
    assert.equal(calls[0].url.searchParams.get('text'), 'left-pad');
    assert.equal(calls[0].url.searchParams.get('size'), '5');
    const headers = new Headers(calls[0].init.headers);
    assert.equal(headers.get('accept'), 'application/json');
    assert.equal(headers.get('authorization'), null);
  });

  it('sends a scoped name as search text', async () => {
    const { fetch, calls } = fakeFetch(() => json({ objects: [result('@img/colour', 5, 20, 3)] }));
    const client = createNpmSearchClient({ fetch, url: BASE });
    assert.deepEqual(await client.stats('@img/colour'), { found: true, weekly: 5, monthly: 20, dependents: 3 });
    assert.equal(calls[0].url.searchParams.get('text'), '@img/colour');
  });

  it('reports not found when no result matches', async () => {
    const { fetch } = fakeFetch(() => json({ objects: [result('other', 1, 1, '1')] }));
    assert.deepEqual(await createNpmSearchClient({ fetch, url: BASE }).stats('mine'), { found: false });
  });

  it('reports not found for an answer with no objects list', async () => {
    const { fetch } = fakeFetch(() => json({ total: 0 }));
    assert.deepEqual(await createNpmSearchClient({ fetch, url: BASE }).stats('mine'), { found: false });
  });

  it('AC-3 turns a negative, fractional, or text number into null', async () => {
    const { fetch } = fakeFetch(() =>
      json({ objects: [{ downloads: { weekly: -1, monthly: 2.5 }, dependents: '12abc', package: { name: 'a' } }] }),
    );
    assert.deepEqual(await createNpmSearchClient({ fetch, url: BASE }).stats('a'), {
      found: true,
      weekly: null,
      monthly: null,
      dependents: null,
    });
  });

  it('turns missing downloads and a huge dependents string into null', async () => {
    const { fetch } = fakeFetch(() => json({ objects: [{ dependents: '9'.repeat(400), package: { name: 'a' } }] }));
    assert.deepEqual(await createNpmSearchClient({ fetch, url: BASE }).stats('a'), {
      found: true,
      weekly: null,
      monthly: null,
      dependents: null,
    });
  });

  it('skips results that are not objects or lack a package name', async () => {
    const { fetch } = fakeFetch(() => json({ objects: [null, 'a', { package: null }, result('a', 3, 4, 0)] }));
    assert.deepEqual(await createNpmSearchClient({ fetch, url: BASE }).stats('a'), {
      found: true,
      weekly: 3,
      monthly: 4,
      dependents: 0,
    });
  });

  it('AC-2 stops later calls after a 429', async () => {
    const { fetch, calls } = fakeFetch(() => json({}, 429));
    const client = createNpmSearchClient({ fetch, url: BASE });
    await assert.rejects(client.stats('a'), (error) => error instanceof NpmSearchError && error.kind === 'status');
    await assert.rejects(client.stats('b'), (error) => error instanceof NpmSearchError && error.status === 429);
    assert.equal(calls.length, 1);
  });

  it('stops later calls after a 5xx or a network failure', async () => {
    for (const fail of [() => json({}, 503), () => Promise.reject(new TypeError('boom'))]) {
      const { fetch, calls } = fakeFetch(fail);
      const client = createNpmSearchClient({ fetch, url: BASE });
      await assert.rejects(client.stats('a'));
      await assert.rejects(client.stats('b'));
      assert.equal(calls.length, 1);
    }
  });

  it('fails only the name for another error status', async () => {
    let n = 0;
    const { fetch, calls } = fakeFetch(() => (n++ === 0 ? json({}, 400) : json({ objects: [result('b', 1, 2, 3)] })));
    const client = createNpmSearchClient({ fetch, url: BASE });
    await assert.rejects(client.stats('a'), (error) => error instanceof NpmSearchError && error.kind === 'status');
    assert.equal((await client.stats('b')).found, true);
    assert.equal(calls.length, 2);
  });

  it('gives a format error for a body that is not a JSON object', async () => {
    for (const body of ['not json', '[1]']) {
      const { fetch } = fakeFetch(() => new Response(body, { status: 200 }));
      await assert.rejects(
        createNpmSearchClient({ fetch, url: BASE }).stats('a'),
        (error) => error instanceof NpmSearchError && error.kind === 'format',
      );
    }
  });

  it('gives a size error for a body over the cap', async () => {
    const { fetch } = fakeFetch(() => new Response('x'.repeat(MAX_SEARCH_BYTES + 1), { status: 200 }));
    await assert.rejects(
      createNpmSearchClient({ fetch, url: BASE }).stats('a'),
      (error) => error instanceof NpmSearchError && error.kind === 'size',
    );
  });

  it('caches one answer per name for the run', async () => {
    const { fetch, calls } = fakeFetch(() => json({ objects: [result('a', 1, 2, 3)] }));
    const client = createNpmSearchClient({ fetch, url: BASE });
    await Promise.all([client.stats('a'), client.stats('a')]);
    await client.stats('a');
    assert.equal(calls.length, 1);
  });

  it('keeps no text from the answer', async () => {
    const { fetch } = fakeFetch(() =>
      json({ objects: [{ ...result('a', 1, 2, 3), package: { name: 'a', description: '<script>evil</script>' } }] }),
    );
    const stats = await createNpmSearchClient({ fetch, url: BASE }).stats('a');
    assert.ok(!JSON.stringify(stats).includes('evil'));
  });
});
