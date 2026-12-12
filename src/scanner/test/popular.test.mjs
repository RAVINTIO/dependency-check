// Covers the popular names client: one download per run, names read as text only,
// and a failure that stays for the run.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  MAX_LIST_BYTES,
  POPULAR_URL,
  PopularListError,
  TIMEOUT_MS,
  TOP_COUNT,
  createPopularClient,
} from '../lib/popular.mjs';

const LIST_URL = 'https://popular.example.test/top.js';

/**
 * @typedef {object} Call
 * @property {string} url
 * @property {RequestInit} init
 */

/**
 * Returns a fake fetch that records each call and answers through a router.
 * @param {(call: Call) => Response | Promise<Response>} route
 */
function fakeFetch(route) {
  /** @type {Call[]} */
  const calls = [];
  const fetch = async (/** @type {any} */ input, init = {}) => {
    const call = { url: String(input), init };
    calls.push(call);
    return route(call);
  };
  return { fetch, calls };
}

/**
 * @param {string} body
 * @param {number} [status]
 */
const text = (body, status = 200) => new Response(body, { status, headers: { 'content-type': 'text/plain' } });

/**
 * Builds a file in the shape of the real list.
 * @param {string[]} names
 */
const listFile = (names) => `export const top = [\n${names.map((name) => `  '${name}',\n`).join('')}]\n`;

const REAL_SHAPE = "export const top = [\n  'semver',\n  '@types/node',\n  'lodash',\n]";

