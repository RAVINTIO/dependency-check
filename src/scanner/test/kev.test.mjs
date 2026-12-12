// REGRESSION-CANDIDATE: covers the KEV catalogue download once per run, tagged for human review
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { KEV_URL, ExploitDataError, createKevClient } from '../lib/kev.mjs';
import { ExploitDataError as EpssExploitDataError, TIMEOUT_MS } from '../lib/epss.mjs';
import { runScan } from '../lib/scan.mjs';
import { HIGH_ADVISORY, fakeGitHub, readV3Lockfile } from './fixtures/cli/fake-github.mjs';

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
    assert.deepEqual(first, second);
    assert.deepEqual(second, third);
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

describe('req-008-exploit-data: KEV no retry after failure', () => {
  it('keeps a failed download for the run, so a later load sends no request (ADR-0011)', async () => {
    let attempt = 0;
    const { fetch, calls } = fakeFetch(() => {
      attempt += 1;
      return attempt === 1 ? new Response('busy', { status: 503 }) : json(catalogue);
    });
    const client = createKevClient({ fetch, url: URL_BASE });

    await assert.rejects(client.load(), ExploitDataError);
    await assert.rejects(client.load(), ExploitDataError);

    assert.equal(calls.length, 1);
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

/**
 * Returns a body stream that sends some bytes and then fails with the error.
 * @param {string} text
 * @param {Error} error
 */
function failingStream(text, error) {
  let sent = false;
  return new ReadableStream({
    pull(controller) {
      if (sent) return controller.error(error);
      sent = true;
      controller.enqueue(new TextEncoder().encode(text));
    },
  });
}

const timeoutError = () => new DOMException('The operation was aborted due to timeout', 'TimeoutError');

const SCAN_TOKEN = 'ghp_fake-token-for-kev-tests';
const SCAN_API_BASE = 'https://api.example.test';
const SCAN_FEEDS = { osv: { 'a@1.4.0': [HIGH_ADVISORY] } };

/**
 * Wraps the fake GitHub so that EPSS and KEV answer through `feed`.
 * @param {Record<string, string | null>} lockfiles
 * @param {(kind: 'EPSS' | 'KEV') => Response} feed
 */
function scanFetch(lockfiles, feed) {
  const github = fakeGitHub(lockfiles, SCAN_FEEDS);
  const counts = { EPSS: 0, KEV: 0 };
  /** @type {typeof globalThis.fetch} */
  const fetch = async (input, init) => {
    const url = new URL(String(input));
    if (url.href === KEV_URL) {
      counts.KEV += 1;
      return feed('KEV');
    }
    if (url.origin === 'https://api.first.org') {
      counts.EPSS += 1;
      return feed('EPSS');
    }
    return github.fetch(input, init);
  };
  return { fetch, counts };
}

/**
 * Lists the info findings on package `a` in every repo.
 * @param {any} report
 */
function infoReasons(report) {
  return report.repos.map((/** @type {any} */ repo) => {
    const pkg = repo.packages.find((/** @type {any} */ entry) => entry.name === 'a');
    return pkg?.findings.find((/** @type {any} */ finding) => finding.severity === 'info')?.reason;
  });
}

describe('req-016-feed-failure-paths: round 2 fixes', () => {
  it('F-1 rejects every later load with the same error and sends no request', async () => {
    const { fetch, calls } = fakeFetch(() => new Response('busy', { status: 500 }));
    const client = createKevClient({ fetch, url: URL_BASE });

    const first = await client.load().catch((error) => error);
    assert.ok(first instanceof ExploitDataError);
    await new Promise((resolve) => setTimeout(resolve));
    for (let i = 0; i < 4; i += 1) await assert.rejects(client.load(), (error) => error === first);
    assert.equal(calls.length, 1);
  });

  it('F-1 AC-1 sends one request to each failed feed for a scan of 3 repos', async () => {
    const lockfile = await readV3Lockfile();
    const { fetch, counts } = scanFetch(
      { 'acme/one': lockfile, 'acme/two': lockfile, 'acme/three': lockfile },
      () => new Response('busy', { status: 500 }),
    );

    const report = await runScan({ token: SCAN_TOKEN, fetch, apiBase: SCAN_API_BASE });

    assert.deepEqual(counts, { EPSS: 1, KEV: 1 });
    const reasons = infoReasons(report);
    assert.equal(reasons.length, 3);
    for (const reason of reasons) {
      assert.match(reason ?? '', /^exploit data unavailable: .*KEV .*500.*EPSS .*500|^exploit data unavailable: .*EPSS .*500.*KEV .*500/);
    }
  });

  it('F-3 AC-3 names a timeout when the KEV body stalls', async () => {
    const { fetch } = fakeFetch(() => new Response(failingStream('{"vulnerabilities":[', timeoutError()), { status: 200 }));
    await assert.rejects(createKevClient({ fetch, url: URL_BASE }).load(), (error) => {
      assert.ok(error instanceof ExploitDataError);
      assert.equal(error.source, 'KEV');
      assert.match(error.message, /^KEV .*TimeoutError/);
      assert.doesNotMatch(error.message, /JSON/);
      return true;
    });
  });

  it('F-3 AC-3 puts the timeout in the info finding of a scan', async () => {
    const lockfile = await readV3Lockfile();
    const { fetch } = scanFetch({ 'acme/one': lockfile }, (kind) =>
      kind === 'KEV'
        ? new Response(failingStream('{"vulnerabilities":[', timeoutError()), { status: 200 })
        : Response.json({ data: [] }),
    );

    const report = await runScan({ token: SCAN_TOKEN, fetch, apiBase: SCAN_API_BASE });

    const [reason] = infoReasons(report);
    assert.match(reason ?? '', /TimeoutError/);
    assert.doesNotMatch(reason ?? '', /JSON/);
  });

  it('F-3 refuses a KEV body that declares more than 50,000,000 bytes', async () => {
    const { fetch } = fakeFetch(
      () => new Response(JSON.stringify(catalogue), { status: 200, headers: { 'content-length': '50000001' } }),
    );
    await assert.rejects(createKevClient({ fetch, url: URL_BASE }).load(), (error) => {
      assert.ok(error instanceof ExploitDataError);
      assert.match(error.message, /^KEV .*larger than 50000000 bytes/);
      return true;
    });
  });

  it('F-4 returns a copy, so a caller cannot change the cache', async () => {
    const { fetch, calls } = fakeFetch(() => json(catalogue));
    const client = createKevClient({ fetch, url: URL_BASE });

    const first = await client.load();
    first.get('CVE-2021-44228').ransomware = false;
    first.set('CVE-2099-99999', { ransomware: true });
    first.delete('CVE-2026-140097');
    const second = await client.load();
    second.clear();
    const third = await client.load();

    assert.equal(calls.length, 1);
    assert.notEqual(first, third);
    assert.equal(third.size, 5);
    assert.deepEqual(third.get('CVE-2021-44228'), { ransomware: true });
    assert.equal(third.has('CVE-2026-140097'), true);
    assert.equal(third.has('CVE-2099-99999'), false);
  });

  it('cancels the body of a failed response', async () => {
    for (const status of [404, 429, 500, 503]) {
      let cancelled = false;
      let left = 3;
      const stream = new ReadableStream({
        pull(controller) {
          if (left === 0) return controller.close();
          left -= 1;
          controller.enqueue(new TextEncoder().encode('busy'));
        },
        cancel() {
          cancelled = true;
        },
      });
      const { fetch } = fakeFetch(() => new Response(stream, { status }));
      await assert.rejects(createKevClient({ fetch, url: URL_BASE }).load(), ExploitDataError);
      assert.equal(cancelled, true, `status ${status}`);
    }
  });
});

describe('req-016-feed-failure-paths: regression', () => {
  it('rejects a body without a vulnerabilities list', async () => {
    for (const body of [{}, { vulnerabilities: {} }, { vulnerabilities: 'x' }]) {
      const { fetch } = fakeFetch(() => json(body));
      await assert.rejects(createKevClient({ fetch, url: URL_BASE }).load(), ExploitDataError);
    }
  });

  it('skips entries with no cveID, a non-string cveID, or a lower case id', async () => {
    const { fetch } = fakeFetch(() =>
      json({
        vulnerabilities: [
          {},
          null,
          { cveID: 5 },
          { cveID: 'cve-2024-1234' },
          { cveID: 'CVE-2024-1234', knownRansomwareCampaignUse: 'Known' },
        ],
      }),
    );
    const result = await createKevClient({ fetch, url: URL_BASE }).load();
    assert.deepEqual([...result], [['CVE-2024-1234', { ransomware: true }]]);
  });

  it('shares one request among three concurrent loads', async () => {
    const { fetch, calls } = fakeFetch(() => json({ vulnerabilities: [] }));
    const client = createKevClient({ fetch, url: URL_BASE });
    const results = await Promise.all([client.load(), client.load(), client.load()]);
    assert.equal(calls.length, 1);
    for (const result of results) assert.equal(result.size, 0);
  });

  it('shares one failed request among concurrent loads', async () => {
    const { fetch, calls } = fakeFetch(() => new Response('busy', { status: 500 }));
    const client = createKevClient({ fetch, url: URL_BASE });
    const results = await Promise.allSettled([client.load(), client.load()]);
    assert.deepEqual(
      results.map((result) => result.status),
      ['rejected', 'rejected'],
    );
    assert.equal(calls.length, 1);
  });

  it('sends no Authorization header', async () => {
    const { fetch, calls } = fakeFetch(() => json({ vulnerabilities: [] }));
    await createKevClient({ fetch, url: URL_BASE }).load();
    assert.equal(new Headers(calls[0].init.headers).has('authorization'), false);
    assert.equal(calls[0].url, URL_BASE);
  });
});
