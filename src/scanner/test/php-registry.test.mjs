// Covers the PHP licence and maintenance checks (REQ-124).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { releaseInfoClients } from '../lib/scan.mjs';
import { createPackagistInfoClient, ABANDONED_REASON } from '../lib/packagist-info.mjs';
import { createLicenceCheck } from '../lib/checks/licence.mjs';
import { createMaintenanceHealthCheck, FAILED_REASON } from '../lib/checks/maintenance-health.mjs';

const url = (name) => `https://repo.packagist.org/p2/${name}.json`;
const pkg = (name, license = 'MIT', resolved = `https://api.github.com/repos/${name}/zipball/abc`) =>
  ({ name, version: 'v1.0.0', ecosystem: 'composer', license, resolved });
const NOW = () => new Date('2026-12-15T00:00:00Z');
const noRegistry = { packument: async () => ({ found: false }) };
const noProject = { project: async () => ({ found: false }) };
/** @param {string} name @param {Record<string, any>} latest */
const p2 = (name, latest) => ({ minified: 'composer/2.0', packages: { [name]: [{ name, version: 'v2.0.0', ...latest }, { version: 'v1.0.0' }] } });

/** @param {Record<string, any>} bodies */
function fakeFetch(bodies) {
  /** @type {string[]} */
  const urls = [];
  /** @type {typeof globalThis.fetch} */
  const fetch = async (u, init) => {
    urls.push(String(u));
    assert.equal(new Headers(init?.headers).get('authorization'), null);
    const body = bodies[String(u)];
    if (body === undefined) return new Response('404 not found, no packages here', { status: 404 });
    if (body === 'fail') throw new Error('network');
    return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  return { fetch, urls };
}

describe('REQ-124 PHP checks', () => {
  it('AC-1 judges the lockfile licence with no request', async () => {
    const { fetch, urls } = fakeFetch({});
    const check = createLicenceCheck({ registry: noRegistry, infos: releaseInfoClients({ fetch }) });
    assert.ok(check.ecosystems.includes('composer'));
    assert.deepEqual(await check.run(pkg('psr/log')), []);
    assert.equal((await check.run(pkg('acme/gpl', 'GPL-3.0-only')))[0].reason, 'licence outside the approved and review lists');
    assert.deepEqual(urls, []);
  });

  it('AC-2 warns on an abandoned package and reads the Scorecard of the source repo', async () => {
    const { fetch, urls } = fakeFetch({
      [url('swiftmailer/swiftmailer')]: p2('swiftmailer/swiftmailer', { abandoned: 'symfony/mailer', source: { url: 'https://github.com/swiftmailer/swiftmailer.git' } }),
      [url('acme/kept')]: p2('acme/kept', { source: { url: 'https://github.com/Acme/Kept.git' } }),
    });
    /** @type {string[]} */
    const projects = [];
    const depsdev = { project: async (owner, repo) => (projects.push(`${owner}/${repo}`), { found: false }) };
    const health = createMaintenanceHealthCheck({ registry: noRegistry, depsdev, infos: releaseInfoClients({ fetch }), now: NOW });
    assert.ok(health.ecosystems.includes('composer'));
    assert.equal(ABANDONED_REASON, 'package abandoned on Packagist');
    assert.deepEqual((await health.run(pkg('swiftmailer/swiftmailer'))).map((f) => [f.severity, f.reason]), [['warn', ABANDONED_REASON]]);
    assert.deepEqual(await health.run(pkg('acme/kept')), []);
    assert.deepEqual(await health.run(pkg('acme/kept')), []);
    assert.deepEqual(projects.sort(), ['acme/kept', 'acme/kept', 'swiftmailer/swiftmailer']);
    assert.equal(urls.filter((u) => u === url('acme/kept')).length, 1);
  });

  it('AC-3 gives a maintenance info finding when the read fails', async () => {
    const { fetch } = fakeFetch({ [url('acme/down')]: 'fail' });
    const found = await createMaintenanceHealthCheck({ registry: noRegistry, depsdev: noProject, infos: releaseInfoClients({ fetch }), now: NOW }).run(pkg('acme/down'));
    assert.equal(found[0].severity, 'info');
    assert.ok(found[0].reason.startsWith(FAILED_REASON));
  });

  it('skips private hosts and unsafe names', async () => {
    const { fetch, urls } = fakeFetch({});
    const client = createPackagistInfoClient({ fetch });
    assert.equal((await client.info(pkg('acme/private', 'MIT', 'https://satis.acme.test/dist/acme-private.zip'))).found, false);
    assert.equal(await client.info(pkg('../x')), null);
    assert.equal(await client.info(pkg('Acme/Upper/extra')), null);
    assert.deepEqual(urls, []);
  });
});
