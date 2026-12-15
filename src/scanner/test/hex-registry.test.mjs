// Covers the Elixir licence and maintenance checks (REQ-130).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { releaseInfoClients } from '../lib/scan.mjs';
import { LICENCE_ECOSYSTEMS } from '../lib/ecosystems.mjs';
import { createHexInfoClient } from '../lib/hex-info.mjs';
import { createLicenceCheck } from '../lib/checks/licence.mjs';
import { createMaintenanceHealthCheck, FAILED_REASON } from '../lib/checks/maintenance-health.mjs';

const BASE = 'https://hex.test/api/packages';
const pkgUrl = (name) => `${BASE}/${name}`;
const hex = (name, version = '1.0.0', resolved = null) => ({ name, version, resolved, ecosystem: 'hex' });
const NOW = () => new Date('2026-12-15T00:00:00Z');
const noRegistry = { packument: async () => ({ found: false }) };
const noDepsdev = { project: async () => ({ found: false }) };

/** @param {Record<string, any>} bodies */
function fakeFetch(bodies) {
  /** @type {string[]} */
  const urls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (u) => {
    urls.push(String(u));
    const body = bodies[String(u)];
    if (body === undefined) return new Response('{}', { status: 404 });
    if (body === 'fail') throw new Error('network');
    return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  return { fetch, urls };
}

const doc = (name, licenses, retirements = {}) => ({
  name,
  meta: { licenses, links: { GitHub: `https://github.com/acme/${name}` } },
  releases: [{ version: '1.0.0' }],
  retirements,
});

/** @param {typeof globalThis.fetch} fetch */
const infosFor = (fetch) => new Map([...releaseInfoClients({ fetch }), ['hex', createHexInfoClient({ fetch, url: BASE })]]);

describe('REQ-130 Elixir checks', () => {
  it('AC-1 judges the hex.pm licences of a Hex package', async () => {
    const { fetch, urls } = fakeFetch({
      [pkgUrl('ok')]: doc('ok', ['Apache-2.0']),
      [pkgUrl('gpl')]: doc('gpl', ['GPL-3.0', 'MIT']),
    });
    assert.ok(LICENCE_ECOSYSTEMS.includes('hex'));
    assert.ok(releaseInfoClients({ fetch }).has('hex'));
    const check = createLicenceCheck({ registry: noRegistry, infos: infosFor(fetch) });
    assert.ok(check.ecosystems.includes('hex'));
    assert.deepEqual(await check.run(hex('ok')), []);
    assert.equal((await check.run(hex('gpl'))).length, 1);
    assert.equal(urls.length, 2);
    assert.equal((await createHexInfoClient({ fetch, url: BASE }).info(hex('gpl'))).license, 'GPL-3.0 AND MIT');
  });

  it('AC-2 warns on a retired version', async () => {
    const { fetch } = fakeFetch({ [pkgUrl('old')]: doc('old', ['MIT'], { '1.0.0': { reason: 'security', message: 'use 1.0.1' } }) });
    const check = createMaintenanceHealthCheck({ registry: noRegistry, depsdev: noDepsdev, infos: infosFor(fetch), now: NOW });
    const found = await check.run(hex('old'));
    assert.deepEqual(found.map((f) => [f.severity, f.reason]), [['warn', 'version retired on Hex']]);
    assert.deepEqual(await check.run(hex('old', '2.0.0')), []);
  });

  it('AC-3 gives no licence finding and a maintenance info finding when the read fails', async () => {
    const { fetch, urls } = fakeFetch({ [pkgUrl('down')]: 'fail' });
    const infos = infosFor(fetch);
    assert.deepEqual(await createLicenceCheck({ registry: noRegistry, infos }).run(hex('down')), []);
    const found = await createMaintenanceHealthCheck({ registry: noRegistry, depsdev: noDepsdev, infos, now: NOW }).run(hex('down'));
    assert.equal(found[0].severity, 'info');
    assert.ok(found[0].reason.startsWith(FAILED_REASON));
    const before = urls.length;
    const git = hex('fork', 'abc123', 'git+https://github.com/acme/fork#abc123');
    assert.deepEqual(await createLicenceCheck({ registry: noRegistry, infos }).run(git), []);
    assert.deepEqual(await createMaintenanceHealthCheck({ registry: noRegistry, depsdev: noDepsdev, infos, now: NOW }).run(git), []);
    assert.equal(urls.length, before);
  });
});
