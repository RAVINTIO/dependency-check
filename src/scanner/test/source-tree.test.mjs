// Covers the source tree client: blob paths, package names, token scope,
// the run-wide failure rule, and the per-key cache (REQ-038).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  MAX_TREE_BYTES,
  SourceTreeError,
  TIMEOUT_MS,
  createSourceTreeClient,
} from '../lib/source-tree.mjs';

const API = 'https://api.example.test';
const REPO = 'https://github.com/acme/widget';
const SHA = 'a'.repeat(40);
const OTHER_SHA = 'b'.repeat(40);
const TOKEN = 'ghp_secret_token_value';

/**
 * @typedef {object} Call
 * @property {URL} url
 * @property {RequestInit & { headers: Record<string, string> }} init
 */

/**
 * Returns a fake fetch that records each call and answers through a router.
 * @param {(call: Call) => Response | Promise<Response>} route
 */
function fakeFetch(route) {
  /** @type {Call[]} */
  const calls = [];
  const fetch = async (/** @type {any} */ input, /** @type {any} */ init = {}) => {
    const call = { url: new URL(String(input)), init };
    calls.push(call);
    return route(call);
  };
  return { fetch, calls };
}

/**
 * @param {unknown} body
 * @param {number} [status]
 * @param {Record<string, string>} [headers]
 */
const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });

/**
 * @param {number} status
 * @param {Record<string, string>} [headers]
 */
const statusOnly = (status, headers = {}) => new Response('secret body text', { status, headers });

const treeBody = {
  sha: SHA,
  truncated: false,
  tree: [
    { path: 'src', type: 'tree' },
    { path: 'src/index.js', type: 'blob' },
    { path: 'package.json', type: 'blob' },
  ],
};

/**
 * Asserts that a promise rejects with a SourceTreeError of the given kind and status.
 * @param {Promise<unknown>} promise
 * @param {string} kind
 * @param {number | null} [status]
 */
async function rejectsWith(promise, kind, status) {
  await assert.rejects(promise, (error) => {
    assert.ok(error instanceof SourceTreeError, `expected SourceTreeError, got ${error}`);
    assert.equal(error.kind, kind);
    if (status !== undefined) assert.equal(error.status, status);
    assert.ok(!error.message.includes(TOKEN));
    assert.ok(!error.message.includes('secret body text'));
    return true;
  });
}

