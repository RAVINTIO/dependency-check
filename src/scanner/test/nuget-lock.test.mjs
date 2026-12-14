// Covers the NuGet lockfile parser and the NuGet adapter (REQ-084, REQ-085).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { LockfileError } from '../lib/lockfile.mjs';
import { adapterForFile } from '../lib/ecosystems.mjs';
import { parseNugetLock } from '../lib/nuget-lock.mjs';

const HASH_A = Buffer.alloc(64, 1).toString('base64');
const HASH_B = Buffer.alloc(64, 2).toString('base64');

const LOCK = JSON.stringify({
  version: 1,
  dependencies: {
    'net8.0': {
      'Serilog.AspNetCore': { type: 'Direct', requested: '[8.0.0, )', resolved: '8.0.0', contentHash: HASH_A, dependencies: { Serilog: '3.1.1' } },
      Serilog: { type: 'Transitive', resolved: '3.1.1', contentHash: HASH_B },
      core: { type: 'Project', dependencies: { 'Newtonsoft.Json': '[13.0.3, )' } },
    },
    'net8.0/win-x64': {
      serilog: { type: 'Transitive', resolved: '3.1.1', contentHash: HASH_B },
    },
    'net9.0': {
      Serilog: { type: 'Direct', requested: '[3.1.1, )', resolved: '3.1.1', contentHash: HASH_B },
      'Newtonsoft.Json': { type: 'CentralTransitive', requested: '[13.0.3, )', resolved: '13.0.3' },
    },
  },
});

describe('REQ-084 NuGet lockfiles', () => {
  const { packages, rootDependencies } = parseNugetLock(LOCK);
  const by = (/** @type {string} */ name) => /** @type {any} */ (packages.find((p) => p.name === name));

  it('AC-1 gives one record per name and version across frameworks, and none for a project', () => {
    assert.deepEqual(packages.map((p) => `${p.name}@${p.version}`), ['Serilog.AspNetCore@8.0.0', 'Serilog@3.1.1', 'Newtonsoft.Json@13.0.3']);
    assert.equal(by('Serilog').dev, false);
  });

  it('AC-2 reads Direct entries as direct and contentHash as a sha512 integrity', () => {
    assert.deepEqual(packages.filter((p) => p.direct).map((p) => p.name), ['Serilog.AspNetCore', 'Serilog']);
    assert.deepEqual(rootDependencies, ['Serilog.AspNetCore', 'Serilog']);
    assert.equal(by('Newtonsoft.Json').depth, 2);
    assert.equal(by('Serilog').integrity, `sha512-${HASH_B}`);
    assert.equal(by('Newtonsoft.Json').integrity, null);
    assert.equal(by('Serilog').resolved, null);
  });

  it('AC-3 refuses text that is not NuGet JSON and quotes no input', () => {
    assert.throws(() => parseNugetLock('{"secret-token'), (e) => e instanceof LockfileError && !e.message.includes('secret'));
    assert.throws(() => parseNugetLock(JSON.stringify({ version: 3, dependencies: {} })), /version 3 is not supported/);
    assert.throws(() => parseNugetLock(JSON.stringify({ version: 1, dependencies: { 'net8.0': { A: { type: 'Direct' } } } })), LockfileError);
    assert.throws(() => parseNugetLock('[]'), LockfileError);
  });

  it('routes packages.lock.json to the nuget adapter', () => {
    const adapter = /** @type {any} */ (adapterForFile('packages.lock.json'));
    assert.equal(adapter.id, 'nuget');
    assert.equal(adapter.manifestFor('packages.lock.json', ''), null);
    assert.ok(adapter.parse(LOCK, { name: 'packages.lock.json' }).packages.every((/** @type {any} */ p) => p.ecosystem === 'nuget'));
  });
});

describe('REQ-085 .NET checks', async () => {
  const { createKnownVulnerabilityCheck, lowestFix } = await import('../lib/checks/known-vulnerability.mjs');
  const { createOsvClient } = await import('../lib/osv.mjs');
  const { buildSbom } = await import('../lib/sbom.mjs');

  it('AC-1 to AC-3 query NuGet, serve nuget, and write pkg:nuget URLs', async () => {
    assert.ok(createKnownVulnerabilityCheck({ client: /** @type {any} */ ({}) }).ecosystems?.includes('nuget'));
    /** @type {any[]} */
    const bodies = [];
    /** @type {typeof globalThis.fetch} */
    const fetch = async (_u, init) => {
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify({ results: [{}] }), { status: 200, headers: { 'content-type': 'application/json' } });
    };
    await createOsvClient({ fetch, apiBase: 'https://osv.test' }).lookup([/** @type {any} */ ({ name: 'Serilog', version: '3.1.1', ecosystem: 'nuget' })]);
    assert.equal(bodies[0].queries[0].package.ecosystem, 'NuGet');
    const repo = /** @type {any} */ ({ fullName: 'a/r', packages: [{ name: 'Serilog', version: '3.1.1', ecosystem: 'nuget', integrity: `sha512-${HASH_B}`, license: null }] });
    const [c] = /** @type {any} */ (buildSbom(repo, /** @type {any} */ ({ generatedAt: 'x', tool: { name: 't', version: '1' }, repos: [repo] }))).components;
    assert.equal(c.purl, 'pkg:nuget/Serilog@3.1.1');
    assert.deepEqual(c.hashes, [{ alg: 'SHA-512', content: Buffer.alloc(64, 2).toString('hex') }]);
  });

  it('matches OSV names without case in the fix check', () => {
    const record = { affected: [{ package: { ecosystem: 'NuGet', name: 'newtonsoft.json' }, ranges: [{ type: 'ECOSYSTEM', events: [{ introduced: '0' }, { fixed: '13.0.1' }] }] }] };
    assert.equal(lowestFix(record, /** @type {any} */ ({ name: 'Newtonsoft.Json', version: '12.0.1', ecosystem: 'nuget' })), '13.0.1');
  });
});
