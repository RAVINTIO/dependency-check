// Covers the Dart licence and maintenance checks (REQ-129).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { releaseInfoClients } from '../lib/scan.mjs';
import { LICENCE_ECOSYSTEMS } from '../lib/ecosystems.mjs';
import { createPubInfoClient } from '../lib/pub-info.mjs';
import { createLicenceCheck } from '../lib/checks/licence.mjs';
import { createMaintenanceHealthCheck, FAILED_REASON } from '../lib/checks/maintenance-health.mjs';

const BASE = 'https://pub.test/api/packages';
const pkgUrl = (name) => `${BASE}/${name}`;
const scoreUrl = (name) => `${BASE}/${name}/score`;
const dart = (name, version = '1.0.0', resolved = null) => ({ name, version, resolved, ecosystem: 'pub' });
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

const doc = (name, extra = {}, version = {}) => ({ name, isDiscontinued: false, versions: [{ version: '1.0.0', pubspec: { repository: `https://github.com/acme/${name}` }, ...version }], ...extra });
const score = (...ids) => ({ tags: ['sdk:dart', 'license:fsf-libre', 'license:osi-approved', ...ids.map((id) => `license:${id}`)] });

/** @param {typeof globalThis.fetch} fetch */
const infosFor = (fetch) => new Map([...releaseInfoClients({ fetch }), ['pub', createPubInfoClient({ fetch, url: BASE })]]);

describe('REQ-129 Dart checks', () => {
  it('AC-1 judges the pub.dev licence tags of a hosted package', async () => {
    const { fetch, urls } = fakeFetch({
      [pkgUrl('ok')]: doc('ok'), [scoreUrl('ok')]: score('bsd-3-clause'),
      [pkgUrl('gpl')]: doc('gpl'), [scoreUrl('gpl')]: score('gpl-3.0', 'mit'),
    });
    assert.ok(LICENCE_ECOSYSTEMS.includes('pub'));
    assert.ok(releaseInfoClients({ fetch }).has('pub'));
    const check = createLicenceCheck({ registry: noRegistry, infos: infosFor(fetch) });
    assert.ok(check.ecosystems.includes('pub'));
    assert.deepEqual(await check.run(dart('ok')), []);
    assert.equal((await check.run(dart('gpl'))).length, 1);
    assert.equal(urls.length, 4);
    assert.equal((await createPubInfoClient({ fetch, url: BASE }).info(dart('gpl'))).license, 'gpl-3.0 AND mit');
  });

  it('AC-2 warns on a discontinued package and a retracted version', async () => {
    const { fetch } = fakeFetch({
      [pkgUrl('gone')]: doc('gone', { isDiscontinued: true }), [scoreUrl('gone')]: score('mit'),
      [pkgUrl('back')]: doc('back', {}, { retracted: true }), [scoreUrl('back')]: score('mit'),
    });
    const check = createMaintenanceHealthCheck({ registry: noRegistry, depsdev: noDepsdev, infos: infosFor(fetch), now: NOW });
    for (const name of ['gone', 'back']) {
      const found = await check.run(dart(name));
      assert.deepEqual(found.map((f) => [f.severity, f.reason]), [['warn', 'package discontinued or version retracted on pub.dev']]);
    }
  });

  it('AC-3 gives no licence finding and a maintenance info finding when the read fails', async () => {
    const { fetch, urls } = fakeFetch({ [pkgUrl('down')]: doc('down'), [scoreUrl('down')]: 'fail' });
    const infos = infosFor(fetch);
    assert.deepEqual(await createLicenceCheck({ registry: noRegistry, infos }).run(dart('down')), []);
    const found = await createMaintenanceHealthCheck({ registry: noRegistry, depsdev: noDepsdev, infos, now: NOW }).run(dart('down'));
    assert.equal(found[0].severity, 'info');
    assert.ok(found[0].reason.startsWith(FAILED_REASON));
    const before = urls.length;
    const git = dart('fork', '1.0.0', 'git+https://github.com/acme/fork#abc');
    assert.deepEqual(await createLicenceCheck({ registry: noRegistry, infos }).run(git), []);
    assert.deepEqual(await createMaintenanceHealthCheck({ registry: noRegistry, depsdev: noDepsdev, infos, now: NOW }).run(git), []);
    assert.equal(urls.length, before);
  });
});
