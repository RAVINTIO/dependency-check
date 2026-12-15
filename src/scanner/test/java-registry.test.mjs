// Covers the Java licence and maintenance checks (REQ-126) and Gradle hashes (REQ-127).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { releaseInfoClients } from '../lib/scan.mjs';
import { LICENCE_ECOSYSTEMS } from '../lib/ecosystems.mjs';
import { createLicenceCheck } from '../lib/checks/licence.mjs';
import { createMaintenanceHealthCheck, FAILED_REASON } from '../lib/checks/maintenance-health.mjs';

const BASE = 'https://deps.test/v3/systems/maven/packages';
const url = (name, version) => `${BASE}/${name}/versions/${version}`;
const crate = (name, version = '1.0.0') => ({ name, version, ecosystem: 'maven' });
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

describe('REQ-126 Java checks', () => {
  it('AC-1 judges the deps.dev licences of a Maven package', async () => {
    const { fetch, urls } = fakeFetch({
      [url('com.acme%3Aok', '1.0.0')]: { licenses: ['Apache-2.0 OR MIT'], links: [] },
      [url('com.acme%3Agpl', '1.0.0')]: { licenses: ['GPL-3.0'], links: [] },
    });
    const infos = releaseInfoClients({ fetch, depsDevUrl: 'https://deps.test' });
    assert.ok(LICENCE_ECOSYSTEMS.includes('maven'));
    const check = createLicenceCheck({ registry: noRegistry, infos });
    assert.ok(check.ecosystems.includes('maven'));
    assert.deepEqual(await check.run(crate('com.acme:ok')), []);
    assert.equal((await check.run(crate('com.acme:gpl'))).length, 1);
    assert.deepEqual(urls, [url('com.acme%3Aok', '1.0.0'), url('com.acme%3Agpl', '1.0.0')]);
  });

  it('AC-2 warns on a deprecated Maven package', async () => {
    const { fetch } = fakeFetch({ [url('com.acme%3Aold', '1.0.0')]: { isDeprecated: true, deprecatedReason: 'Legacy', licenses: ['MIT'], links: [] } });
    const depsdev = { project: async () => ({ found: false }) };
    const check = createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos: releaseInfoClients({ fetch, depsDevUrl: 'https://deps.test' }), now: NOW });
    const found = await check.run(crate('com.acme:old'));
    assert.deepEqual(found.map((f) => [f.severity, f.reason]), [['warn', 'version deprecated on its registry']]);
  });

  it('AC-3 gives no licence finding and a maintenance info finding when the read fails', async () => {
    const { fetch } = fakeFetch({ [url('com.acme%3Adown', '1.0.0')]: 'fail' });
    const infos = releaseInfoClients({ fetch, depsDevUrl: 'https://deps.test' });
    assert.deepEqual(await createLicenceCheck({ registry: noRegistry, infos }).run(crate('com.acme:down')), []);
    const depsdev = { project: async () => ({ found: false }) };
    const found = await createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos, now: NOW }).run(crate('com.acme:down'));
    assert.equal(found[0].severity, 'info');
    assert.ok(found[0].reason.startsWith(FAILED_REASON));
  });
});
