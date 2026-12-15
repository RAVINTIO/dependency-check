// Covers registry identity for Composer and NuGet, and reputation for Packagist (REQ-138).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { registryDataClients } from '../lib/registry-data.mjs';
import { parseComposerLock } from '../lib/composer-lock.mjs';
import { createRegistryIdentityCheck } from '../lib/checks/registry-identity.mjs';
import { createReputationCheck, SPIKE_REASON } from '../lib/checks/reputation.mjs';

const P2 = 'https://p2.test';
const PK = 'https://packagist.test';
const NG = 'https://nuget.test/v3';
const NOW = () => new Date('2026-12-15T00:00:00Z');
const noNpm = { packument: async () => { throw new Error('npm read for a non-npm record'); } };
const noSearch = { stats: async () => { throw new Error('npm search for a non-npm record'); } };
const zip = (ref) => `https://api.github.com/repos/acme/lib/zipball/${ref}`;
const HASH = Buffer.alloc(64, 1).toString('base64');
const OTHER = Buffer.alloc(64, 2).toString('base64');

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

const clients = (fetch) => registryDataClients({ fetch, packagistRepoUrl: P2, packagistUrl: PK, nugetUrl: NG });

/** Daily downloads for the 30 days to 2026-12-14, with `spike` per day in the last 7. */
function series(name, base, spike) {
  const labels = [];
  const values = [];
  for (let d = 29; d >= 0; d -= 1) {
    labels.push(new Date(Date.UTC(2026, 11, 14 - d)).toISOString().slice(0, 10));
    values.push(d < 7 ? spike : base);
  }
  return { labels, values: { [name]: values }, average: 'daily' };
}

describe('REQ-138 Composer and NuGet registry checks', () => {
  it('AC-1 blocks a Packagist dist URL or a NuGet hash that differs from the registry', async () => {
    const lock = JSON.stringify({
      packages: [
        { name: 'acme/lib', version: '1.0.0', dist: { url: zip('aaa') }, 'notification-url': 'https://packagist.org/downloads/' },
        { name: 'acme/lib', version: '1.1.0', dist: { url: zip('bad') }, 'notification-url': 'https://packagist.org/downloads/' },
      ],
    });
    const [good, forged] = parseComposerLock(lock).packages.map((p) => ({ ...p, ecosystem: 'composer' }));
    const leaf = `${NG}/registration5-semver1/acme.lib/2.0.0.json`;
    const catalog = 'https://api.nuget.org/v3/catalog0/data/x/acme.lib.2.0.0.json';
    const { fetch } = fakeFetch({
      [`${P2}/p2/acme/lib.json`]: { packages: { 'acme/lib': [{ version: '1.1.0', dist: { url: zip('bbb') } }, { version: '1.0.0', dist: { url: zip('aaa') } }] } },
      [leaf]: { catalogEntry: catalog },
      [catalog]: { packageHash: HASH, packageHashAlgorithm: 'SHA512' },
    });
    const check = createRegistryIdentityCheck({ client: noNpm, now: NOW, hashes: clients(fetch) });
    assert.deepEqual(await check.run(good), []);
    assert.equal((await check.run(forged))[0].severity, 'block');
    const nuget = { name: 'Acme.Lib', version: '2.0.0', ecosystem: 'nuget', resolved: null };
    assert.deepEqual(await check.run({ ...nuget, integrity: `sha512-${HASH}` }), []);
    assert.equal((await check.run({ ...nuget, integrity: `sha512-${OTHER}` }))[0].severity, 'block');
  });

  it('AC-2 warns on a download spike of a young Packagist package', async () => {
    const { fetch, urls } = fakeFetch({
      [`${PK}/packages/acme/young.json`]: { package: { time: '2026-10-16T00:00:00+00:00', dependents: 2 } },
      [`${PK}/packages/acme/young/stats/all.json?average=daily`]: series('acme/young', 10, 500),
      [`${PK}/packages/acme/old.json`]: { package: { time: '2015-01-01T00:00:00+00:00', dependents: 0 } },
    });
    const check = createReputationCheck({ registry: noNpm, search: noSearch, now: NOW, stats: clients(fetch) });
    const pkg = (name) => ({ name, version: '1.0.0', ecosystem: 'composer', registry: 'packagist.org' });
    assert.deepEqual((await check.run(pkg('acme/young'))).map((f) => f.reason), [SPIKE_REASON]);
    assert.deepEqual(await check.run(pkg('acme/old')), []);
    assert.ok(!urls.some((u) => u.includes('acme/old/stats')));
  });

  it('AC-3 gives an info finding on a failed read and skips private Composer entries', async () => {
    const { fetch, urls } = fakeFetch({ [`${P2}/p2/acme/down.json`]: 'fail' });
    const check = createRegistryIdentityCheck({ client: noNpm, now: NOW, hashes: clients(fetch) });
    const down = { name: 'acme/down', version: '1.0.0', ecosystem: 'composer', registry: 'packagist.org', resolved: zip('a'), integrity: null };
    assert.equal((await check.run(down))[0].severity, 'info');
    const before = urls.length;
    const lock = JSON.stringify({ packages: [{ name: 'acme/private', version: '1.0.0', dist: { url: 'https://repo.acme.example/a.zip' } }] });
    const [priv] = parseComposerLock(lock).packages.map((p) => ({ ...p, ecosystem: 'composer' }));
    assert.equal((await check.run(priv))[0].severity, 'info');
    assert.equal(urls.length, before);
  });
});
