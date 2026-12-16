// Covers reputation from repo stars and forks for Go and Swift (REQ-143).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { registryDataClients } from '../lib/registry-data.mjs';
import { createReputationCheck, NO_STARS_REASON, NO_STARS_POINTS, FAILED_REASON } from '../lib/checks/reputation.mjs';
import { GO, REPUTATION_ECOSYSTEMS, SWIFT } from '../lib/ecosystems.mjs';

const DD = 'https://deps.test';
const GH = 'https://gh.test';
const NOW = () => new Date('2026-12-16T00:00:00Z');
const noNpm = { packument: async () => { throw new Error('npm read for a non-npm record'); } };
const noSearch = { stats: async () => { throw new Error('npm search for a non-npm record'); } };

/** @param {Record<string, any>} bodies */
function fakeFetch(bodies) {
  /** @type {{ url: string, auth: string | null }[]} */
  const calls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (u, init) => {
    const headers = new Headers(/** @type {any} */ (init)?.headers);
    calls.push({ url: String(u), auth: headers.get('authorization') });
    const body = bodies[String(u)];
    if (body === undefined) return new Response('', { status: 404 });
    if (body === 'fail') throw new Error('network');
    return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  return { fetch, calls };
}

const goUrl = (name) => `${DD}/v3/systems/go/packages/${encodeURIComponent(name)}`;
const projectUrl = (repo) => `${DD}/v3/projects/${encodeURIComponent(`github.com/${repo}`)}`;
const repoUrl = (repo) => `${GH}/repos/${repo}`;
const versions = (...dates) => ({ versions: dates.map((publishedAt, i) => ({ versionKey: { version: `v1.${i}.0` }, publishedAt })) });
const check = (fetch, token) => createReputationCheck({
  registry: noNpm,
  search: noSearch,
  now: NOW,
  stats: registryDataClients({ fetch, depsDevUrl: DD, github: { fetch, apiBase: GH, token } }),
});
const go = (name) => ({ name, version: 'v1.0.0', ecosystem: GO, resolved: null });
const swift = (name) => ({ name, version: '1.0.0', ecosystem: SWIFT, resolved: null });

describe('REQ-143 Go and Swift reputation', () => {
  it('AC-1 warns on a new Go or Swift package whose repo has no stars and no forks', async () => {
    assert.ok(REPUTATION_ECOSYSTEMS.includes(GO) && REPUTATION_ECOSYSTEMS.includes(SWIFT));
    const { fetch, calls } = fakeFetch({
      [goUrl('github.com/acme/fresh/v2')]: versions('2026-11-26T00:00:00Z'),
      [projectUrl('acme/fresh')]: { starsCount: 0, forksCount: 0 },
      [repoUrl('acme/kit')]: { created_at: '2026-11-26T00:00:00Z', stargazers_count: 0, forks_count: 0 },
    });
    const run = check(fetch, 'tok');
    const goFindings = await run.run(go('github.com/acme/fresh/v2'));
    assert.deepEqual(goFindings.map((f) => [f.severity, f.points, f.reason]), [['warn', NO_STARS_POINTS, NO_STARS_REASON]]);
    assert.equal(NO_STARS_POINTS, 5);
    const swiftFindings = await run.run(swift('github.com/acme/kit'));
    assert.deepEqual(swiftFindings.map((f) => f.reason), [NO_STARS_REASON]);
    assert.equal(calls.find((c) => c.url === repoUrl('acme/kit'))?.auth, 'Bearer tok');
    assert.ok(calls.filter((c) => c.auth !== null).every((c) => c.url.startsWith(GH)));
  });

  it('AC-2 gives no finding for an old package or a starred repo, and reads no project when old', async () => {
    const { fetch, calls } = fakeFetch({
      [goUrl('github.com/acme/old')]: versions('2023-01-01T00:00:00Z'),
      [goUrl('github.com/acme/liked')]: versions('2026-11-26T00:00:00Z'),
      [projectUrl('acme/liked')]: { starsCount: 1, forksCount: 0 },
      [goUrl('golang.org/x/fresh')]: versions('2026-11-26T00:00:00Z'),
      [repoUrl('acme/forked')]: { created_at: '2026-11-26T00:00:00Z', stargazers_count: 0, forks_count: 2 },
    });
    const run = check(fetch);
    assert.deepEqual(await run.run(go('github.com/acme/old')), []);
    assert.ok(!calls.some((c) => c.url === projectUrl('acme/old')));
    assert.deepEqual(await run.run(go('github.com/acme/liked')), []);
    assert.deepEqual(await run.run(go('golang.org/x/fresh')), []);
    assert.deepEqual(await run.run(swift('github.com/acme/forked')), []);
    assert.deepEqual(await run.run(swift('gitlab.com/acme/kit')), []);
  });

  it('AC-3 gives an info finding when a read fails', async () => {
    const { fetch } = fakeFetch({
      [goUrl('github.com/acme/down')]: 'fail',
      [repoUrl('acme/down')]: 'fail',
    });
    const run = check(fetch);
    for (const pkg of [go('github.com/acme/down'), swift('github.com/acme/down')]) {
      const [finding] = await run.run(pkg);
      assert.equal(finding.severity, 'info');
      assert.match(finding.reason, new RegExp(FAILED_REASON));
    }
  });
});
