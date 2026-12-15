// Covers the .NET licence and maintenance checks from deps.dev (REQ-125).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { releaseInfoClients } from '../lib/scan.mjs';
import { LICENCE_ECOSYSTEMS } from '../lib/ecosystems.mjs';
import { createLicenceCheck } from '../lib/checks/licence.mjs';
import { createMaintenanceHealthCheck, FAILED_REASON } from '../lib/checks/maintenance-health.mjs';

const BASE = 'https://deps.test/v3/systems/nuget/packages';
const url = (name, version) => `${BASE}/${name}/versions/${version}`;
const crate = (name, version = '1.0.0') => ({ name, version, ecosystem: 'nuget' });
const NOW = () => new Date('2026-12-15T00:00:00Z');
const noRegistry = { packument: async () => ({ found: false }) };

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

describe('REQ-125 .NET checks', () => {
  it('AC-1 judges the deps.dev licences of a NuGet package', async () => {
    const { fetch, urls } = fakeFetch({
      [url('serde', '1.0.0')]: { licenses: ['Apache-2.0 OR MIT'], links: [] },
      [url('gpl', '1.0.0')]: { licenses: ['GPL-3.0'], links: [] },
    });
    const infos = releaseInfoClients({ fetch, depsDevUrl: 'https://deps.test' });
    assert.ok(LICENCE_ECOSYSTEMS.includes('nuget'));
    const check = createLicenceCheck({ registry: noRegistry, infos });
    assert.ok(check.ecosystems.includes('nuget'));
    assert.deepEqual(await check.run(crate('serde')), []);
    assert.equal((await check.run(crate('gpl'))).length, 1);
    assert.deepEqual(urls, [url('serde', '1.0.0'), url('gpl', '1.0.0')]);
  });

  it('AC-2 warns on a deprecated NuGet package', async () => {
    const { fetch } = fakeFetch({ [url('old', '1.0.0')]: { isDeprecated: true, deprecatedReason: 'Legacy', licenses: ['MIT'], links: [] } });
    const depsdev = { project: async () => ({ found: false }) };
    const check = createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos: releaseInfoClients({ fetch, depsDevUrl: 'https://deps.test' }), now: NOW });
    const found = await check.run(crate('old'));
    assert.deepEqual(found.map((f) => [f.severity, f.reason]), [['warn', 'version deprecated on its registry']]);
  });

  it('AC-3 gives no licence finding and a maintenance info finding when the read fails', async () => {
    const { fetch } = fakeFetch({ [url('down', '1.0.0')]: 'fail' });
    const infos = releaseInfoClients({ fetch, depsDevUrl: 'https://deps.test' });
    assert.deepEqual(await createLicenceCheck({ registry: noRegistry, infos }).run(crate('down')), []);
    const depsdev = { project: async () => ({ found: false }) };
    const found = await createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos, now: NOW }).run(crate('down'));
    assert.equal(found[0].severity, 'info');
    assert.ok(found[0].reason.startsWith(FAILED_REASON));
  });
});