describe('REQ-029 popular names', () => {
  it('exports the list URL, the timeout, the size cap, and the top count', () => {
    assert.equal(POPULAR_URL, 'https://raw.githubusercontent.com/wooorm/npm-high-impact/main/lib/top.js');
    assert.equal(TIMEOUT_MS, 30000);
    assert.equal(MAX_LIST_BYTES, 5_000_000);
    assert.equal(TOP_COUNT, 5000);
  });

  it('defaults to the npm-high-impact list', async () => {
    const { fetch, calls } = fakeFetch(() => text(REAL_SHAPE));
    await createPopularClient({ fetch }).load();
    assert.equal(calls[0].url, POPULAR_URL);
  });

  it('uses a custom url', async () => {
    const { fetch, calls } = fakeFetch(() => text(REAL_SHAPE));
    await createPopularClient({ fetch, url: LIST_URL }).load();
    assert.equal(calls[0].url, LIST_URL);
  });

  it('sends one request for concurrent and later calls', async () => {
    const { fetch, calls } = fakeFetch(() => text(REAL_SHAPE));
    const client = createPopularClient({ fetch, url: LIST_URL });
    const [first, second] = await Promise.all([client.load(), client.load()]);
    const later = await client.load();
    assert.equal(calls.length, 1);
    assert.deepEqual(second, first);
    assert.deepEqual(later, first);
  });

  it('reads a file in the real shape', async () => {
    const { fetch } = fakeFetch(() => text(REAL_SHAPE));
    const { all, top } = await createPopularClient({ fetch, url: LIST_URL }).load();
    assert.ok(all instanceof Set);
    assert.deepEqual([...all].sort(), ['@types/node', 'lodash', 'semver']);
    assert.deepEqual(top, ['semver', 'lodash']);
  });

  it('drops strings that are not valid npm names', async () => {
    const long = 'a'.repeat(215);
    const body = listFile(['react', 'Bad Name', 'UPPER', '', long, '@scope/ok', '@Scope/no', '@/x', 'a/b']);
    const { fetch } = fakeFetch(() => text(body));
    const { all, top } = await createPopularClient({ fetch, url: LIST_URL }).load();
    assert.deepEqual([...all].sort(), ['@scope/ok', 'react']);
    assert.deepEqual(top, ['react']);
  });

  it('keeps a name of 214 characters', async () => {
    const name = 'b'.repeat(214);
    const { fetch } = fakeFetch(() => text(listFile([name])));
    const { all } = await createPopularClient({ fetch, url: LIST_URL }).load();
    assert.ok(all.has(name));
  });

  it('reads a hostile file as text and never runs it', async () => {
    const body = [
      "process.exit(1)",
      "export const top = ['express', ''); globalThis.pwned = true; ('', 'chalk']",
      "globalThis.pwned = true",
    ].join('\n');
    const { fetch } = fakeFetch(() => text(body));
    const { all, top } = await createPopularClient({ fetch, url: LIST_URL }).load();
    assert.equal(/** @type {any} */ (globalThis).pwned, undefined);
    assert.ok(all.has('express'));
    assert.ok(all.has('chalk'));
    assert.deepEqual(top, ['express', 'chalk']);
  });

  it('caps top at TOP_COUNT unscoped names and keeps every name in all', async () => {
    const names = Array.from({ length: 6000 }, (_, index) => `pkg-${index}`);
    const { fetch } = fakeFetch(() => text(listFile(['@s/first', ...names])));
    const { all, top } = await createPopularClient({ fetch, url: LIST_URL }).load();
    assert.equal(all.size, 6001);
    assert.equal(top.length, TOP_COUNT);
    assert.equal(top[0], 'pkg-0');
    assert.equal(top[TOP_COUNT - 1], `pkg-${TOP_COUNT - 1}`);
  });

  it('lists a repeated name once in top', async () => {
    const { fetch } = fakeFetch(() => text(listFile(['a', 'b', 'a', 'c', 'b'])));
    const { all, top } = await createPopularClient({ fetch, url: LIST_URL }).load();
    assert.equal(all.size, 3);
    assert.deepEqual(top, ['a', 'b', 'c']);
  });

  it('rejects twice on a 503 and sends one request', async () => {
    const { fetch, calls } = fakeFetch(() => text('unavailable', 503));
    const client = createPopularClient({ fetch, url: LIST_URL });
    for (let attempt = 0; attempt < 2; attempt += 1) {
      await assert.rejects(client.load(), (error) => {
        assert.ok(error instanceof PopularListError);
        assert.equal(error.name, 'PopularListError');
        assert.equal(error.status, 503);
        assert.equal(error.message, 'popular package list request failed with status 503');
        return true;
      });
    }
    assert.equal(calls.length, 1);
  });

  it('rejects with a null status when the request throws', async () => {
    const fetch = async () => {
      throw new TypeError('fetch failed');
    };
    await assert.rejects(createPopularClient({ fetch, url: LIST_URL }).load(), (error) => {
      assert.ok(error instanceof PopularListError);
      assert.equal(error.status, null);
      assert.equal(error.message, 'popular package list request failed: TypeError');
      assert.ok(!error.message.includes(LIST_URL));
      return true;
    });
  });

  it('rejects a file with no package names', async () => {
    const { fetch } = fakeFetch(() => text("export const top = ['Bad Name', '']\n"));
    await assert.rejects(createPopularClient({ fetch, url: LIST_URL }).load(), (error) => {
      assert.ok(error instanceof PopularListError);
      assert.equal(error.message, 'popular package list holds no package names');
      assert.equal(error.status, 200);
      return true;
    });
  });

  it('sends only an Accept header and an abort signal', async () => {
    const { fetch, calls } = fakeFetch(() => text(REAL_SHAPE));
    await createPopularClient({ fetch, url: LIST_URL }).load();
    const { init } = calls[0];
    assert.equal(init.method, 'GET');
    const headers = new Headers(init.headers);
    assert.equal(headers.get('accept'), 'text/plain');
    assert.equal(headers.has('authorization'), false);
    assert.deepEqual([...headers.keys()], ['accept']);
    assert.ok(init.signal instanceof AbortSignal);
  });

  it('rejects a body past MAX_LIST_BYTES', async () => {
    const big = "'a',".repeat(Math.ceil(MAX_LIST_BYTES / 4) + 1);
    const { fetch } = fakeFetch(() => text(big));
    await assert.rejects(createPopularClient({ fetch, url: LIST_URL }).load(), (error) => {
      assert.ok(error instanceof PopularListError);
      assert.equal(error.status, 200);
      assert.match(error.message, /^popular package list body is larger than 5000000 bytes$/);
      return true;
    });
  });
});
