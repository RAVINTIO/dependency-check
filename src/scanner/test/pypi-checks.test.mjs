// Covers the checks that serve PyPI packages (REQ-075).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { createOsvClient, keyOf } from '../lib/osv.mjs';
import { buildSbom } from '../lib/sbom.mjs';
import { createKnownVulnerabilityCheck, lowestFix } from '../lib/checks/known-vulnerability.mjs';
import { integrityMissing } from '../lib/score.mjs';

const HEX = 'c'.repeat(64);
const SRI = `sha256-${Buffer.from(HEX, 'hex').toString('base64')}`;

describe('REQ-075 PyPI checks', () => {
  it('AC-1 sends each record with its own OSV ecosystem and keeps the results apart', async () => {
    /** @type {any[]} */
    const bodies = [];
    /** @type {typeof globalThis.fetch} */
    const fetch = async (_url, init) => {
      const body = JSON.parse(String(init?.body));
      bodies.push(body);
      const results = body.queries.map((/** @type {any} */ q) => ({ vulns: q.package.ecosystem === 'PyPI' ? [{ id: 'PYSEC-1' }] : [] }));
      return new Response(JSON.stringify({ results }), { status: 200, headers: { 'content-type': 'application/json' } });
    };
    const client = createOsvClient({ fetch, apiBase: 'https://osv.test' });
    const npm = { name: 'requests', version: '2.0.0' };
    const pypi = { name: 'requests', version: '2.0.0', ecosystem: 'pypi' };
    const result = await client.lookup([npm, pypi]);
    assert.deepEqual(bodies[0].queries, [
      { package: { name: 'requests', ecosystem: 'npm' }, version: '2.0.0' },
      { package: { name: 'requests', ecosystem: 'PyPI' }, version: '2.0.0' },
    ]);
    assert.deepEqual(result.get(keyOf(npm)), []);
    assert.deepEqual(result.get(keyOf(pypi)), ['PYSEC-1']);
    assert.equal(keyOf(npm), 'requests@2.0.0');
    assert.equal(keyOf(pypi), 'pypi:requests@2.0.0');
  });

  it('AC-1 serves pypi and reads fix versions from entries of the same ecosystem and normal name', () => {
    const check = createKnownVulnerabilityCheck({ client: /** @type {any} */ ({}) });
    assert.ok(check.ecosystems?.includes('pypi'));
    const record = {
      id: 'PYSEC-1',
      affected: [
        { package: { ecosystem: 'npm', name: 'requests' }, ranges: [{ type: 'SEMVER', events: [{ introduced: '0' }, { fixed: '9.0.0' }] }] },
        { package: { ecosystem: 'PyPI', name: 'Requests' }, ranges: [{ type: 'ECOSYSTEM', events: [{ introduced: '0' }, { fixed: '2.32.4' }] }] },
      ],
    };
    assert.equal(lowestFix(record, /** @type {any} */ ({ name: 'requests', version: '2.0.0', ecosystem: 'pypi' })), '2.32.4');
    assert.equal(lowestFix(record, /** @type {any} */ ({ name: 'requests', version: '2.0.0' })), '9.0.0');
  });

  it('AC-2 writes pkg:pypi URLs with SHA-256 hashes', () => {
    const repo = /** @type {any} */ ({ fullName: 'acme/py', packages: [{ name: 'django', version: '4.2.1', ecosystem: 'pypi', integrity: SRI, license: null }] });
    const report = /** @type {any} */ ({ generatedAt: '2026-12-13T00:00:00Z', tool: { name: 't', version: '1' }, repos: [repo] });
    const [component] = /** @type {any} */ (buildSbom(repo, report)).components;
    assert.equal(component.purl, 'pkg:pypi/django@4.2.1');
    assert.deepEqual(component.hashes, [{ alg: 'SHA-256', content: HEX }]);
  });

  it('AC-3 warns on a PyPI package with no hash', () => {
    const findings = integrityMissing.run(/** @type {any} */ ({ name: 'six', version: '1.0', ecosystem: 'pypi', integrity: null, resolved: null }));
    assert.equal(findings[0]?.reason, 'lockfile entry has no integrity hash');
  });
});