describe('REQ-038 source tree', () => {
  it('exports the limits', () => {
    assert.equal(TIMEOUT_MS, 30000);
    assert.equal(MAX_TREE_BYTES, 50_000_000);
  });

  it('AC-1: resolves to the 2 blob paths and sends 1 request across 2 calls', async () => {
    const { fetch, calls } = fakeFetch(() => json(treeBody));
    const client = createSourceTreeClient({ fetch, apiBase: API });
    const first = await client.paths(REPO, SHA);
    const second = await client.paths(REPO, SHA);
    assert.ok(first instanceof Set);
    assert.deepEqual([...first].sort(), ['package.json', 'src/index.js']);
    assert.equal(second, first);
    assert.equal(calls.length, 1);
    const [{ url, init }] = calls;
    assert.equal(url.toString(), `${API}/repos/acme/widget/git/trees/${SHA}?recursive=1`);
    assert.equal(init.method, 'GET');
    assert.equal(init.headers.Accept, 'application/vnd.github+json');
    assert.equal(init.headers['X-GitHub-Api-Version'], '2022-11-28');
    assert.ok(init.signal instanceof AbortSignal);
  });

  it('AC-2: rejects a truncated tree with kind truncated', async () => {
    const { fetch } = fakeFetch(() => json({ ...treeBody, truncated: true }));
    const client = createSourceTreeClient({ fetch, apiBase: API });
    await rejectsWith(client.paths(REPO, SHA), 'truncated');
  });

  it('AC-3: sends the token to apiBase only when one is given', async () => {
    const withToken = fakeFetch(() => json(treeBody));
    await createSourceTreeClient({ fetch: withToken.fetch, apiBase: API, token: TOKEN }).paths(REPO, SHA);
    assert.equal(withToken.calls[0].url.origin, API);
    assert.equal(withToken.calls[0].init.headers.Authorization, `Bearer ${TOKEN}`);

    for (const token of [undefined, '']) {
      const without = fakeFetch(() => json(treeBody));
      await createSourceTreeClient({ fetch: without.fetch, apiBase: API, token }).paths(REPO, SHA);
      assert.equal(without.calls[0].url.origin, API);
      assert.ok(!('Authorization' in without.calls[0].init.headers));
    }
  });

  it('skips entries without a string path or with another type', async () => {
    const body = {
      tree: [
        { path: 'a.js', type: 'blob' },
        { path: 7, type: 'blob' },
        { type: 'blob' },
        { path: 'mod', type: 'commit' },
        null,
      ],
    };
    const { fetch } = fakeFetch(() => json(body));
    const paths = await createSourceTreeClient({ fetch, apiBase: API }).paths(REPO, SHA);
    assert.deepEqual([...paths], ['a.js']);
  });

  it('rejects a body without a tree array with kind format', async () => {
    for (const body of [null, [], { tree: 'x' }, {}]) {
      const { fetch } = fakeFetch(() => json(body));
      await rejectsWith(createSourceTreeClient({ fetch, apiBase: API }).paths(REPO, SHA), 'format');
    }
    const { fetch } = fakeFetch(() => new Response('not json', { status: 200 }));
    await rejectsWith(createSourceTreeClient({ fetch, apiBase: API }).paths(REPO, SHA), 'format');
  });

  it('rejects a tree body over the cap', async () => {
    const { fetch } = fakeFetch(
      () => new Response('{}', { status: 200, headers: { 'content-length': String(MAX_TREE_BYTES + 1) } }),
    );
    await rejectsWith(createSourceTreeClient({ fetch, apiBase: API }).paths(REPO, SHA), 'format');
  });

  it('reads the package name at the root and in a subfolder', async () => {
    const { fetch, calls } = fakeFetch(({ url }) =>
      json({ name: url.pathname.includes('packages') ? '@acme/core' : 'widget' }),
    );
    const client = createSourceTreeClient({ fetch, apiBase: API });
    assert.equal(await client.packageName(REPO, SHA, ''), 'widget');
    assert.equal(await client.packageName(REPO, SHA, 'packages/@acme-core'), '@acme/core');
    assert.equal(calls[0].url.toString(), `${API}/repos/acme/widget/contents/package.json?ref=${SHA}`);
    assert.equal(
      calls[1].url.toString(),
      `${API}/repos/acme/widget/contents/packages/%40acme-core/package.json?ref=${SHA}`,
    );
    assert.equal(calls[0].init.headers.Accept, 'application/vnd.github.raw+json');
    assert.equal(calls[0].init.headers['X-GitHub-Api-Version'], '2022-11-28');
  });

  it('gives null for a 404, bad JSON, or a name that is not a string', async () => {
    const answers = [statusOnly(404), new Response('{nope', { status: 200 }), json({ name: 3 }), json([1])];
    for (const answer of answers) {
      const { fetch } = fakeFetch(() => answer);
      assert.equal(await createSourceTreeClient({ fetch, apiBase: API }).packageName(REPO, SHA, ''), null);
    }
  });

  it('rejects a package.json over 1 MB', async () => {
    const { fetch } = fakeFetch(
      () => new Response('{}', { status: 200, headers: { 'content-length': String(1_000_001) } }),
    );
    await rejectsWith(createSourceTreeClient({ fetch, apiBase: API }).packageName(REPO, SHA, ''), 'format');
  });

  it('caches package names per folder', async () => {
    const { fetch, calls } = fakeFetch(() => json({ name: 'widget' }));
    const client = createSourceTreeClient({ fetch, apiBase: API });
    await client.packageName(REPO, SHA, 'a');
    await client.packageName(REPO, SHA, 'a');
    await client.packageName(REPO, SHA, 'b');
    assert.equal(calls.length, 2);
  });

  it('rejects a bad repo, sha, or folder with kind format and sends no request', async () => {
    const { fetch, calls } = fakeFetch(() => json(treeBody));
    const client = createSourceTreeClient({ fetch, apiBase: API });
    const badRepos = [
      'https://gitlab.com/acme/widget',
      'https://github.com/acme',
      'https://github.com/acme/widget/extra',
      'https://github.com/ac me/widget',
      'https://github.com/../widget',
      'http://github.com/acme/widget',
      42,
    ];
    for (const repo of badRepos) {
      await rejectsWith(client.paths(/** @type {any} */ (repo), SHA), 'format', null);
    }
    for (const sha of ['A'.repeat(40), 'a'.repeat(39), 'main', null]) {
      await rejectsWith(client.paths(REPO, /** @type {any} */ (sha)), 'format', null);
    }
    for (const folder of ['..', 'a/../b', '/a', 'a/', 'a//b', 'a b', 'a?x', null]) {
      await rejectsWith(client.packageName(REPO, SHA, /** @type {any} */ (folder)), 'format', null);
    }
    assert.equal(calls.length, 0);
  });

  it('fails the run on a marked rate limit, but keeps cached answers', async () => {
    const { fetch, calls } = fakeFetch(({ url }) =>
      url.pathname.includes(OTHER_SHA) ? statusOnly(403, { 'x-ratelimit-remaining': '0' }) : json(treeBody),
    );
    const client = createSourceTreeClient({ fetch, apiBase: API, token: TOKEN });
    const before = await client.paths(REPO, SHA);
    await rejectsWith(client.paths(REPO, OTHER_SHA), 'rate-limit', 403);
    await rejectsWith(client.paths('https://github.com/acme/other', SHA), 'rate-limit', 403);
    await rejectsWith(client.packageName(REPO, SHA, ''), 'rate-limit', 403);
    assert.equal(await client.paths(REPO, SHA), before);
    assert.equal(calls.length, 2);
  });

  it('treats a 429 with retry-after as a rate limit', async () => {
    const { fetch, calls } = fakeFetch(() => statusOnly(429, { 'retry-after': '60' }));
    const client = createSourceTreeClient({ fetch, apiBase: API });
    await rejectsWith(client.paths(REPO, SHA), 'rate-limit', 429);
    await rejectsWith(client.paths(REPO, OTHER_SHA), 'rate-limit', 429);
    assert.equal(calls.length, 1);
  });

  it('keeps an unmarked 403 or a 404 tree to its key', async () => {
    const { fetch, calls } = fakeFetch(({ url }) => {
      if (url.pathname.includes(OTHER_SHA)) return json(treeBody);
      return url.pathname.includes('/widget/') ? statusOnly(404) : statusOnly(403);
    });
    const client = createSourceTreeClient({ fetch, apiBase: API });
    await rejectsWith(client.paths(REPO, SHA), 'status', 404);
    await rejectsWith(client.paths(REPO, SHA), 'status', 404);
    await rejectsWith(client.paths('https://github.com/acme/other', SHA), 'status', 403);
    assert.equal((await client.paths(REPO, OTHER_SHA)).size, 2);
    assert.equal(calls.length, 3);
  });

  it('fails the run on a 5xx with kind status', async () => {
    const { fetch, calls } = fakeFetch(() => statusOnly(502));
    const client = createSourceTreeClient({ fetch, apiBase: API });
    await rejectsWith(client.paths(REPO, SHA), 'status', 502);
    await rejectsWith(client.packageName(REPO, SHA, ''), 'status', 502);
    assert.equal(calls.length, 1);
  });

  it('fails the run on a network error with kind network', async () => {
    let count = 0;
    const fetch = async () => {
      count += 1;
      throw new TypeError(`fetch failed for ${TOKEN}`);
    };
    const client = createSourceTreeClient({ fetch, apiBase: API, token: TOKEN });
    await rejectsWith(client.paths(REPO, SHA), 'network', null);
    await rejectsWith(client.paths(REPO, OTHER_SHA), 'network', null);
    assert.equal(count, 1);
  });

  it('shares one request between concurrent calls', async () => {
    /** @type {(value: Response) => void} */
    let release = () => {};
    const { fetch, calls } = fakeFetch(() => new Promise((resolve) => (release = resolve)));
    const client = createSourceTreeClient({ fetch, apiBase: API });
    const a = client.paths(REPO, SHA);
    const b = client.paths(REPO, SHA);
    await new Promise((resolve) => setImmediate(resolve));
    release(json(treeBody));
    const [first, second] = await Promise.all([a, b]);
    assert.equal(first, second);
    assert.equal(calls.length, 1);
  });
});
