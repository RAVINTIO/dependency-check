// REGRESSION-CANDIDATE: covers EPSS lookup in batches with a run cache, tagged for human review
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import {
  EPSS_API_BASE,
  EPSS_BATCH_SIZE,
  TIMEOUT_MS,
  CVE_ID,
  ExploitDataError,
  createEpssClient,
} from '../lib/epss.mjs';

const API_BASE = 'https://epss.example.test';
const fixtureDir = new URL('./fixtures/exploit/', import.meta.url);

/** @param {string} name */
async function fixture(name) {
  return JSON.parse(await readFile(new URL(name, fixtureDir), 'utf8'));
}

/**
 * @typedef {object} Call
 * @property {URL} url
 * @property {RequestInit} init
 * @property {string[]} cves The CVE ids in the query, or none.
 */

/**
 * Returns a fake fetch that records each call and answers through a router.
 * @param {(call: Call) => Response | Promise<Response>} route
 */
function fakeFetch(route) {
  /** @type {Call[]} */
  const calls = [];
  const fetch = async (/** @type {any} */ input, init = {}) => {
    const url = new URL(String(input));
    const list = url.searchParams.get('cve');
    const call = { url, init, cves: list ? list.split(',') : [] };
    calls.push(call);
    return route(call);
  };
  return { fetch, calls };
}

/** @param {unknown} body */
function json(body) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
}

/** Answers each asked CVE with a fixed score. */
const scoreAll = (/** @type {Call} */ call) =>
  json({
    status: 'OK',
    data: call.cves.map((cve) => ({ cve, epss: '0.5', percentile: '0.9', date: '2026-12-11' })),
  });

/** @param {number} count */
const cveIds = (count) => Array.from({ length: count }, (_, i) => `CVE-2026-${String(10000 + i)}`);

describe('req-008-exploit-data: EPSS client contract', () => {
  it('exports the API base, batch size, timeout, and CVE pattern', () => {
    assert.equal(EPSS_API_BASE, 'https://api.first.org');
    assert.equal(EPSS_BATCH_SIZE, 100);
    assert.equal(TIMEOUT_MS, 30000);
    assert.ok(CVE_ID.test('CVE-2021-23337'));
    assert.ok(CVE_ID.test('CVE-2026-140097'));
    assert.equal(CVE_ID.test('CVE-2021-123'), false);
    assert.equal(CVE_ID.test('GHSA-35jh-r3h4-6jhm'), false);
    assert.equal(CVE_ID.test('CVE-2021-23337,CVE-2020-1'), false);
  });

  it('defaults the API base to FIRST', async () => {
    const { fetch, calls } = fakeFetch(scoreAll);
    await createEpssClient({ fetch }).lookup(['CVE-2021-23337']);
    assert.equal(calls[0].url.origin, 'https://api.first.org');
    assert.equal(calls[0].url.pathname, '/data/v1/epss');
  });

  it('sends no call for an empty list or a list with no valid id', async () => {
    const { fetch, calls } = fakeFetch(scoreAll);
    const client = createEpssClient({ fetch, apiBase: API_BASE });
    assert.equal((await client.lookup([])).size, 0);
    assert.equal((await client.lookup(['GHSA-1', 'CVE-1', ''])).size, 0);
    assert.equal(calls.length, 0);
  });

  it('maps a captured EPSS answer to numbers', async () => {
    const answer = await fixture('epss-lodash-log4j.json');
    const { fetch, calls } = fakeFetch(() => json(answer));
    const client = createEpssClient({ fetch, apiBase: API_BASE });

    const result = await client.lookup(['CVE-2021-23337', 'CVE-2020-28500', 'CVE-2021-44228']);

    assert.equal(calls[0].init.method ?? 'GET', 'GET');
    assert.deepEqual(calls[0].cves, ['CVE-2021-23337', 'CVE-2020-28500', 'CVE-2021-44228']);
    assert.deepEqual(result.get('CVE-2021-23337'), { score: 0.13637, percentile: 0.96691 });
    assert.deepEqual(result.get('CVE-2020-28500'), { score: 0.04719, percentile: 0.92261 });
    assert.deepEqual(result.get('CVE-2021-44228'), { score: 0.99999, percentile: 1 });
  });

  it('leaves a CVE that EPSS does not list out of the map', async () => {
    const { fetch } = fakeFetch(() => json({ status: 'OK', data: [] }));
    const result = await createEpssClient({ fetch, apiBase: API_BASE }).lookup(['CVE-2021-23337']);
    assert.equal(result.has('CVE-2021-23337'), false);
    assert.equal(result.size, 0);
  });

  it('returns only the ids asked, even when EPSS lists more', async () => {
    const { fetch } = fakeFetch(() =>
      json({
        data: [
          { cve: 'CVE-2021-23337', epss: '0.1', percentile: '0.2' },
          { cve: 'CVE-2099-99999', epss: '0.3', percentile: '0.4' },
        ],
      }),
    );
    const result = await createEpssClient({ fetch, apiBase: API_BASE }).lookup(['CVE-2021-23337']);
    assert.deepEqual([...result.keys()], ['CVE-2021-23337']);
  });
});

