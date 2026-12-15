// Covers registry identity for crates and gems, and reputation for crates (REQ-137).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { createCratesDataClient, createRubyGemsDataClient, registryDataClients } from '../lib/registry-data.mjs';
import { createRegistryIdentityCheck } from '../lib/checks/registry-identity.mjs';
import { createReputationCheck, SPIKE_REASON } from '../lib/checks/reputation.mjs';

const IDX = 'https://index.test';
const API = 'https://crates.test/api/v1';
const RG = 'https://gems.test';
const CRATES_SRC = 'registry+https://github.com/rust-lang/crates.io-index';
const HEX = 'ab'.repeat(32);
const OTHER = 'cd'.repeat(32);
const sri = (hex) => `sha256-${Buffer.from(hex, 'hex').toString('base64')}`;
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
    if (typeof body === 'string') return new Response(body, { status: 200 });
    return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  return { fetch, urls };
}

const crate = (name, version, integrity = sri(HEX), resolved = CRATES_SRC) => ({ name, version, ecosystem: 'cargo', integrity, resolved });

/** Daily downloads for the 30 days to 2026-12-14, with `spike` per day in the last 7. */
function downloads(base, spike) {
  const rows = [];
  for (let d = 0; d < 30; d += 1) {
    const date = new Date(Date.UTC(2026, 11, 14 - d)).toISOString().slice(0, 10);
    rows.push({ version: 1, downloads: d < 7 ? spike : base, date });
  }
  return { version_downloads: rows, meta: { extra_downloads: [] } };
}

describe('REQ-137 crates and gems registry checks', () => {
  it('AC-1 blocks a crate or gem whose lockfile hash differs from the registry', async () => {
    const line = (vers, cksum) => JSON.stringify({ name: 'demo', vers, cksum, yanked: false });
    const { fetch } = fakeFetch({
      [`${IDX}/de/mo/demo`]: `${line('1.0.0', HEX)}\n${line('1.1.0', OTHER)}\n`,
      [`${RG}/api/v1/versions/rack.json`]: [{ number: '3.0.0', platform: 'ruby', sha: OTHER }, { number: '3.0.0', platform: 'java', sha: HEX }],
    });
    const hashes = registryDataClients({ fetch, cratesIndexUrl: IDX, cratesApiUrl: API, rubyGemsUrl: RG });
    const check = createRegistryIdentityCheck({ client: noNpm, now: NOW, hashes });
    assert.deepEqual(await check.run(crate('demo', '1.0.0')), []);
    const forged = await check.run(crate('demo', '1.1.0'));
    assert.equal(forged[0].severity, 'block');
    const gem = { name: 'rack', ecosystem: 'gem', resolved: 'https://rubygems.org/' };
    assert.equal((await check.run({ ...gem, version: '3.0.0', integrity: sri(HEX) }))[0].severity, 'block');
    assert.deepEqual(await check.run({ ...gem, version: '3.0.0-java', integrity: sri(HEX) }), []);
  });

  it('AC-2 warns on a download spike of a young crate and reads no stats for an old one', async () => {
    const { fetch, urls } = fakeFetch({
      [`${API}/crates/young`]: { crate: { created_at: '2026-10-16T00:00:00Z' } },
      [`${API}/crates/young/downloads`]: downloads(10, 500),
      [`${API}/crates/young/reverse_dependencies?per_page=1`]: { meta: { total: 3 } },
      [`${API}/crates/old`]: { crate: { created_at: '2015-01-01T00:00:00Z' } },
    });
    const stats = registryDataClients({ fetch, cratesIndexUrl: IDX, cratesApiUrl: API, rubyGemsUrl: RG });
    const check = createReputationCheck({ registry: noNpm, search: noSearch, now: NOW, stats });
    const found = await check.run(crate('young', '0.1.0'));
    assert.deepEqual(found.map((f) => f.reason), [SPIKE_REASON]);
    assert.deepEqual(await check.run(crate('old', '1.0.0')), []);
    assert.ok(!urls.some((u) => u.includes('/crates/old/')));
  });

  it('AC-3 gives an info finding on a failed read and skips other registries', async () => {
    const { fetch, urls } = fakeFetch({ [`${IDX}/3/d/dwn`]: 'fail' });
    const client = createCratesDataClient({ fetch, indexUrl: IDX, apiUrl: API });
    const check = createRegistryIdentityCheck({ client: noNpm, now: NOW, hashes: new Map([['cargo', client]]) });
    const failed = await check.run(crate('dwn', '1.0.0'));
    assert.equal(failed[0].severity, 'info');
    const before = urls.length;
    const other = await check.run(crate('dwn', '1.0.0', sri(HEX), 'sparse+https://crates.acme.example/'));
    assert.equal(other[0].severity, 'info');
    assert.equal(urls.length, before);
    assert.equal(createRubyGemsDataClient({ fetch, url: RG }).covers({ resolved: 'https://gems.acme.example/' }), false);
  });
});
