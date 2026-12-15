// Covers reputation from deps.dev dependents for PyPI and Maven (REQ-140).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { registryDataClients } from '../lib/registry-data.mjs';
import { createReputationCheck, NO_DEPENDENTS_REASON, NO_DEPENDENTS_POINTS, FAILED_REASON } from '../lib/checks/reputation.mjs';

const DD = 'https://deps.test';
const NOW = () => new Date('2026-12-15T00:00:00Z');
const noNpm = { packument: async () => { throw new Error('npm read for a non-npm record'); } };
const noSearch = { stats: async () => { throw new Error('npm search for a non-npm record'); } };

/** @param {Record<string, any>} bodies */
function fakeFetch(bodies) {
  /** @type {string[]} */
  const urls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (u) => {
    urls.push(String(u));
    const body = bodies[String(u)];
    if (body === undefined) return new Response('', { status: 404 });
    if (body === 'fail') throw new Error('network');
    return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  return { fetch, urls };
}

const pkgUrl = (sys, name) => `${DD}/v3/systems/${sys}/packages/${encodeURIComponent(name)}`;
const depUrl = (sys, name, v) => `${DD}/v3alpha/systems/${sys}/packages/${encodeURIComponent(name)}/versions/${encodeURIComponent(v)}:dependents`;
const versions = (...dates) => ({ versions: dates.map((publishedAt, i) => ({ versionKey: { version: `1.${i}.0` }, publishedAt })) });
const check = (fetch) => createReputationCheck({ registry: noNpm, search: noSearch, now: NOW, stats: registryDataClients({ fetch, depsDevUrl: DD }) });

describe('REQ-140 deps.dev reputation', () => {
  it('AC-1 warns on a new package with no dependents', async () => {
    const { fetch } = fakeFetch({
      [pkgUrl('pypi', 'fresh')]: versions('2026-11-25T00:00:00Z', '2026-12-01T00:00:00Z'),
      [depUrl('pypi', 'fresh', '1.1.0')]: { dependentCount: 0 },
      [pkgUrl('maven', 'org.acme:used')]: versions('2026-11-25T00:00:00Z'),
      [depUrl('maven', 'org.acme:used', '1.0.0')]: { dependentCount: 3 },
    });
    const found = await check(fetch).run({ name: 'fresh', version: '1.1.0', ecosystem: 'pypi' });
    assert.deepEqual(found.map((f) => [f.severity, f.points, f.reason]), [['warn', NO_DEPENDENTS_POINTS, NO_DEPENDENTS_REASON]]);
    assert.deepEqual(await check(fetch).run({ name: 'org.acme:used', version: '1.0.0', ecosystem: 'maven' }), []);
  });

  it('AC-2 gives an older package no finding and no dependents read', async () => {
    const { fetch, urls } = fakeFetch({ [pkgUrl('maven', 'org.acme:old')]: versions('2023-01-01T00:00:00Z', '2026-12-01T00:00:00Z') });
    assert.deepEqual(await check(fetch).run({ name: 'org.acme:old', version: '1.1.0', ecosystem: 'maven' }), []);
    assert.ok(!urls.some((u) => u.includes(':dependents')));
  });

  it('AC-3 gives an info finding on a failed read', async () => {
    const { fetch } = fakeFetch({ [pkgUrl('pypi', 'down')]: 'fail' });
    const found = await check(fetch).run({ name: 'down', version: '1.0.0', ecosystem: 'pypi' });
    assert.equal(found[0].severity, 'info');
    assert.ok(found[0].reason.startsWith(FAILED_REASON));
  });
});
