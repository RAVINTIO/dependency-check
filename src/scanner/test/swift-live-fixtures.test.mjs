// REQ-155: the Swift stats client falls back to deps.dev after a failed GitHub read (ADR-0089).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { createSwiftStatsClient } from '../lib/registry-data.mjs';

const GH = 'https://gh.test';
const DD = 'https://deps.test';
const REPO = 'github.com/acme/kit';
const ghUrl = `${GH}/repos/acme/kit`;
const goUrl = `${DD}/v3/systems/go/packages/${encodeURIComponent(REPO)}`;
const projectUrl = `${DD}/v3/projects/${encodeURIComponent(REPO)}`;

/** @param {Record<string, any>} answers A body, a status number, or 'throw'. */
function fakeFetch(answers) {
  /** @type {string[]} */
  const urls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (u) => {
    urls.push(String(u));
    const answer = answers[String(u)];
    if (answer === undefined || answer === 404) return new Response('{}', { status: 404 });
    if (answer === 'throw') throw new Error('network down');
    if (typeof answer === 'number') return new Response('{}', { status: answer });
    return new Response(JSON.stringify(answer), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  return { fetch, urls };
}

const depsDev = {
  [goUrl]: { versions: [{ publishedAt: '2024-05-01T00:00:00Z' }, { publishedAt: '2023-01-02T00:00:00Z' }] },
  [projectUrl]: { starsCount: 12, forksCount: 3 },
};

describe('REQ-155 Swift deps.dev fallback', () => {
  it('AC-1 reads deps.dev after a refused GitHub read', async () => {
    const { fetch } = fakeFetch({ [ghUrl]: 403, ...depsDev });
    const stats = await createSwiftStatsClient({ fetch, apiBase: GH, depsDevUrl: DD }).stats({ name: REPO });
    assert.deepEqual(stats, { found: true, created: Date.parse('2023-01-02T00:00:00Z'), weekly: null, monthly: null, dependents: null, stars: 12, forks: 3 });
  });

  it('AC-2 sends no deps.dev read while GitHub answers', async () => {
    const { fetch, urls } = fakeFetch({ [ghUrl]: { created_at: '2015-01-01T00:00:00Z', stargazers_count: 9, forks_count: 1 }, ...depsDev });
    const stats = await createSwiftStatsClient({ fetch, apiBase: GH, depsDevUrl: DD }).stats({ name: REPO });
    assert.equal(stats.stars, 9);
    assert.deepEqual(urls, [ghUrl]);
  });

  it('AC-2 sends no deps.dev read after a GitHub 404', async () => {
    const { fetch, urls } = fakeFetch({ ...depsDev });
    const stats = await createSwiftStatsClient({ fetch, apiBase: GH, depsDevUrl: DD }).stats({ name: REPO });
    assert.equal(stats.found, false);
    assert.deepEqual(urls, [ghUrl]);
  });

  it('AC-2 keeps the GitHub error when deps.dev has nothing or fails', async () => {
    const none = fakeFetch({ [ghUrl]: 403 });
    await assert.rejects(createSwiftStatsClient({ fetch: none.fetch, apiBase: GH, depsDevUrl: DD }).stats({ name: REPO }), /status 403/);
    const down = fakeFetch({ [ghUrl]: 'throw', [goUrl]: 'throw' });
    await assert.rejects(createSwiftStatsClient({ fetch: down.fetch, apiBase: GH, depsDevUrl: DD }).stats({ name: REPO }), /network down/);
  });

  it('AC-2 sends the GitHub token to GitHub only', async () => {
    /** @type {Record<string, string | undefined>} */
    const auth = {};
    /** @type {typeof globalThis.fetch} */
    const fetch = async (u, init) => {
      auth[String(u)] = /** @type {any} */ (init?.headers)?.Authorization;
      if (String(u) === ghUrl) return new Response('{}', { status: 403 });
      return new Response(JSON.stringify(depsDev[String(u)] ?? {}), { status: 200 });
    };
    await createSwiftStatsClient({ fetch, apiBase: GH, depsDevUrl: DD, token: 't0' }).stats({ name: REPO });
    assert.equal(auth[ghUrl], 'Bearer t0');
    assert.equal(auth[goUrl], undefined);
    assert.equal(auth[projectUrl], undefined);
  });
});

import { readFileSync } from 'node:fs';
import { createReputationCheck, NO_STARS_REASON } from '../lib/checks/reputation.mjs';
import { SWIFT } from '../lib/ecosystems.mjs';
import { DEPSDEV_URL } from '../lib/depsdev.mjs';
import { registryDataClients } from '../lib/registry-data.mjs';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/live/swift-depsdev.json', import.meta.url), 'utf8'));
const DAY_MS = 24 * 60 * 60 * 1000;

/** A fetch that refuses every GitHub API read with 403 and answers only the recorded deps.dev URLs. */
function replay() {
  /** @type {Map<string, unknown>} */
  const bodies = new Map();
  for (const m of fixture.modules) {
    bodies.set(m.packageUrl, m.package);
    bodies.set(m.projectUrl, m.project);
  }
  /** @type {typeof globalThis.fetch} */
  const fetch = async (input) => {
    const url = String(input);
    if (url.startsWith(`${GH}/`)) return new Response('{}', { status: 403 });
    if (!bodies.has(url)) throw new Error(`no recorded body for ${url}`);
    return new Response(JSON.stringify(bodies.get(url)), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  return fetch;
}

const firstPublish = (m) => Math.min(...m.package.versions.map((v) => Date.parse(v.publishedAt)));

describe('REQ-155 live Swift fixtures', () => {
  it('AC-3 holds three repos with the record time and deps.dev source URLs', () => {
    assert.ok(Number.isFinite(Date.parse(fixture.recordedAt)));
    assert.equal(fixture.modules.length, 3);
    for (const m of fixture.modules) {
      assert.equal(m.packageUrl, `${DEPSDEV_URL}/v3/systems/go/packages/${encodeURIComponent(m.name)}`);
      assert.equal(m.projectUrl, `${DEPSDEV_URL}/v3/projects/${encodeURIComponent(m.name)}`);
    }
  });

  it('AC-3 replays each repo through the real client with GitHub refused', async () => {
    const client = createSwiftStatsClient({ fetch: replay(), apiBase: GH });
    for (const m of fixture.modules) {
      const stats = await client.stats({ name: m.name });
      assert.equal(stats.found, true);
      assert.equal(stats.created, firstPublish(m));
      assert.equal(stats.stars, m.project.starsCount);
      assert.equal(stats.forks, m.project.forksCount);
      assert.ok(stats.stars > 0, m.name);
    }
  });

  it('AC-3 gives no no-stars finding for a live repo inside the young window', async () => {
    for (const m of fixture.modules) {
      const check = createReputationCheck({
        registry: { packument: async () => { throw new Error('npm read'); } },
        search: { stats: async () => { throw new Error('npm search'); } },
        now: () => new Date(firstPublish(m) + 10 * DAY_MS),
        stats: registryDataClients({ fetch: replay(), github: { fetch: replay(), apiBase: GH } }),
      });
      const findings = await check.run({ name: m.name, version: '1.0.0', ecosystem: SWIFT, resolved: null });
      assert.ok(!findings.some((f) => f.reason === NO_STARS_REASON), m.name);
      assert.ok(!findings.some((f) => f.severity === 'info' && /lookup failed/.test(f.reason)), m.name);
    }
  });
});