describe('req-008-exploit-data: AC-1 EPSS batches', () => {
  it('sends 3 calls of 100, 100, and 50 ids for 250 unique, 5 repeats, and 1 bad id', async () => {
    const unique = cveIds(250);
    const { fetch, calls } = fakeFetch(scoreAll);
    const client = createEpssClient({ fetch, apiBase: API_BASE });

    const result = await client.lookup([...unique, ...unique.slice(0, 5), 'CVE-2026-12']);

    assert.equal(calls.length, 3);
    assert.deepEqual(
      calls.map((call) => call.cves.length),
      [100, 100, 50],
    );
    assert.deepEqual(calls.flatMap((call) => call.cves).sort(), [...unique].sort());
    for (const call of calls) {
      assert.equal(call.url.origin, API_BASE);
      assert.equal(call.url.pathname, '/data/v1/epss');
    }
    assert.equal(result.size, 250);
    for (const cve of unique) assert.deepEqual(result.get(cve), { score: 0.5, percentile: 0.9 });
  });
});

describe('req-008-exploit-data: NFR-008 EPSS call count and cache', () => {
  it('sends 1 call per 100 unique CVEs', async () => {
    const { fetch, calls } = fakeFetch(scoreAll);
    await createEpssClient({ fetch, apiBase: API_BASE }).lookup(cveIds(301));
    assert.equal(calls.length, 4);
  });

  it('asks only for ids that no earlier lookup resolved', async () => {
    const { fetch, calls } = fakeFetch(scoreAll);
    const client = createEpssClient({ fetch, apiBase: API_BASE });

    await client.lookup(['CVE-2021-23337', 'CVE-2020-28500']);
    const result = await client.lookup(['CVE-2021-23337', 'CVE-2021-44228']);

    assert.equal(calls.length, 2);
    assert.deepEqual(calls[1].cves, ['CVE-2021-44228']);
    assert.deepEqual([...result.keys()].sort(), ['CVE-2021-23337', 'CVE-2021-44228']);
  });

  it('caches a CVE that EPSS does not list', async () => {
    const { fetch, calls } = fakeFetch(() => json({ data: [] }));
    const client = createEpssClient({ fetch, apiBase: API_BASE });

    await client.lookup(['CVE-2021-23337']);
    const result = await client.lookup(['CVE-2021-23337']);

    assert.equal(calls.length, 1);
    assert.equal(result.size, 0);
  });

  it('retries after a failure', async () => {
    let attempt = 0;
    const { fetch, calls } = fakeFetch((call) => {
      attempt += 1;
      return attempt === 1 ? new Response('busy', { status: 503 }) : scoreAll(call);
    });
    const client = createEpssClient({ fetch, apiBase: API_BASE });

    await assert.rejects(client.lookup(['CVE-2021-23337']), ExploitDataError);
    const result = await client.lookup(['CVE-2021-23337']);

    assert.equal(calls.length, 2);
    assert.deepEqual(result.get('CVE-2021-23337'), { score: 0.5, percentile: 0.9 });
  });
});

