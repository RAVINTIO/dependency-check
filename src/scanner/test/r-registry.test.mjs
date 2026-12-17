// Covers the CRAN and Bioconductor licence and maintenance checks (REQ-135).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { releaseInfoClients } from '../lib/scan.mjs';
import { LICENCE_ECOSYSTEMS } from '../lib/ecosystems.mjs';
import { createDepsDevClient } from '../lib/depsdev.mjs';
import { rLicence } from '../lib/cran-info.mjs';
import { createLicenceCheck } from '../lib/checks/licence.mjs';
import { createMaintenanceHealthCheck, FAILED_REASON } from '../lib/checks/maintenance-health.mjs';

const DD = 'https://deps.test';
const RAW = 'https://raw.githubusercontent.com';
const project = (repo) => `${DD}/v3/projects/${encodeURIComponent(`github.com/${repo}`)}`;
const cran = (name, version) => `${RAW}/cran/${name}/${version}/DESCRIPTION`;
const bioc = (name) => `${RAW}/bioc/${name}/devel/DESCRIPTION`;
const NOW = () => new Date('2026-12-15T00:00:00Z');
const noRegistry = { packument: async () => ({ found: false }) };
const rec = (name, version, ecosystem = 'cran', license = null) => ({ name, version, ecosystem, license });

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

describe('REQ-135 CRAN and Bioconductor checks', () => {
  it('AC-1 maps R licence text to SPDX and warns outside the lists', async () => {
    assert.equal(rLicence('MIT + file LICENSE'), 'MIT');
    assert.equal(rLicence('GPL (>= 2)'), 'GPL-2.0-or-later');
    assert.equal(rLicence('GPL-2 | GPL-3'), 'GPL-2.0-only OR GPL-3.0-only');
    assert.equal(rLicence('BSD_3_clause + file LICENSE'), 'BSD-3-Clause');
    assert.equal(rLicence('Unlimited'), 'Unlimited');
    const { fetch, urls } = fakeFetch({ [cran('gplpkg', '1.0')]: 'Package: gplpkg\nVersion: 1.0\nLicense: GPL (>= 2)\n' });
    const { infos } = wiring(fetch);
    assert.ok(LICENCE_ECOSYSTEMS.includes('cran') && LICENCE_ECOSYSTEMS.includes('bioconductor'));
    const check = createLicenceCheck({ registry: noRegistry, infos });
    assert.equal((await check.run(rec('gplpkg', '1.0'))).length, 1);
    assert.deepEqual(await check.run(rec('mitpkg', '2.0', 'cran', 'MIT + file LICENSE')), []);
    assert.deepEqual(urls, ['https://cran.r-project.org/web/packages/gplpkg/DESCRIPTION', cran('gplpkg', '1.0')]);
  });

  it('AC-2 warns on a Bioconductor package whose GitHub repo is archived', async () => {
    const scorecard = { date: '2026-12-01T00:00:00Z', overallScore: 5, checks: [{ name: 'Maintained', score: 0, reason: 'project is archived' }] };
    const { fetch } = fakeFetch({
      [bioc('Old')]: 'Package: Old\nLicense: Artistic-2.0\nBugReports:\n    https://github.com/acme/old/issues\n',
      [project('acme/old')]: { scorecard },
    });
    const { depsdev, infos } = wiring(fetch);
    const found = await createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos, now: NOW }).run(rec('Old', '1.2.0', 'bioconductor'));
    assert.ok(found.some((f) => f.severity === 'warn' && /archived/i.test(f.reason)));
  });

  it('AC-3 gives no licence finding and a maintenance info finding when the read fails', async () => {
    const { fetch } = fakeFetch({ [cran('down', '1.0')]: 'fail' });
    const { depsdev, infos } = wiring(fetch);
    assert.deepEqual(await createLicenceCheck({ registry: noRegistry, infos }).run(rec('down', '1.0')), []);
    const found = await createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos, now: NOW }).run(rec('down', '1.0'));
    assert.equal(found[0].severity, 'info');
    assert.ok(found[0].reason.startsWith(FAILED_REASON));
  });
});
