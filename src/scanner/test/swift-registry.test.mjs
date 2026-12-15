// Covers the Swift licence and maintenance checks (REQ-128).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { releaseInfoClients } from '../lib/scan.mjs';
import { LICENCE_ECOSYSTEMS } from '../lib/ecosystems.mjs';
import { createDepsDevClient } from '../lib/depsdev.mjs';
import { createLicenceCheck } from '../lib/checks/licence.mjs';
import { createMaintenanceHealthCheck, FAILED_REASON } from '../lib/checks/maintenance-health.mjs';

const DD = 'https://deps.test';
const url = (repo) => `${DD}/v3/projects/${encodeURIComponent(`github.com/${repo}`)}`;
const pin = (name, version = '1.0.0') => ({ name, version, ecosystem: 'swift' });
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

/** @param {typeof globalThis.fetch} fetch */
function wiring(fetch) {
  const depsdev = createDepsDevClient({ fetch, url: DD });
  return { depsdev, infos: releaseInfoClients({ fetch, depsDevUrl: DD, depsdev }) };
}

describe('REQ-128 Swift checks', () => {
  it('AC-1 judges the deps.dev project licence of a GitHub pin', async () => {
    const { fetch, urls } = fakeFetch({
      [url('acme/ok')]: { license: 'Apache-2.0' },
      [url('acme/gpl')]: { license: 'GPL-3.0' },
    });
    const { infos } = wiring(fetch);
    assert.ok(LICENCE_ECOSYSTEMS.includes('swift'));
    const check = createLicenceCheck({ registry: noRegistry, infos });
    assert.ok(check.ecosystems.includes('swift'));
    assert.deepEqual(await check.run(pin('github.com/acme/ok')), []);
    assert.equal((await check.run(pin('github.com/acme/gpl'))).length, 1);
    assert.deepEqual(urls, [url('acme/ok'), url('acme/gpl')]);
  });

  it('AC-2 warns on an archived repo from one project read', async () => {
    const scorecard = { date: '2026-12-01T00:00:00Z', overallScore: 5, checks: [{ name: 'Maintained', score: 0, reason: 'project is archived' }] };
    const { fetch, urls } = fakeFetch({ [url('acme/old')]: { license: 'MIT', scorecard } });
    const { depsdev, infos } = wiring(fetch);
    await createLicenceCheck({ registry: noRegistry, infos }).run(pin('github.com/acme/old'));
    const found = await createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos, now: NOW }).run(pin('github.com/acme/old'));
    assert.ok(found.some((f) => f.severity === 'warn' && /archived/i.test(f.reason)));
    assert.equal(urls.length, 1);
  });

  it('AC-3 gives no licence finding and a maintenance info finding when the read fails', async () => {
    const { fetch, urls } = fakeFetch({ [url('acme/down')]: 'fail' });
    const { depsdev, infos } = wiring(fetch);
    assert.deepEqual(await createLicenceCheck({ registry: noRegistry, infos }).run(pin('github.com/acme/down')), []);
    const found = await createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos, now: NOW }).run(pin('github.com/acme/down'));
    assert.equal(found[0].severity, 'info');
    assert.ok(found[0].reason.startsWith(FAILED_REASON));
    const before = urls.length;
    const other = pin('gitlab.com/acme/lib');
    assert.deepEqual(await createLicenceCheck({ registry: noRegistry, infos }).run(other), []);
    assert.deepEqual(await createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos, now: NOW }).run(other), []);
    assert.equal(urls.length, before);
  });
});
