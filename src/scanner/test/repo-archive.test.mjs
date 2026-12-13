import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';

import { createRepoArchiveClient } from '../lib/repo-archive.mjs';
import { packTarball } from './fixtures/cli/fake-github.mjs';

const TOKEN = 'ghp_FAKE_TOKEN_123';
const API = 'https://api.example.test';
const ARCHIVE = packTarball({ 'index.js': "require('one')", 'lib/a.ts': "import b from 'two'", 'package.json': '{"scripts":{"x":"three"}}' });

/**
 * A fake fetch: the API answers with a redirect, and the archive host serves the bytes.
 * @param {{ api?: (url: URL) => Response, archive?: (url: URL) => Response }} [answers]
 */
function fakeFetch(answers = {}) {
  /** @type {Array<{ url: URL, init: any }>} */
  const calls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (input, init) => {
    const url = new URL(String(input));
    calls.push({ url, init });
    if (url.origin === API) {
      if (answers.api) return answers.api(url);
      return new Response(null, { status: 302, headers: { location: 'https://archive.example.test/o/r/tar.gz/main?token=signed' } });
    }
    if (answers.archive) return answers.archive(url);
    return new Response(ARCHIVE, { status: 200 });
  };
  return { fetch, calls };
}

/** @param {any} init */
const authOf = (init) => new Headers(init?.headers).get('authorization');

describe('REQ-057 source imports: the archive client', () => {
  it('AC-3 reads the names and sends the token to the API host only', async () => {
    const { fetch, calls } = fakeFetch();
    const client = createRepoArchiveClient({ fetch, apiBase: API, token: TOKEN });

    const result = await client.imports('o', 'r');

    assert.equal(result.status, 'read');
    assert.equal(result.files, 2);
    assert.deepEqual([...result.names].sort(), ['one', 'three', 'two']);
    assert.equal(calls.length, 2);
    assert.equal(calls[0].url.href, `${API}/repos/o/r/tarball`);
    assert.equal(calls[0].init.redirect, 'manual');
    assert.equal(authOf(calls[0].init), `Bearer ${TOKEN}`);
    assert.equal(calls[1].url.host, 'archive.example.test');
    assert.equal(authOf(calls[1].init), null);
    assert.equal(calls[1].init.redirect, 'error');
  });

  it('reads an archive that the API serves at once', async () => {
    const { fetch, calls } = fakeFetch({ api: () => new Response(ARCHIVE, { status: 200 }) });
    const result = await createRepoArchiveClient({ fetch, apiBase: API, token: TOKEN }).imports('o', 'r');
    assert.equal(result.status, 'read');
    assert.equal(calls.length, 1);
  });

  it('reads a plain tar archive as well as a gzip one', async () => {
    const { fetch } = fakeFetch({ archive: () => new Response(gunzipSync(ARCHIVE), { status: 200 }) });
    const result = await createRepoArchiveClient({ fetch, apiBase: API, token: TOKEN }).imports('o', 'r');
    assert.equal(result.files, 2);
  });

  it('never follows a redirect to a plain HTTP host', async () => {
    const { fetch, calls } = fakeFetch({ api: () => new Response(null, { status: 302, headers: { location: 'http://archive.example.test/x' } }) });
    const result = await createRepoArchiveClient({ fetch, apiBase: API, token: TOKEN }).imports('o', 'r');
    assert.deepEqual(result, { status: 'skipped', reason: 'archive request failed' });
    assert.equal(calls.length, 1);
  });

  it('gives a skip for an error status, a network failure, or bad bytes', async () => {
    const cases = [
      fakeFetch({ api: () => new Response('no', { status: 404 }) }),
      fakeFetch({ archive: () => new Response('no', { status: 500 }) }),
      fakeFetch({ archive: () => { throw new TypeError('fetch failed'); } }),
    ];
    for (const { fetch } of cases) {
      assert.deepEqual(await createRepoArchiveClient({ fetch, apiBase: API, token: TOKEN }).imports('o', 'r'), { status: 'skipped', reason: 'archive request failed' });
    }
    const bad = fakeFetch({ archive: () => new Response(Buffer.from([0x1f, 0x8b, 1, 2, 3]), { status: 200 }) });
    assert.deepEqual(await createRepoArchiveClient({ fetch: bad.fetch, apiBase: API, token: TOKEN }).imports('o', 'r'), { status: 'skipped', reason: 'archive unreadable' });
  });

  it('gives a skip for an archive over the byte cap', async () => {
    const big = fakeFetch({ archive: () => new Response(Buffer.alloc(2048), { status: 200, headers: { 'content-length': '2048' } }) });
    const client = createRepoArchiveClient({ fetch: big.fetch, apiBase: API, token: TOKEN, maxBytes: 1024 });
    assert.deepEqual(await client.imports('o', 'r'), { status: 'skipped', reason: 'archive too large' });
  });

  it('refuses an owner or repo name that would change the path', async () => {
    const { fetch, calls } = fakeFetch();
    const client = createRepoArchiveClient({ fetch, apiBase: API, token: TOKEN });
    assert.equal((await client.imports('o', '../x')).status, 'skipped');
    assert.equal(calls.length, 0);
  });

  it('never puts the token in a reason', async () => {
    const { fetch } = fakeFetch({ archive: () => { throw new Error(`boom ${TOKEN}`); } });
    const result = await createRepoArchiveClient({ fetch, apiBase: API, token: TOKEN }).imports('o', 'r');
    assert.ok(!JSON.stringify(result).includes(TOKEN));
  });
});
