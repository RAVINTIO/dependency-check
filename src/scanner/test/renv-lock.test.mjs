// Covers the renv lockfile parser and the CRAN adapter (REQ-100, REQ-101).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { LockfileError } from '../lib/lockfile.mjs';
import { adapterForFile } from '../lib/ecosystems.mjs';
import { parseRenvLock } from '../lib/renv-lock.mjs';

const SHA = '1763e0dcb72fb58d97bab97bb834fc71f1e012bc';

const LOCK = JSON.stringify({
  R: { Version: '4.4.0', Repositories: [{ Name: 'CRAN', URL: 'https://cloud.r-project.org' }] },
  Packages: {
    commonmark: { Package: 'commonmark', Version: '0.2', Source: 'Repository', Repository: 'CRAN', License: 'BSD_2_clause + file LICENSE', Hash: '4584a57f565dd7987d59dda3a02cfb41' },
    mime: { Package: 'mime', Version: '0.12.1', Source: 'GitHub', RemoteType: 'github', RemoteHost: 'api.github.com', RemoteUsername: 'yihui', RemoteRepo: 'mime', RemoteSha: SHA, Hash: 'c2772b6269924dad6784aaa1d99dbb86' },
    Biobase: { Package: 'Biobase', Version: '2.62.0', Source: 'Bioconductor', Hash: '38f8b6b5c3a3c4c9d5b2a4f0d1e2f3a4' },
    mylocal: { Package: 'mylocal', Version: '0.1.0', Source: 'Local', RemoteType: 'local', Hash: '00000000000000000000000000000000' },
  },
});

describe('REQ-100 renv lockfiles', () => {
  const parsed = parseRenvLock(LOCK);
  const by = (/** @type {string} */ name) => /** @type {any} */ (parsed.packages.find((p) => p.name === name));

  it('AC-1 gives one record per repository, GitHub, or Bioconductor package with its licence, and none for others', () => {
    assert.deepEqual(parsed.packages.map((p) => `${p.name}@${p.version}`), ['commonmark@0.2', 'mime@0.12.1', 'Biobase@2.62.0']);
    assert.equal(by('commonmark').license, 'BSD_2_clause + file LICENSE');
    assert.equal(by('mime').license, null);
  });

  it('AC-2 resolves a GitHub package to its commit, reads none as direct, and notes why', () => {
    assert.equal(by('mime').resolved, `git+https://github.com/yihui/mime#${SHA}`);
    assert.equal(by('commonmark').resolved, null);
    assert.equal(by('commonmark').integrity, null);
    assert.equal(parsed.packages.filter((p) => p.direct || p.dev).length, 0);
    assert.equal(by('commonmark').depth, 2);
    assert.deepEqual(parsed.rootDependencies, []);
    assert.match(String(parsed.note), /no direct/);
  });

  it('AC-3 refuses text that is not renv JSON, and quotes no input', () => {
    assert.throws(() => parseRenvLock('{"secret-token'), (e) => e instanceof LockfileError && !e.message.includes('secret'));
    assert.throws(() => parseRenvLock(JSON.stringify({ R: {} })), LockfileError);
    assert.throws(() => parseRenvLock(JSON.stringify({ Packages: { secretpkg: { Package: 'secretpkg', Source: 'Repository' } } })), (e) => e instanceof LockfileError && !e.message.includes('secret'));
    assert.deepEqual(parseRenvLock(JSON.stringify({ Packages: {} })).packages, []);
  });

  it('routes renv.lock to the cran adapter', () => {
    const adapter = /** @type {any} */ (adapterForFile('renv.lock'));
    assert.equal(adapter.id, 'cran');
    assert.equal(adapter.manifestFor('renv.lock', ''), null);
    const result = adapter.parse(LOCK, { name: 'renv.lock' });
    assert.deepEqual(result.packages.map((/** @type {any} */ p) => p.ecosystem), ['cran', 'cran', 'bioconductor']);
    assert.match(String(result.note), /no direct/);
  });
});

describe('REQ-101 R checks', async () => {
  const { createKnownVulnerabilityCheck } = await import('../lib/checks/known-vulnerability.mjs');
  const { createOsvClient } = await import('../lib/osv.mjs');
  const { buildSbom } = await import('../lib/sbom.mjs');
  const { integrityMissing } = await import('../lib/score.mjs');

  it('AC-1 queries CRAN and serves cran', async () => {
    assert.ok(createKnownVulnerabilityCheck({ client: /** @type {any} */ ({}) }).ecosystems?.includes('cran'));
    /** @type {any[]} */
    const bodies = [];
    /** @type {typeof globalThis.fetch} */
    const fetch = async (_u, init) => {
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify({ results: [{}] }), { status: 200, headers: { 'content-type': 'application/json' } });
    };
    await createOsvClient({ fetch, apiBase: 'https://osv.test' }).lookup([/** @type {any} */ ({ name: 'commonmark', version: '0.2', ecosystem: 'cran' })]);
    assert.equal(bodies[0].queries[0].package.ecosystem, 'CRAN');
  });

  it('AC-2 gives an R record with no hash a 0-point info finding', () => {
    const [finding] = integrityMissing.run(/** @type {any} */ ({ name: 'commonmark', version: '0.2', ecosystem: 'cran', integrity: null, resolved: null }));
    assert.equal(finding?.severity, 'info');
    assert.equal(finding?.points, 0);
    assert.match(String(finding?.reason), /DESCRIPTION/);
  });

  it('AC-3 writes pkg:cran URLs', () => {
    const repo = /** @type {any} */ ({ fullName: 'a/r', packages: [{ name: 'commonmark', version: '0.2', ecosystem: 'cran', integrity: null, license: null }] });
    const [c] = /** @type {any} */ (buildSbom(repo, /** @type {any} */ ({ generatedAt: 'x', tool: { name: 't', version: '1' }, repos: [repo] }))).components;
    assert.equal(c.purl, 'pkg:cran/commonmark@0.2');
  });
});
