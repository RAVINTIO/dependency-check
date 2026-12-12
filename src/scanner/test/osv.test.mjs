// REGRESSION-CANDIDATE: covers OSV advisory lookup in batches with paging and a record cache, tagged for human review
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import {
  OSV_API_BASE,
  BATCH_SIZE,
  TIMEOUT_MS,
  OsvError,
  createOsvClient,
} from '../lib/osv.mjs';

const API_BASE = 'https://osv.example.test';
const fixtureDir = new URL('./fixtures/osv/', import.meta.url);

/** @param {string} name */
async function fixture(name) {
  return JSON.parse(await readFile(new URL(name, fixtureDir), 'utf8'));
}

/**
 * @typedef {object} Call
 * @property {URL} url
 * @property {RequestInit} init
 * @property {any} body The parsed JSON request body, or undefined for a GET.
 */

/**
 * Returns a fake fetch that records each call and answers through a router.
 * @param {(call: Call) => Response | Promise<Response>} route
 */
function fakeFetch(route) {
  /** @type {Call[]} */
  const calls = [];
  const fetch = async (input, init = {}) => {
    const call = {
      url: new URL(String(input)),
      init,
      body: typeof init.body === 'string' ? JSON.parse(init.body) : undefined,
    };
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

/** @param {Call} call */
const isBatch = (call) => call.url.pathname === '/v1/querybatch';

/**
 * Builds package version records in the shape that the lockfile parser gives.
 * @param {number} count
 * @param {string} [prefix]
 */
function packageVersions(count, prefix = 'pkg') {
  return Array.from({ length: count }, (_, i) => ({ name: `${prefix}-${i}`, version: '1.0.0' }));
}

/** @param {string[]} ids */
const vulns = (ids) => ids.map((id) => ({ id, modified: '2026-01-01T00:00:00Z' }));

/** Answers each query in a batch with no advisories. */
const emptyBatch = (/** @type {Call} */ call) => json({ results: call.body.queries.map(() => ({})) });

describe('req-005-osv-lookup: client contract', () => {
  it('exports the API base, batch size, and timeout', () => {
    assert.equal(OSV_API_BASE, 'https://api.osv.dev');
    assert.equal(BATCH_SIZE, 1000);
    assert.equal(TIMEOUT_MS, 30000);
  });

  it('defaults the API base to OSV', async () => {
    const { fetch, calls } = fakeFetch(emptyBatch);
    await createOsvClient({ fetch }).lookup([{ name: 'a', version: '1.0.0' }]);
    assert.equal(calls[0].url.toString(), 'https://api.osv.dev/v1/querybatch');
  });

  it('sends no call for an empty list', async () => {
    const { fetch, calls } = fakeFetch(emptyBatch);
    const result = await createOsvClient({ fetch, apiBase: API_BASE }).lookup([]);
    assert.equal(result.size, 0);
    assert.equal(calls.length, 0);
  });

  it('maps a real OSV batch answer to advisory ids', async () => {
    const answer = await fixture('querybatch-lodash-left-pad.json');
    const { fetch, calls } = fakeFetch(() => json(answer));
    const client = createOsvClient({ fetch, apiBase: API_BASE });

    const result = await client.lookup([
      { name: 'lodash', version: '4.17.20' },
      { name: 'left-pad', version: '1.3.0' },
    ]);

    assert.equal(calls[0].init.method, 'POST');
    assert.deepEqual(calls[0].body, {
      queries: [
        { package: { name: 'lodash', ecosystem: 'npm' }, version: '4.17.20' },
        { package: { name: 'left-pad', ecosystem: 'npm' }, version: '1.3.0' },
      ],
    });
    assert.deepEqual(
      [...result],
      [
        [
          'lodash@4.17.20',
          ['GHSA-29mw-wpgm-hmr9', 'GHSA-35jh-r3h4-6jhm', 'GHSA-r5fr-rjxr-66jc', 'GHSA-xxjr-mmjv-4gpg'],
        ],
        ['left-pad@1.3.0', []],
      ],
    );
  });
});

describe('req-005-osv-lookup: AC-1 batches and dedupe', () => {
  it('sends 2 batch calls of 1,000 and 500 queries for 1,500 unique and 10 repeats', async () => {
    const unique = packageVersions(1500);
    const repeats = unique.slice(0, 10).map((record) => ({ ...record }));
    const { fetch, calls } = fakeFetch(emptyBatch);
    const client = createOsvClient({ fetch, apiBase: API_BASE });

    const result = await client.lookup([...unique, ...repeats]);

    assert.equal(calls.length, 2);
    assert.deepEqual(
      calls.map((call) => call.body.queries.length),
      [1000, 500],
    );
    for (const call of calls) {
      assert.equal(call.url.toString(), `${API_BASE}/v1/querybatch`);
      assert.equal(call.init.method, 'POST');
      const headers = new Headers(call.init.headers);
      assert.equal(headers.get('content-type'), 'application/json');
      assert.equal(headers.get('accept'), 'application/json');
    }
    const sent = calls.flatMap((call) => call.body.queries.map((q) => `${q.package.name}@${q.version}`));
    assert.equal(new Set(sent).size, 1500);
    assert.equal(result.size, 1500);
  });
});

describe('req-005-osv-lookup: AC-2 paging and record cache', () => {
  it('follows the page token once and fetches the shared record once', async () => {
    const shared = 'GHSA-35jh-r3h4-6jhm';
    const record = await fixture(`${shared}.json`);
    const { fetch, calls } = fakeFetch((call) => {
      if (isBatch(call)) {
        const [first] = call.body.queries;
        if (first.page_token === undefined) {
          return json({
            results: [
              { vulns: vulns([shared]), next_page_token: 'page-2' },
              { vulns: vulns([shared]) },
            ],
          });
        }
        return json({ results: [{ vulns: vulns(['MAL-2026-1']) }] });
      }
      const id = decodeURIComponent(call.url.pathname.slice('/v1/vulns/'.length));
      return json(id === shared ? record : { id });
    });
    const client = createOsvClient({ fetch, apiBase: API_BASE });

    const result = await client.lookup([
      { name: 'lodash', version: '4.17.20' },
      { name: 'lodash-es', version: '4.17.20' },
    ]);

    const batches = calls.filter(isBatch);
    assert.equal(batches.length, 2);
    assert.deepEqual(batches[1].body.queries, [
      { package: { name: 'lodash', ecosystem: 'npm' }, version: '4.17.20', page_token: 'page-2' },
    ]);
    assert.deepEqual(result.get('lodash@4.17.20'), [shared, 'MAL-2026-1']);
    assert.deepEqual(result.get('lodash-es@4.17.20'), [shared]);

    const ids = [...result.values()].flat();
    const records = await Promise.all(ids.map((id) => client.getVuln(id)));
    await client.getVuln(shared);

    const gets = calls.filter((call) => !isBatch(call));
    assert.equal(gets.length, 2);
    assert.equal(gets.filter((call) => call.url.pathname === `/v1/vulns/${shared}`).length, 1);
    for (const call of gets) {
      assert.equal(call.init.method ?? 'GET', 'GET');
      assert.equal(new Headers(call.init.headers).get('accept'), 'application/json');
    }
    assert.deepEqual(records[0], record);
  });

  it('follows a chain of page tokens until none remains', async () => {
    const { fetch, calls } = fakeFetch((call) => {
      const token = call.body.queries[0].page_token;
      if (token === undefined) return json({ results: [{ vulns: vulns(['A-1']), next_page_token: 't1' }] });
      if (token === 't1') return json({ results: [{ vulns: vulns(['A-2', 'A-1']), next_page_token: 't2' }] });
      return json({ results: [{ vulns: vulns(['A-3']) }] });
    });
    const client = createOsvClient({ fetch, apiBase: API_BASE });

    const result = await client.lookup([{ name: 'a', version: '1.0.0' }]);

    assert.equal(calls.length, 3);
    assert.deepEqual(result.get('a@1.0.0'), ['A-1', 'A-2', 'A-3']);
  });

  it('encodes the advisory id in the record path', async () => {
    const { fetch, calls } = fakeFetch(() => json({ id: 'a/b' }));
    await createOsvClient({ fetch, apiBase: API_BASE }).getVuln('a/b');
    assert.equal(calls[0].url.toString(), `${API_BASE}/v1/vulns/a%2Fb`);
  });
});

describe('req-005-osv-lookup: AC-3 no advisories', () => {
  it('maps each key to an empty list when OSV answers with empty objects', async () => {
    const { fetch } = fakeFetch(emptyBatch);
    const client = createOsvClient({ fetch, apiBase: API_BASE });

    const result = await client.lookup(packageVersions(3));

    assert.deepEqual(
      [...result],
      [
        ['pkg-0@1.0.0', []],
        ['pkg-1@1.0.0', []],
        ['pkg-2@1.0.0', []],
      ],
    );
  });
});

describe('req-005-osv-lookup: lookup cache', () => {
  it('serves package versions from an earlier lookup without sending them again', async () => {
    const { fetch, calls } = fakeFetch((call) =>
      json({ results: call.body.queries.map((q) => ({ vulns: vulns([`GHSA-${q.package.name}`]) })) }),
    );
    const client = createOsvClient({ fetch, apiBase: API_BASE });

    await client.lookup([
      { name: 'a', version: '1.0.0' },
      { name: 'b', version: '1.0.0' },
    ]);
    const second = await client.lookup([
      { name: 'b', version: '1.0.0' },
      { name: 'c', version: '1.0.0' },
    ]);
    const third = await client.lookup([{ name: 'a', version: '1.0.0' }]);

    assert.equal(calls.length, 2);
    assert.deepEqual(calls[1].body.queries, [{ package: { name: 'c', ecosystem: 'npm' }, version: '1.0.0' }]);
    assert.deepEqual(
      [...second],
      [
        ['b@1.0.0', ['GHSA-b']],
        ['c@1.0.0', ['GHSA-c']],
      ],
    );
    assert.deepEqual([...third], [['a@1.0.0', ['GHSA-a']]]);
  });
});

describe('req-005-osv-lookup: advisory id filter', () => {
  it('drops ids outside the allowed pattern or over 200 characters', async () => {
    const longest = `G${'a'.repeat(199)}`;
    const { fetch } = fakeFetch(() =>
      json({
        results: [
          {
            vulns: [
              ...vulns(['GHSA-1', 'bad id', '<script>', '', `G${'a'.repeat(200)}`, longest, 'MAL-2026_1.x:y']),
              { id: 42, modified: '2026-01-01T00:00:00Z' },
              { modified: '2026-01-01T00:00:00Z' },
            ],
          },
        ],
      }),
    );
    const client = createOsvClient({ fetch, apiBase: API_BASE });

    const result = await client.lookup([{ name: 'a', version: '1.0.0' }]);

    assert.deepEqual(result.get('a@1.0.0'), ['GHSA-1', longest, 'MAL-2026_1.x:y']);
  });
});

describe('req-005-osv-lookup: error mapping', () => {
  const one = [{ name: 'a', version: '1.0.0' }];

  it('raises OsvError with the status for a non-2xx batch answer', async () => {
    const { fetch } = fakeFetch(() => new Response('boom', { status: 500 }));
    const client = createOsvClient({ fetch, apiBase: API_BASE });

    await assert.rejects(client.lookup(one), (error) => {
      assert.ok(error instanceof OsvError);
      assert.equal(error.name, 'OsvError');
      assert.equal(error.status, 500);
      assert.equal(error.message, 'OSV POST /v1/querybatch failed with status 500');
      return true;
    });
  });

  it('raises OsvError with the status for a non-2xx record answer', async () => {
    const { fetch } = fakeFetch(() => new Response('missing', { status: 404 }));
    const client = createOsvClient({ fetch, apiBase: API_BASE });

    await assert.rejects(client.getVuln('GHSA-1'), (error) => {
      assert.ok(error instanceof OsvError);
      assert.equal(error.status, 404);
      assert.equal(error.message, 'OSV GET /v1/vulns/GHSA-1 failed with status 404');
      return true;
    });
  });

  it('raises OsvError with the error name and a null status when fetch rejects', async () => {
    const { fetch } = fakeFetch(() => {
      throw new DOMException('The operation timed out.', 'TimeoutError');
    });
    const client = createOsvClient({ fetch, apiBase: API_BASE });

    await assert.rejects(client.lookup(one), (error) => {
      assert.ok(error instanceof OsvError);
      assert.equal(error.status, null);
      assert.equal(error.message, 'OSV POST /v1/querybatch failed: TimeoutError');
      return true;
    });
    await assert.rejects(client.getVuln('GHSA-1'), (error) => {
      assert.ok(error instanceof OsvError);
      assert.equal(error.status, null);
      assert.equal(error.message, 'OSV GET /v1/vulns/GHSA-1 failed: TimeoutError');
      return true;
    });
  });

  it('raises OsvError for a body that is not valid JSON', async () => {
    const { fetch } = fakeFetch(() => new Response('<html>', { status: 200 }));
    const client = createOsvClient({ fetch, apiBase: API_BASE });

    await assert.rejects(client.lookup(one), OsvError);
    await assert.rejects(client.getVuln('GHSA-1'), OsvError);
  });

  it('raises OsvError for a batch answer without one result per query', async () => {
    const { fetch } = fakeFetch(() => json({ results: [] }));
    const client = createOsvClient({ fetch, apiBase: API_BASE });

    await assert.rejects(client.lookup(one), OsvError);
  });

  it('retries a record fetch after a failure', async () => {
    let attempt = 0;
    const { fetch, calls } = fakeFetch(() => {
      attempt += 1;
      return attempt === 1 ? new Response('busy', { status: 503 }) : json({ id: 'GHSA-1' });
    });
    const client = createOsvClient({ fetch, apiBase: API_BASE });

    await assert.rejects(client.getVuln('GHSA-1'), OsvError);
    assert.deepEqual(await client.getVuln('GHSA-1'), { id: 'GHSA-1', aliases: [] });
    assert.equal(calls.length, 2);
  });
});

describe('req-005-osv-lookup: request hygiene', () => {
  it('sets a 30 second timeout signal on every call', async (t) => {
    const timeout = t.mock.method(AbortSignal, 'timeout');
    const { fetch, calls } = fakeFetch((call) => (isBatch(call) ? emptyBatch(call) : json({ id: 'GHSA-1' })));
    const client = createOsvClient({ fetch, apiBase: API_BASE });

    await client.lookup([{ name: 'a', version: '1.0.0' }]);
    await client.getVuln('GHSA-1');

    assert.equal(calls.length, 2);
    for (const call of calls) assert.ok(call.init.signal instanceof AbortSignal);
    assert.equal(timeout.mock.callCount(), 2);
    for (const call of timeout.mock.calls) assert.deepEqual(call.arguments, [TIMEOUT_MS]);
  });

  it('sends no Authorization header', async () => {
    const { fetch, calls } = fakeFetch((call) => (isBatch(call) ? emptyBatch(call) : json({ id: 'GHSA-1' })));
    const client = createOsvClient({ fetch, apiBase: API_BASE });

    await client.lookup([{ name: 'a', version: '1.0.0' }]);
    await client.getVuln('GHSA-1');

    for (const call of calls) assert.equal(new Headers(call.init.headers).has('authorization'), false);
  });
});

describe('req-005-osv-lookup: NFR-004 OSV call count', () => {
  it('sends 1 batch call per 1,000 unique package versions and 1 record fetch per unique advisory', async () => {
    const pool = ['GHSA-aaaa-1111', 'GHSA-bbbb-2222', 'MAL-2026-3'];
    const { fetch, calls } = fakeFetch((call) => {
      if (isBatch(call)) {
        return json({
          results: call.body.queries.map((_, i) => ({ vulns: vulns([pool[i % pool.length]]) })),
        });
      }
      return json({ id: decodeURIComponent(call.url.pathname.split('/').pop() ?? '') });
    });
    const client = createOsvClient({ fetch, apiBase: API_BASE });
    const packages = packageVersions(2500);

    const result = await client.lookup([...packages, ...packages.slice(0, 100)]);
    await Promise.all([...result.values()].flat().map((id) => client.getVuln(id)));

    assert.equal(calls.filter(isBatch).length, 3);
    assert.equal(calls.filter((call) => !isBatch(call)).length, pool.length);
  });
});

describe('req-005-osv-lookup: improve cycle 1 fixes', () => {
  it('keeps the requested id and drops aliases outside the id pattern', async () => {
    const { fetch } = fakeFetch(() => json({ id: 'evil id/../<x>', aliases: ['CVE-2026-1', 'bad\nalias', 7] }));
    const record = await createOsvClient({ fetch, apiBase: API_BASE }).getVuln('GHSA-aaaa');
    assert.equal(record.id, 'GHSA-aaaa');
    assert.deepEqual(record.aliases, ['CVE-2026-1']);
  });

  it('raises OsvError when a query keeps returning a page token', async () => {
    const { fetch, calls } = fakeFetch(() => json({ results: [{ vulns: vulns(['A-1']), next_page_token: 'same' }] }));
    const client = createOsvClient({ fetch, apiBase: API_BASE });
    await assert.rejects(client.lookup([{ name: 'a', version: '1.0.0' }]), OsvError);
    assert.ok(calls.length <= 10, `sent ${calls.length} calls`);
  });
});
