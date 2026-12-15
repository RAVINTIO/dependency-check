// Covers the Hackage licence and maintenance checks (REQ-136).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { releaseInfoClients } from '../lib/scan.mjs';
import { LICENCE_ECOSYSTEMS } from '../lib/ecosystems.mjs';
import { createDepsDevClient } from '../lib/depsdev.mjs';
import { cabalLicence } from '../lib/hackage-info.mjs';
import { createLicenceCheck } from '../lib/checks/licence.mjs';
import { createMaintenanceHealthCheck, FAILED_REASON } from '../lib/checks/maintenance-health.mjs';

const DD = 'https://deps.test';
const HK = 'https://hackage.haskell.org';
const cabal = (name, version) => `${HK}/package/${name}-${version}/${name}.cabal`;
const preferred = (name) => `${HK}/package/${name}/preferred`;
const NOW = () => new Date('2026-12-15T00:00:00Z');
const noRegistry = { packument: async () => ({ found: false }) };
const rec = (name, version) => ({ name, version, ecosystem: 'hackage', license: null });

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

/** @param {typeof globalThis.fetch} fetch */
function wiring(fetch) {
  const depsdev = createDepsDevClient({ fetch, url: DD });
  return { depsdev, infos: releaseInfoClients({ fetch, depsDevUrl: DD, depsdev }) };
}

describe('REQ-136 Hackage checks', () => {
  it('AC-1 maps Cabal licence names to SPDX and warns outside the lists', async () => {
    assert.equal(cabalLicence('BSD3'), 'BSD-3-Clause');
    assert.equal(cabalLicence('GPL-3'), 'GPL-3.0-only');
    assert.equal(cabalLicence('Apache-2.0'), 'Apache-2.0');
    assert.equal(cabalLicence('MIT OR Apache-2.0'), 'MIT OR Apache-2.0');
    const { fetch } = fakeFetch({
      [cabal('gplpkg', '1.0')]: 'cabal-version: 1.12\nname: gplpkg\nLicense:  GPL-3\n',
      [cabal('bsdpkg', '2.0')]: 'name: bsdpkg\nlicense: BSD3\n',
    });
    const { infos } = wiring(fetch);
    assert.ok(LICENCE_ECOSYSTEMS.includes('hackage'));
    const check = createLicenceCheck({ registry: noRegistry, infos });
    assert.equal((await check.run(rec('gplpkg', '1.0'))).length, 1);
    assert.deepEqual(await check.run(rec('bsdpkg', '2.0')), []);
  });

  it('AC-2 warns on a deprecated version', async () => {
    const { fetch } = fakeFetch({
      [cabal('old', '0.7.0.0')]: 'name: old\nlicense: BSD3\n',
      [preferred('old')]: { 'deprecated-version': ['0.7.0.0'], 'normal-version': ['2.0.0.0'] },
    });
    const { depsdev, infos } = wiring(fetch);
    const found = await createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos, now: NOW }).run(rec('old', '0.7.0.0'));
    assert.ok(found.some((f) => f.severity === 'warn' && /deprecated/i.test(f.reason)));
  });

  it('AC-3 gives no licence finding and a maintenance info finding when the read fails', async () => {
    const { fetch } = fakeFetch({ [cabal('down', '1.0')]: 'fail' });
    const { depsdev, infos } = wiring(fetch);
    assert.deepEqual(await createLicenceCheck({ registry: noRegistry, infos }).run(rec('down', '1.0')), []);
    const found = await createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos, now: NOW }).run(rec('down', '1.0'));
    assert.equal(found[0].severity, 'info');
    assert.ok(found[0].reason.startsWith(FAILED_REASON));
  });
});
