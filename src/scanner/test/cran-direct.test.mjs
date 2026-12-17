// Covers CRAN DESCRIPTION reads from CRAN with the r-hub mirror as a fallback (REQ-145).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { createCranInfoClient, ARCHIVED_REASON } from '../lib/cran-info.mjs';
import { createMaintenanceHealthCheck } from '../lib/checks/maintenance-health.mjs';
import { createDepsDevClient } from '../lib/depsdev.mjs';

const CRAN = 'https://cran.test';
const RAW = 'https://raw.test';
const direct = (name) => `${CRAN}/web/packages/${name}/DESCRIPTION`;
const mirror = (name, version) => `${RAW}/cran/${name}/${version}/DESCRIPTION`;
const NOW = () => new Date('2026-12-17T00:00:00Z');
const noRegistry = { packument: async () => ({ found: false }) };

/** @param {Record<string, string>} bodies */
function fakeFetch(bodies) {
  /** @type {string[]} */
  const urls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (u) => {
    urls.push(String(u));
    const body = bodies[String(u)];
    if (body === undefined) return new Response('', { status: 404 });
    if (body === 'fail') throw new Error('network');
    return new Response(body, { status: 200 });
  };
  return { fetch, urls };
}

const client = (fetch) => createCranInfoClient({ fetch, url: RAW, cranUrl: CRAN, owner: 'cran' });
const rec = (name, version) => ({ name, version, ecosystem: 'cran', resolved: null });

describe('REQ-145 CRAN direct', () => {
  it('AC-1 reads the current version from CRAN with no mirror read', async () => {
    const { fetch, urls } = fakeFetch({ [direct('jsonlite')]: 'Package: jsonlite\nVersion: 2.0.0\nLicense: MIT + file LICENSE\nBugReports: https://github.com/jeroen/jsonlite/issues\n' });
    const cran = client(fetch);
    const info = await cran.info(rec('jsonlite', '2.0.0'));
    assert.deepEqual(info, { found: true, license: 'MIT', homepage: 'https://github.com/jeroen/jsonlite', yanked: false });
    await cran.info(rec('jsonlite', '2.0.0'));
    assert.deepEqual(urls, [direct('jsonlite')]);
  });

  it('AC-2 reads the mirror for an older version or a failed CRAN read', async () => {
    const { fetch, urls } = fakeFetch({
      [direct('jsonlite')]: 'Package: jsonlite\nVersion: 2.0.0\nLicense: MIT + file LICENSE\n',
      [mirror('jsonlite', '1.8.0')]: 'Package: jsonlite\nVersion: 1.8.0\nLicense: GPL-2\n',
      [direct('down')]: 'fail',
      [mirror('down', '1.0')]: 'Package: down\nVersion: 1.0\nLicense: GPL-3\n',
    });
    const cran = client(fetch);
    assert.equal((await cran.info(rec('jsonlite', '1.8.0')))?.license, 'GPL-2.0-only');
    const down = await cran.info(rec('down', '1.0'));
    assert.equal(down?.license, 'GPL-3.0-only');
    assert.equal(down?.yanked, false);
    assert.ok(urls.includes(mirror('jsonlite', '1.8.0')));
  });

  it('AC-3 warns on a package that CRAN archived but the mirror serves', async () => {
    const { fetch } = fakeFetch({ [mirror('rgdal', '1.6-7')]: 'Package: rgdal\nVersion: 1.6-7\nLicense: GPL (>= 2)\n' });
    const cran = client(fetch);
    const info = await cran.info(rec('rgdal', '1.6-7'));
    assert.equal(info?.yanked, true);
    assert.equal(cran.yankedReason, ARCHIVED_REASON);
    const depsdev = createDepsDevClient({ fetch, url: 'https://deps.test' });
    const found = await createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos: new Map([['cran', cran]]), now: NOW }).run(rec('rgdal', '1.6-7'));
    assert.ok(found.some((f) => f.severity === 'warn' && f.reason === ARCHIVED_REASON));
    assert.deepEqual(await cran.info(rec('nowhere', '1.0')), { found: false, license: null, homepage: null, yanked: false });
  });
});
