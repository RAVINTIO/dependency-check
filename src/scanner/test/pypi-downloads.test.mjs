// Covers PyPI reputation from pypistats.org downloads (REQ-144).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { registryDataClients } from '../lib/registry-data.mjs';
import { createReputationCheck, SPIKE_REASON, UNUSED_REASON, NO_DEPENDENTS_REASON } from '../lib/checks/reputation.mjs';

const DD = 'https://deps.test';
const PS = 'https://pypistats.test';
const NOW = () => new Date('2026-12-17T00:00:00Z');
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

const pkgUrl = (name) => `${DD}/v3/systems/pypi/packages/${encodeURIComponent(name)}`;
const depUrl = (name) => `${DD}/v3alpha/systems/pypi/packages/${encodeURIComponent(name)}/versions/1.0.0:dependents`;
const statsUrl = (name) => `${PS}/api/packages/${name}/recent`;
const published = (date) => ({ versions: [{ versionKey: { version: '1.0.0' }, publishedAt: date }] });
const recent = (week, month) => ({ data: { last_day: 1, last_week: week, last_month: month } });
const check = (fetch) => createReputationCheck({ registry: noNpm, search: noSearch, now: NOW, stats: registryDataClients({ fetch, depsDevUrl: DD, pypiStatsUrl: PS }) });
const pkg = (name) => ({ name, version: '1.0.0', ecosystem: 'pypi', resolved: null });

describe('REQ-144 PyPI weekly downloads', () => {
  it('AC-1 warns on a download spike or on heavy downloads with no dependents', async () => {
    const { fetch } = fakeFetch({
      [pkgUrl('spiky')]: published('2026-10-18T00:00:00Z'),
      [depUrl('spiky')]: { dependentCount: 4 },
      [statsUrl('spiky')]: recent(6000, 8000),
      [pkgUrl('lonely')]: published('2026-10-18T00:00:00Z'),
      [depUrl('lonely')]: { dependentCount: 0 },
      [statsUrl('lonely')]: recent(20000, 60000),
    });
    const run = check(fetch);
    assert.deepEqual((await run.run(pkg('spiky'))).map((f) => [f.points, f.reason]), [[10, SPIKE_REASON]]);
    assert.deepEqual((await run.run(pkg('lonely'))).map((f) => [f.points, f.reason]), [[10, UNUSED_REASON]]);
  });

  it('AC-2 sends no pypistats request for an old package', async () => {
    const { fetch, urls } = fakeFetch({ [pkgUrl('old')]: published('2023-01-01T00:00:00Z') });
    assert.deepEqual(await check(fetch).run(pkg('old')), []);
    assert.ok(!urls.some((u) => u.startsWith(PS)));
  });

  it('AC-3 keeps the no-dependents rule when pypistats fails or has no record', async () => {
    for (const body of ['fail', undefined]) {
      const { fetch, urls } = fakeFetch({
        [pkgUrl('fresh')]: published('2026-11-27T00:00:00Z'),
        [depUrl('fresh')]: { dependentCount: 0 },
        ...(body ? { [statsUrl('fresh')]: body } : {}),
      });
      assert.deepEqual((await check(fetch).run(pkg('fresh'))).map((f) => [f.points, f.reason]), [[5, NO_DEPENDENTS_REASON]]);
      assert.ok(urls.includes(statsUrl('fresh')));
    }
  });
});