describe('req-008-exploit-data: EPSS number filtering', () => {
  it('drops rows with a bad cve or numbers that are not finite in [0, 1]', async () => {
    const asked = ['CVE-2026-10001', 'CVE-2026-10002', 'CVE-2026-10003', 'CVE-2026-10004', 'CVE-2026-10005'];
    const { fetch } = fakeFetch(() =>
      json({
        data: [
          { cve: 'CVE-2026-10001', epss: '0', percentile: '1' },
          { cve: 'CVE-2026-10002', epss: '1.5', percentile: '0.5' },
          { cve: 'CVE-2026-10003', epss: 'NaN', percentile: '0.5' },
          { cve: 'CVE-2026-10004', epss: '0.2', percentile: '-0.1' },
          { cve: 'CVE-2026-10005', epss: 'Infinity', percentile: '0.5' },
          { cve: 'cve-2026-10001', epss: '0.9', percentile: '0.9' },
          { cve: 42, epss: '0.9', percentile: '0.9' },
          null,
          'CVE-2026-10001',
        ],
      }),
    );
    const result = await createEpssClient({ fetch, apiBase: API_BASE }).lookup(asked);
    assert.deepEqual([...result], [['CVE-2026-10001', { score: 0, percentile: 1 }]]);
  });

  it('drops rows whose numbers are empty or missing', async () => {
    const { fetch } = fakeFetch(() =>
      json({
        data: [
          { cve: 'CVE-2026-10001', epss: '', percentile: '0.5' },
          { cve: 'CVE-2026-10002', percentile: '0.5' },
        ],
      }),
    );
    const result = await createEpssClient({ fetch, apiBase: API_BASE }).lookup(['CVE-2026-10001', 'CVE-2026-10002']);
    assert.equal(result.size, 0);
  });
});

describe('req-008-exploit-data: AC-3 EPSS source failure', () => {
  const one = ['CVE-2021-23337'];

  it('raises ExploitDataError naming EPSS and the status for a 503', async () => {
    const { fetch } = fakeFetch(() => new Response('busy', { status: 503 }));
    await assert.rejects(createEpssClient({ fetch, apiBase: API_BASE }).lookup(one), (error) => {
      assert.ok(error instanceof ExploitDataError);
      assert.equal(error.name, 'ExploitDataError');
      assert.equal(error.source, 'EPSS');
      assert.equal(error.status, 503);
      assert.match(error.message, /^EPSS .*503/);
      return true;
    });
  });

  it('raises ExploitDataError with the error name and a null status when fetch rejects', async () => {
    const { fetch } = fakeFetch(() => {
      throw new DOMException('The operation timed out.', 'TimeoutError');
    });
    await assert.rejects(createEpssClient({ fetch, apiBase: API_BASE }).lookup(one), (error) => {
      assert.ok(error instanceof ExploitDataError);
      assert.equal(error.source, 'EPSS');
      assert.equal(error.status, null);
      assert.match(error.message, /TimeoutError$/);
      assert.equal(error.message.includes(API_BASE), false);
      assert.equal(error.message.includes('timed out'), false);
      return true;
    });
  });

  it('raises ExploitDataError for a body that is not valid JSON', async () => {
    const { fetch } = fakeFetch(() => new Response('<html>', { status: 200 }));
    await assert.rejects(createEpssClient({ fetch, apiBase: API_BASE }).lookup(one), (error) => {
      assert.ok(error instanceof ExploitDataError);
      assert.equal(error.source, 'EPSS');
      return true;
    });
  });

  it('raises ExploitDataError for a body without a data array', async () => {
    for (const body of [{ status: 'OK' }, { data: {} }, null, []]) {
      const { fetch } = fakeFetch(() => json(body));
      await assert.rejects(createEpssClient({ fetch, apiBase: API_BASE }).lookup(one), (error) => {
        assert.ok(error instanceof ExploitDataError);
        assert.equal(error.source, 'EPSS');
        return true;
      });
    }
  });
});

describe('req-008-exploit-data: EPSS request hygiene', () => {
  it('NFR-009 sets a 30 second timeout signal on every call', async (t) => {
    const timeout = t.mock.method(AbortSignal, 'timeout');
    const { fetch, calls } = fakeFetch(scoreAll);

    await createEpssClient({ fetch, apiBase: API_BASE }).lookup(cveIds(201));

    assert.equal(calls.length, 3);
    for (const call of calls) assert.ok(call.init.signal instanceof AbortSignal);
    assert.equal(timeout.mock.callCount(), 3);
    for (const call of timeout.mock.calls) assert.deepEqual(call.arguments, [TIMEOUT_MS]);
  });

  it('NFR-011 sends no Authorization header', async () => {
    const { fetch, calls } = fakeFetch(scoreAll);
    await createEpssClient({ fetch, apiBase: API_BASE }).lookup(cveIds(150));
    assert.equal(calls.length, 2);
    for (const call of calls) assert.equal(new Headers(call.init.headers).has('authorization'), false);
  });
});
