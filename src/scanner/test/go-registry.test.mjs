// Covers the Go licence and maintenance checks from deps.dev (REQ-121).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { createDepsDevVersionClient } from '../lib/depsdev-versions.mjs';
import { createLicenceCheck } from '../lib/checks/licence.mjs';
import { createMaintenanceHealthCheck, FAILED_REASON } from '../lib/checks/maintenance-health.mjs';

const BASE = 'https://api.deps.dev/v3/systems/go/packages';
const url = (name, version) => `${BASE}/${encodeURIComponent(name)}/versions/${encodeURIComponent(version)}`;
const mod = (name, version = 'v1.0.0') => ({ name, version, ecosystem: 'go' });
const NOW = () => new Date('2026-12-15T00:00:00Z');
const noRegistry = { packument: async () => ({ found: false }) };

/** @param {Record<string, any>} bodies */
function fakeFetch(bodies) {
  /** @type {string[]} */
  const urls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (u, init) => {
    urls.push(String(u));
    assert.equal(new Headers(init?.headers).get('authorization'), null);
    const body = bodies[String(u)];
    if (body === undefined) return new Response('{}', { status: 404 });
    if (body === 'fail') throw new Error('network');
    return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  return { fetch, urls };
}

const go = (fetch) => new Map([['go', createDepsDevVersionClient({ fetch, system: 'go' })]]);

describe('REQ-121 Go checks', () => {
  it('AC-1 judges the deps.dev licences joined by AND and reads each version once', async () => {
    const { fetch, urls } = fakeFetch({
      [url('github.com/a/ok', 'v1.0.0')]: { licenses: ['MIT'], links: [] },
      [url('github.com/a/two', 'v1.0.0')]: { licenses: ['MIT', 'GPL-3.0'], links: [] },
      [url('github.com/a/none', 'v1.0.0')]: { licenses: [], links: [] },
    });
    const infos = go(fetch);
    assert.equal((await infos.get('go').info(mod('github.com/a/two'))).license, 'MIT AND GPL-3.0');
    const check = createLicenceCheck({ registry: noRegistry, infos });
    assert.ok(check.ecosystems.includes('go'));
    assert.deepEqual(await check.run(mod('github.com/a/ok')), []);
    assert.deepEqual(await check.run(mod('github.com/a/ok')), []);
    assert.equal((await check.run(mod('github.com/a/two'))).length, 1);
    assert.equal((await check.run(mod('github.com/a/none')))[0].reason, 'no licence declared');
    assert.deepEqual(await check.run(mod('github.com/a/missing')), []);
    assert.equal(urls.filter((u) => u === url('github.com/a/ok', 'v1.0.0')).length, 1);
  });

  it('AC-2 warns on a deprecated version and reads the Scorecard of the source repo', async () => {
    const { fetch } = fakeFetch({
      [url('github.com/a/old', 'v1.0.0')]: { isDeprecated: true, licenses: ['MIT'], links: [{ label: 'SOURCE_REPO', url: 'https://github.com/A/Old' }] },
    });
    /** @type {string[]} */
    const projects = [];
    const depsdev = {
      project: async (owner, repo) => {
        projects.push(`${owner}/${repo}`);
        return { found: true, scorecard: { date: '2026-12-01', overall: 5, maintainedScore: 5, archived: true } };
      },
    };
    const check = createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos: go(fetch), now: NOW });
    assert.ok(check.ecosystems.includes('go'));
    const found = await check.run(mod('github.com/a/old'));
    assert.deepEqual(found.map((f) => [f.severity, f.reason]), [['warn', 'version deprecated on its registry'], ['warn', 'source repo archived on GitHub']]);
    assert.deepEqual(projects, ['a/old']);
  });

  it('AC-3 gives no licence finding and a maintenance info finding when the read fails', async () => {
    const { fetch } = fakeFetch({ [url('github.com/a/down', 'v1.0.0')]: 'fail' });
    const infos = go(fetch);
    assert.deepEqual(await createLicenceCheck({ registry: noRegistry, infos }).run(mod('github.com/a/down')), []);
    const depsdev = { project: async () => ({ found: false }) };
    const found = await createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos, now: NOW }).run(mod('github.com/a/down'));
    assert.equal(found.length, 1);
    assert.equal(found[0].severity, 'info');
    assert.ok(found[0].reason.startsWith(FAILED_REASON));
  });

  it('rejects a path that could shape the request and skips stdlib', async () => {
    const { fetch, urls } = fakeFetch({});
    const client = createDepsDevVersionClient({ fetch, system: 'go' });
    assert.equal(await client.info(mod('github.com/../x')), null);
    assert.equal(await client.info(mod('github.com/a/b', 'v1/../2')), null);
    assert.equal((await client.info(mod('stdlib', 'v1.22.3'))).found, false);
    assert.deepEqual(urls, []);
  });
});
