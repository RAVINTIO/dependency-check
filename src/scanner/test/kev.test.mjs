// REGRESSION-CANDIDATE: covers the KEV catalogue download once per run, tagged for human review
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { KEV_URL, ExploitDataError, createKevClient } from '../lib/kev.mjs';
import { ExploitDataError as EpssExploitDataError, TIMEOUT_MS } from '../lib/epss.mjs';

const URL_BASE = 'https://kev.example.test/known_exploited_vulnerabilities.json';
const fixtureDir = new URL('./fixtures/exploit/', import.meta.url);

/** @param {string} name */
async function fixture(name) {
  return JSON.parse(await readFile(new URL(name, fixtureDir), 'utf8'));
}

/**
 * Returns a fake fetch that records each call and answers through a router.
 * @param {(call: { url: string, init: RequestInit }) => Response | Promise<Response>} route
 */
function fakeFetch(route) {
  /** @type {{ url: string, init: RequestInit }[]} */
  const calls = [];
  const fetch = async (/** @type {any} */ input, init = {}) => {
    const call = { url: String(input), init };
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

const catalogue = await fixture('kev-catalogue.json');

describe('req-008-exploit-data: KEV client contract', () => {
  it('exports the KEV URL and shares the error class with EPSS', () => {
    assert.equal(
      KEV_URL,
      'https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json',
    );
    assert.equal(ExploitDataError, EpssExploitDataError);
  });

  it('defaults the URL to the CISA GitHub copy', async () => {
    const { fetch, calls } = fakeFetch(() => json(catalogue));
    await createKevClient({ fetch }).load();
    assert.equal(calls[0].url, KEV_URL);
    assert.equal(calls[0].init.method ?? 'GET', 'GET');
  });

  it('keeps only entries whose cveID matches the CVE pattern', async () => {
    const { fetch } = fakeFetch(() =>
      json({
        vulnerabilities: [
          { cveID: 'CVE-2021-44228', knownRansomwareCampaignUse: 'Known' },
          { cveID: 'CVE-21-1', knownRansomwareCampaignUse: 'Known' },
          { cveID: 42, knownRansomwareCampaignUse: 'Unknown' },
          { knownRansomwareCampaignUse: 'Unknown' },
          null,
          { cveID: 'CVE-2026-10001' },
          { cveID: 'CVE-2026-10002', knownRansomwareCampaignUse: 'known' },
        ],
      }),
    );
    const result = await createKevClient({ fetch, url: URL_BASE }).load();
    assert.deepEqual(
      [...result],
      [
        ['CVE-2021-44228', { ransomware: true }],
        ['CVE-2026-10001', { ransomware: false }],
        ['CVE-2026-10002', { ransomware: false }],
      ],
    );
  });
});

describe('req-008-exploit-data: AC-2 KEV once per run', () => {
  it('downloads once for two concurrent loads and one later, and maps the ransomware flag', async () => {
    const { fetch, calls } = fakeFetch(() => json(catalogue));
    const client = createKevClient({ fetch, url: URL_BASE });

    const [first, second] = await Promise.all([client.load(), client.load()]);
    const third = await client.load();

    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, URL_BASE);
    assert.equal(first, second);
    assert.equal(second, third);
    assert.deepEqual(
      [...first],
      [
        ['CVE-2021-44228', { ransomware: true }],
        ['CVE-2026-140097', { ransomware: false }],
        ['CVE-2026-136858', { ransomware: false }],
        ['CVE-2026-142748', { ransomware: true }],
        ['CVE-2024-10441', { ransomware: true }],
      ],
    );
  });
});

describe('req-008-exploit-data: KEV retry after failure', () => {
  it('drops a failed download so a later load retries', async () => {
    let attempt = 0;
    const { fetch, calls } = fakeFetch(() => {
      attempt += 1;
      return attempt === 1 ? new Response('busy', { status: 503 }) : json(catalogue);
    });
    const client = createKevClient({ fetch, url: URL_BASE });

    await assert.rejects(client.load(), ExploitDataError);
    const result = await client.load();

    assert.equal(calls.length, 2);
    assert.equal(result.size, 5);
  });
});

describe('req-008-exploit-data: AC-3 KEV source failure', () => {
  it('raises ExploitDataError naming KEV and the status for a 503', async () => {
    const { fetch } = fakeFetch(() => new Response('busy', { status: 503 }));
    await assert.rejects(createKevClient({ fetch, url: URL_BASE }).load(), (error) => {
      assert.ok(error instanceof ExploitDataError);
      assert.equal(error.name, 'ExploitDataError');
      assert.equal(error.source, 'KEV');
      assert.equal(error.status, 503);
      assert.match(error.message, /^KEV .*503/);
      return true;
    });
  });

  it('raises ExploitDataError with the error name and a null status when fetch rejects', async () => {
    const { fetch } = fakeFetch(() => {
      throw new TypeError('fetch failed for https://secret@kev.example.test');
    });
    await assert.rejects(createKevClient({ fetch, url: URL_BASE }).load(), (error) => {
      assert.ok(error instanceof ExploitDataError);
      assert.equal(error.source, 'KEV');
      assert.equal(error.status, null);
      assert.match(error.message, /TypeError$/);
      assert.equal(error.message.includes('secret'), false);
      assert.equal(error.message.includes('example.test'), false);
      return true;
    });
  });

  it('raises ExploitDataError for a body that is not valid JSON', async () => {
    const { fetch } = fakeFetch(() => new Response('<html>', { status: 200 }));
    await assert.rejects(createKevClient({ fetch, url: URL_BASE }).load(), (error) => {
      assert.ok(error instanceof ExploitDataError);
      assert.equal(error.source, 'KEV');
      return true;
    });
  });

  it('raises ExploitDataError for a body without a vulnerabilities array', async () => {
    for (const body of [{ title: 'KEV' }, { vulnerabilities: {} }, null, []]) {
      const { fetch } = fakeFetch(() => json(body));
      await assert.rejects(createKevClient({ fetch, url: URL_BASE }).load(), (error) => {
        assert.ok(error instanceof ExploitDataError);
        assert.equal(error.source, 'KEV');
        return true;
      });
    }
  });
});

describe('req-008-exploit-data: KEV request hygiene', () => {
  it('NFR-008 downloads the catalogue once per run', async () => {
    const { fetch, calls } = fakeFetch(() => json(catalogue));
    const client = createKevClient({ fetch, url: URL_BASE });
    for (let i = 0; i < 5; i += 1) await client.load();
    assert.equal(calls.length, 1);
  });

  it('NFR-009 sets a 30 second timeout signal on the call', async (t) => {
    const timeout = t.mock.method(AbortSignal, 'timeout');
    const { fetch, calls } = fakeFetch(() => json(catalogue));

    await createKevClient({ fetch, url: URL_BASE }).load();

    assert.equal(calls.length, 1);
    assert.ok(calls[0].init.signal instanceof AbortSignal);
    assert.equal(timeout.mock.callCount(), 1);
    assert.deepEqual(timeout.mock.calls[0].arguments, [TIMEOUT_MS]);
  });

  it('NFR-011 sends no Authorization header', async () => {
    const { fetch, calls } = fakeFetch(() => json(catalogue));
    await createKevClient({ fetch, url: URL_BASE }).load();
    assert.equal(new Headers(calls[0].init.headers).has('authorization'), false);
  });
});
