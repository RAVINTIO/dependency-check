// Covers Bioconductor records from renv.lock (REQ-111, REQ-112).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { adapterForFile } from '../lib/ecosystems.mjs';

const COMMIT = '8201f97cc4e2a3b1d9a0f5e6c7b8a9d0e1f2a3b4';

const LOCK = JSON.stringify({
  R: { Version: '4.4.0' },
  Packages: {
    commonmark: { Package: 'commonmark', Version: '0.2', Source: 'Repository', Repository: 'CRAN', Hash: '4584a57f565dd7987d59dda3a02cfb41' },
    Biobase: { Package: 'Biobase', Version: '2.62.0', Source: 'Bioconductor', git_url: 'https://git.bioconductor.org/packages/Biobase', git_last_commit: COMMIT, Hash: '38f8b6b5c3a3c4c9d5b2a4f0d1e2f3a4' },
    limma: { Package: 'limma', Version: '3.58.1', Source: 'Repository', Repository: 'BioCsoft', Hash: '00000000000000000000000000000001' },
    evil: { Package: 'evil', Version: '1.0.0', Source: 'Bioconductor', git_url: 'https://evil.example/packages/evil', git_last_commit: COMMIT },
  },
});

describe('REQ-111 Bioconductor records', () => {
  const adapter = /** @type {any} */ (adapterForFile('renv.lock'));
  const { packages } = adapter.parse(LOCK);
  const by = (/** @type {string} */ name) => packages.find((/** @type {any} */ p) => p.name === name);

  it('AC-1 tags Bioconductor records by source or BioC repository', () => {
    assert.deepEqual(
      packages.map((/** @type {any} */ p) => [p.name, p.ecosystem]),
      [['commonmark', 'cran'], ['Biobase', 'bioconductor'], ['limma', 'bioconductor'], ['evil', 'bioconductor']],
    );
  });

  it('AC-2 queries OSV under Bioconductor', async () => {
    const { createKnownVulnerabilityCheck } = await import('../lib/checks/known-vulnerability.mjs');
    const { createOsvClient } = await import('../lib/osv.mjs');
    assert.ok(createKnownVulnerabilityCheck({ client: /** @type {any} */ ({}) }).ecosystems?.includes('bioconductor'));
    /** @type {any[]} */
    const bodies = [];
    /** @type {typeof globalThis.fetch} */
    const fetch = async (_u, init) => {
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify({ results: [{}] }), { status: 200, headers: { 'content-type': 'application/json' } });
    };
    await createOsvClient({ fetch, apiBase: 'https://osv.test' }).lookup([by('limma')]);
    assert.equal(bodies[0].queries[0].package.ecosystem, 'Bioconductor');
  });

  it('AC-3 resolves a Bioconductor git URL to its commit, and no other host', () => {
    assert.equal(by('Biobase').resolved, `git+https://git.bioconductor.org/packages/Biobase#${COMMIT}`);
    assert.equal(by('limma').resolved, null);
    assert.equal(by('evil').resolved, null);
  });
});

describe('REQ-112 Bioconductor identity', async () => {
  const { buildSbom } = await import('../lib/sbom.mjs');
  const { integrityMissing } = await import('../lib/score.mjs');
  const record = { name: 'limma', version: '3.58.1', ecosystem: 'bioconductor', integrity: null, resolved: null, license: null };

  it('AC-1 writes pkg:bioconductor URLs', () => {
    const repo = /** @type {any} */ ({ fullName: 'a/r', packages: [record] });
    const [c] = /** @type {any} */ (buildSbom(repo, /** @type {any} */ ({ generatedAt: 'x', tool: { name: 't', version: '1' }, repos: [repo] }))).components;
    assert.equal(c.purl, 'pkg:bioconductor/limma@3.58.1');
  });

  it('AC-2 gives a Bioconductor record with no hash a 0-point info finding', () => {
    const [finding] = integrityMissing.run(/** @type {any} */ (record));
    assert.equal(finding?.severity, 'info');
    assert.equal(finding?.points, 0);
  });

  it('AC-3 reports Bioconductor records in a local scan', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'bioc-'));
    await writeFile(path.join(dir, 'renv.lock'), LOCK);
    const { runScan } = await import('../lib/scan.mjs');
    const [repo] = (await runScan({ path: dir, checks: [], imports: false })).repos;
    assert.deepEqual(repo.packages.filter((/** @type {any} */ p) => p.ecosystem === 'bioconductor').map((/** @type {any} */ p) => p.name).sort(), ['Biobase', 'evil', 'limma']);
  });
});
