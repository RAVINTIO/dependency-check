// Covers registry identity for pub and Hex, and reputation for Hex (REQ-139).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { registryDataClients } from '../lib/registry-data.mjs';
import { createRegistryIdentityCheck } from '../lib/checks/registry-identity.mjs';
import { createReputationCheck, UNUSED_REASON } from '../lib/checks/reputation.mjs';

const PUB = 'https://pub.test';
const HEX = 'https://hex.test';
const NOW = () => new Date('2026-12-15T00:00:00Z');
const noNpm = { packument: async () => { throw new Error('npm read for a non-npm record'); } };
const noSearch = { stats: async () => { throw new Error('npm search for a non-npm record'); } };
const A = 'a'.repeat(64);
const B = 'b'.repeat(64);
const sri = (hex) => `sha256-${Buffer.from(hex, 'hex').toString('base64')}`;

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

const clients = (fetch) => registryDataClients({ fetch, pubUrl: PUB, hexUrl: HEX });

describe('REQ-139 pub and Hex registry checks', () => {
  it('AC-1 blocks a pub or Hex hash that differs from the registry', async () => {
    const { fetch } = fakeFetch({
      [`${PUB}/api/packages/http`]: { versions: [{ version: '1.0.0', archive_sha256: A }] },
      [`${HEX}/api/packages/jason/releases/1.4.4`]: { checksum: A },
    });
    const check = createRegistryIdentityCheck({ client: noNpm, now: NOW, hashes: clients(fetch) });
    const pub = { name: 'http', version: '1.0.0', ecosystem: 'pub', resolved: null };
    assert.deepEqual(await check.run({ ...pub, integrity: sri(A) }), []);
    assert.equal((await check.run({ ...pub, integrity: sri(B) }))[0].severity, 'block');
    const hex = { name: 'jason', version: '1.4.4', ecosystem: 'hex', resolved: null };
    assert.deepEqual(await check.run({ ...hex, integrity: sri(A) }), []);
    assert.equal((await check.run({ ...hex, integrity: sri(B) }))[0].severity, 'block');
  });

  it('AC-2 warns on a young Hex package with heavy use and no dependents', async () => {
    const { fetch, urls } = fakeFetch({
      [`${HEX}/api/packages/young`]: { inserted_at: '2026-10-16T00:00:00Z', downloads: { week: 50000 } },
      [`${HEX}/api/packages?search=depends:hexpm:young`]: [],
      [`${HEX}/api/packages/old`]: { inserted_at: '2017-01-01T00:00:00Z', downloads: { week: 50000 } },
    });
    const check = createReputationCheck({ registry: noNpm, search: noSearch, now: NOW, stats: clients(fetch) });
    const pkg = (name) => ({ name, version: '1.0.0', ecosystem: 'hex', resolved: null });
    assert.deepEqual((await check.run(pkg('young'))).map((f) => f.reason), [UNUSED_REASON]);
    assert.deepEqual(await check.run(pkg('old')), []);
    assert.ok(!urls.some((u) => u.includes('depends:hexpm:old')));
  });

  it('AC-3 gives an info finding on a failed read and skips private records', async () => {
    const { fetch, urls } = fakeFetch({ [`${PUB}/api/packages/down`]: 'fail' });
    const check = createRegistryIdentityCheck({ client: noNpm, now: NOW, hashes: clients(fetch) });
    const down = { name: 'down', version: '1.0.0', ecosystem: 'pub', resolved: null, integrity: sri(A) };
    assert.equal((await check.run(down))[0].severity, 'info');
    const before = urls.length;
    const priv = { name: 'acme', version: '1.0.0', ecosystem: 'hex', resolved: 'hex:acme/acme@1.0.0', integrity: sri(A) };
    assert.equal((await check.run(priv))[0].severity, 'info');
    assert.equal(urls.length, before);
  });
});
