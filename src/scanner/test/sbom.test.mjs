import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { buildSbom, sbomSlug, writeSboms } from '../lib/sbom.mjs';

const SHA512 = Buffer.alloc(64, 7).toString('base64');
const SHA1 = Buffer.alloc(20, 9).toString('base64');

/** Builds one package entry with the given fields. */
function entry(fields) {
  return { name: 'a', version: '1.0.0', direct: true, dev: false, depth: 1, score: 0, decision: 'allow', findings: [], ...fields };
}

/** Builds a report with the given repos. */
function report(repos) {
  return {
    schemaVersion: 1,
    generatedAt: '2026-12-13T03:00:00.000Z',
    tool: { name: 'dependency-check', version: '0.12.0' },
    policy: { warnThreshold: 20 },
    summary: { repos: repos.length, scanned: 0, skipped: 0, allow: 0, warn: 0, block: 0 },
    repos,
  };
}

const APP = {
  fullName: 'acme/app',
  archived: false,
  status: 'scanned',
  packages: [
    entry({ name: 'left', version: '1.2.3', license: 'MIT', integrity: `sha512-${SHA512}` }),
    entry({ name: '@scope/right', version: '2.0.0-rc.1', license: '(MIT OR Apache-2.0)', integrity: `sha1-${SHA1}` }),
  ],
};

