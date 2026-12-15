// Covers the Ruby licence and maintenance checks from the RubyGems API (REQ-123).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { releaseInfoClients } from '../lib/scan.mjs';
import { createRubyGemsInfoClient, YANKED_GEM_REASON } from '../lib/rubygems-info.mjs';
import { createLicenceCheck } from '../lib/checks/licence.mjs';
import { createMaintenanceHealthCheck, FAILED_REASON } from '../lib/checks/maintenance-health.mjs';

const url = (name, version) => `https://rubygems.org/api/v2/rubygems/${name}/versions/${version}.json`;
const gem = (name, version = '1.0.0', resolved = 'https://rubygems.org/') => ({ name, version, ecosystem: 'gem', resolved });
const NOW = () => new Date('2026-12-15T00:00:00Z');
const noRegistry = { packument: async () => ({ found: false }) };
const noProject = { project: async () => ({ found: false }) };

/** @param {Record<string, any>} bodies */
function fakeFetch(bodies) {
  /** @type {string[]} */
  const urls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (u, init) => {
    urls.push(String(u));
    assert.equal(new Headers(init?.headers).get('authorization'), null);
    const body = bodies[String(u)];
    if (body === undefined) return new Response('This version could not be found.', { status: 404 });
    if (body === 'fail') throw new Error('network');
    return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  return { fetch, urls };
}

describe('REQ-123 Ruby checks', () => {
  it('AC-1 judges the RubyGems licences joined by OR and reads each version once', async () => {
    const { fetch, urls } = fakeFetch({
      [url('rails', '1.0.0')]: { licenses: ['MIT'] },
      [url('dual', '1.0.0')]: { licenses: ['GPL-2.0', 'Ruby'] },
    });
    const infos = releaseInfoClients({ fetch });
    assert.equal((await infos.get('gem').info(gem('dual'))).license, 'GPL-2.0 OR Ruby');
    const check = createLicenceCheck({ registry: noRegistry, infos });
    assert.ok(check.ecosystems.includes('gem'));
    assert.deepEqual(await check.run(gem('rails')), []);
    assert.deepEqual(await check.run(gem('rails')), []);
    assert.equal(urls.filter((u) => u === url('rails', '1.0.0')).length, 1);
  });

  it('AC-2 warns on a yanked version and reads the Scorecard of the source repo', async () => {
    const { fetch } = fakeFetch({ [url('kept', '1.0.0')]: { licenses: ['MIT'], source_code_uri: 'https://github.com/Acme/Kept/tree/v1.0.0' } });
    /** @type {string[]} */
    const projects = [];
    const depsdev = { project: async (owner, repo) => (projects.push(`${owner}/${repo}`), { found: false }) };
    const infos = releaseInfoClients({ fetch });
    const health = createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos, now: NOW });
    assert.ok(health.ecosystems.includes('gem'));
    assert.deepEqual((await health.run(gem('gone'))).map((f) => [f.severity, f.reason]), [['warn', YANKED_GEM_REASON]]);
    assert.equal(YANKED_GEM_REASON, 'version yanked or removed from RubyGems');
    assert.deepEqual(await createLicenceCheck({ registry: noRegistry, infos }).run(gem('gone')), []);
    assert.deepEqual(await health.run(gem('kept')), []);
    assert.deepEqual(projects, ['acme/kept']);
  });

  it('AC-3 gives no licence finding and a maintenance info finding when the read fails', async () => {
    const { fetch } = fakeFetch({ [url('down', '1.0.0')]: 'fail' });
    const infos = releaseInfoClients({ fetch });
    assert.deepEqual(await createLicenceCheck({ registry: noRegistry, infos }).run(gem('down')), []);
    const found = await createMaintenanceHealthCheck({ registry: noRegistry, depsdev: noProject, infos, now: NOW }).run(gem('down'));
    assert.equal(found[0].severity, 'info');
    assert.ok(found[0].reason.startsWith(FAILED_REASON));
  });

  it('asks only for rubygems.org gems with safe names', async () => {
    const { fetch, urls } = fakeFetch({});
    const client = createRubyGemsInfoClient({ fetch });
    assert.equal((await client.info(gem('private', '1.0.0', 'https://gems.acme.test/'))).found, false);
    assert.equal((await client.info(gem('git', '1.0.0', 'git+https://github.com/a/b#c'))).yanked, false);
    assert.equal(await client.info(gem('../x')), null);
    assert.equal(await client.info(gem('ok', '1.0/../2')), null);
    assert.deepEqual(urls, []);
  });
});