describe('REQ-056 SBOM: buildSbom', () => {
  const doc = buildSbom(APP, report([APP]));

  it('AC-1 holds the CycloneDX 1.5 header and the repo as the subject', () => {
    assert.equal(doc.bomFormat, 'CycloneDX');
    assert.equal(doc.specVersion, '1.5');
    assert.equal(doc.version, 1);
    assert.match(doc.serialNumber, /^urn:uuid:[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    assert.equal(doc.metadata.timestamp, '2026-12-13T03:00:00.000Z');
    assert.deepEqual(doc.metadata.tools, { components: [{ type: 'application', name: 'dependency-check', version: '0.12.0' }] });
    assert.deepEqual(doc.metadata.component, { type: 'application', name: 'acme/app', 'bom-ref': 'repo:acme/app' });
  });

  it('AC-1 holds 1 component per package with purls, hex hashes, and licences', () => {
    assert.equal(doc.components.length, 2);
    const [left, right] = doc.components;
    assert.deepEqual(left, {
      type: 'library',
      'bom-ref': 'pkg:npm/left@1.2.3',
      name: 'left',
      version: '1.2.3',
      purl: 'pkg:npm/left@1.2.3',
      hashes: [{ alg: 'SHA-512', content: '07'.repeat(64) }],
      licenses: [{ license: { id: 'MIT' } }],
    });
    assert.equal(right.name, '@scope/right');
    assert.equal(right.purl, 'pkg:npm/%40scope/right@2.0.0-rc.1');
    assert.deepEqual(right.hashes, [{ alg: 'SHA-1', content: '09'.repeat(20) }]);
    assert.deepEqual(right.licenses, [{ expression: '(MIT OR Apache-2.0)' }]);
  });

  it('gives a fresh serial number on each build', () => {
    assert.notEqual(buildSbom(APP, report([APP])).serialNumber, doc.serialNumber);
  });

  it('names a licence that does not parse, or an id outside the known lists', () => {
    const repo = { ...APP, packages: [entry({ license: 'SEE LICENSE IN LICENSE.md' }), entry({ name: 'b', license: 'Acme-Own' })] };
    const [first, second] = buildSbom(repo, report([repo])).components;
    assert.deepEqual(first.licenses, [{ license: { name: 'SEE LICENSE IN LICENSE.md' } }]);
    assert.deepEqual(second.licenses, [{ license: { name: 'Acme-Own' } }]);
  });

  it('writes a WITH exception as an expression', () => {
    const repo = { ...APP, packages: [entry({ license: 'Apache-2.0 WITH LLVM-exception' })] };
    assert.deepEqual(buildSbom(repo, report([repo])).components[0].licenses, [{ expression: 'Apache-2.0 WITH LLVM-exception' }]);
  });

  it('leaves out licences and hashes when the entry has none', () => {
    const repo = { ...APP, packages: [entry({ license: null, integrity: null }), entry({ name: 'b' })] };
    for (const component of buildSbom(repo, report([repo])).components) {
      assert.equal(Object.hasOwn(component, 'licenses'), false);
      assert.equal(Object.hasOwn(component, 'hashes'), false);
    }
  });

  it('keeps each valid hash of an integrity list and drops the rest', () => {
    const sha256 = Buffer.alloc(32, 1).toString('base64');
    const repo = { ...APP, packages: [entry({ integrity: `sha256-${sha256} md5-AAAA sha512-short sha384-${SHA1}` })] };
    assert.deepEqual(buildSbom(repo, report([repo])).components[0].hashes, [{ alg: 'SHA-256', content: '01'.repeat(32) }]);
  });

  it('lists a name and version once when the lockfile holds it twice', () => {
    const repo = { ...APP, packages: [entry({}), entry({ depth: 3 }), entry({ version: '2.0.0' })] };
    assert.deepEqual(buildSbom(repo, report([repo])).components.map((c) => c.purl), ['pkg:npm/a@1.0.0', 'pkg:npm/a@2.0.0']);
  });

  it('percent-encodes a version that holds a plus sign', () => {
    const repo = { ...APP, packages: [entry({ version: '1.0.0+build.5' })] };
    assert.equal(buildSbom(repo, report([repo])).components[0].purl, 'pkg:npm/a@1.0.0%2Bbuild.5');
  });
});

describe('REQ-056 SBOM: sbomSlug', () => {
  it('keeps letters, digits, dots, and hyphens, and joins the rest with hyphens', () => {
    assert.equal(sbomSlug('acme/app'), 'acme-app');
    assert.equal(sbomSlug('Acme/my_app.js'), 'Acme-my-app.js');
    assert.equal(sbomSlug('local:/tmp/x y'), 'local-tmp-x-y');
  });

  it('never starts with a dot and never falls empty', () => {
    assert.equal(sbomSlug('../..'), 'repo');
    assert.equal(sbomSlug('/.hidden'), 'hidden');
  });

  it('caps the slug at 100 characters', () => {
    assert.equal(sbomSlug('a'.repeat(300)).length, 100);
  });
});

describe('REQ-056 SBOM: writeSboms', () => {
  const tempDir = () => fs.mkdtemp(path.join(os.tmpdir(), 'dependency-check-sbom-'));
  const SKIPPED = { fullName: 'acme/docs', archived: false, status: 'skipped', reason: 'no package-lock.json', packages: [] };
  const OTHER = { ...APP, fullName: 'acme/lib' };

  it('AC-2 writes 1 file per scanned repo with mode 0600 and returns each path', async () => {
    const outDir = await tempDir();

    const paths = await writeSboms(report([APP, SKIPPED, OTHER]), outDir, 'scan-x');

    assert.deepEqual(paths, [path.join(outDir, 'scan-x-sbom-acme-app.cdx.json'), path.join(outDir, 'scan-x-sbom-acme-lib.cdx.json')]);
    assert.deepEqual((await fs.readdir(outDir)).sort(), ['scan-x-sbom-acme-app.cdx.json', 'scan-x-sbom-acme-lib.cdx.json']);
    for (const file of paths) {
      assert.equal((await fs.stat(file)).mode & 0o777, 0o600);
      const doc = JSON.parse(await fs.readFile(file, 'utf8'));
      assert.equal(doc.bomFormat, 'CycloneDX');
      assert.equal(doc.components.length, 2);
    }
  });

  it('never replaces a file and moves a clash to the next suffix', async () => {
    const outDir = await tempDir();
    const taken = path.join(outDir, 'scan-x-sbom-acme-app.cdx.json');
    await fs.writeFile(taken, 'keep', 'utf8');

    const paths = await writeSboms(report([APP]), outDir, 'scan-x');

    assert.equal(await fs.readFile(taken, 'utf8'), 'keep');
    assert.deepEqual(paths, [path.join(outDir, 'scan-x-sbom-acme-app-1.cdx.json')]);
  });

  it('gives 2 repos with the same slug 2 files', async () => {
    const outDir = await tempDir();
    const twin = { ...APP, fullName: 'acme-app' };

    const paths = await writeSboms(report([APP, twin]), outDir, 'scan-x');

    assert.equal(new Set(paths).size, 2);
    assert.equal((await fs.readdir(outDir)).length, 2);
  });

  it('leaves no temporary file behind', async () => {
    const outDir = await tempDir();
    await writeSboms(report([APP]), outDir, 'scan-x');
    assert.deepEqual((await fs.readdir(outDir)).filter((name) => name.endsWith('.tmp')), []);
  });

  it('removes the SBOMs it wrote when a later write fails', async () => {
    const outDir = await tempDir();
    let links = 0;
    const failing = {
      ...fs,
      link: async (from, to) => {
        links += 1;
        if (links === 2) throw Object.assign(new Error('denied'), { code: 'EPERM' });
        return fs.link(from, to);
      },
    };

    await assert.rejects(writeSboms(report([APP, OTHER]), outDir, 'scan-x', { fs: failing }), /denied/);

    assert.deepEqual(await fs.readdir(outDir), []);
  });

  it('writes upper-case operators in an expression', () => {
    const repo = { ...APP, packages: [entry({ license: '(mit or isc) and Apache-2.0 with LLVM-exception' })] };
    assert.deepEqual(buildSbom(repo, report([repo])).components[0].licenses, [{ expression: '(mit OR isc) AND Apache-2.0 WITH LLVM-exception' }]);
  });

  it('lists a repeated hash once', () => {
    const repo = { ...APP, packages: [entry({ integrity: `sha512-${SHA512} sha512-${SHA512}` })] };
    assert.equal(buildSbom(repo, report([repo])).components[0].hashes.length, 1);
  });

  it('writes nothing for a report with no scanned repo', async () => {
    const outDir = await tempDir();
    assert.deepEqual(await writeSboms(report([SKIPPED]), outDir, 'scan-x'), []);
    assert.deepEqual(await fs.readdir(outDir), []);
  });
});
