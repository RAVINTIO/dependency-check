// REQ-147: one CycloneDX 1.5 VEX file per scanned repo (ADR-0081).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { main } from '../bin/dependency-check.mjs';
import { buildVex, writeVexes } from '../lib/vex.mjs';
import { fakeOsv } from './fixtures/cli/fake-github.mjs';

/** @param {object} over */
const advisory = (over) => ({
  id: 'GHSA-aaaa-bbbb-cccc', aliases: ['CVE-2024-0001'], severity: 'HIGH', fixedIn: '1.2.0',
  url: 'https://osv.dev/vulnerability/GHSA-aaaa-bbbb-cccc', cves: ['CVE-2024-0001'], epss: null, kev: false, breakingFix: false,
  ...over,
});

/** @param {string} name @param {string} version @param {object[]} advisories */
const pkg = (name, version, advisories) => ({
  name, version, ecosystem: 'npm', lockfile: 'package-lock.json', direct: true, dev: false, depth: 1, score: 30, decision: 'warn',
  findings: [
    ...advisories.map((a) => ({ checkId: 'known-vulnerability', severity: 'warn', points: 30, reason: `${a.id} advisory`, advisory: a })),
    { checkId: 'licence', severity: 'info', points: 0, reason: 'MIT' },
  ],
});

function report() {
  const plain = advisory({});
  return {
    schemaVersion: 1,
    generatedAt: '2026-12-18T00:00:00Z',
    tool: { name: 'dependency-check', version: '0.65.0' },
    policy: { warnThreshold: 30 },
    summary: { repos: 1, scanned: 1, skipped: 0, allow: 1, warn: 2, block: 1, unreadLockfiles: 0 },
    repos: [
      {
        fullName: 'acme/app',
        archived: false,
        status: 'scanned',
        packages: [
          pkg('a', '1.0.0', [plain]),
          pkg('b', '1.1.0', [plain, advisory({ id: 'GHSA-kev', kev: true, fixedIn: null, severity: 'MODERATE' })]),
          pkg('evil', '6.6.6', [advisory({ id: 'MAL-2024-1', severity: 'MALICIOUS', fixedIn: null, aliases: [], cves: [] })]),
          pkg('clean', '2.0.0', []),
        ],
      },
    ],
  };
}

describe('REQ-147 VEX output', () => {
  it('AC-1 gives one vulnerability per advisory with an affects ref per package', () => {
    const doc = buildVex(report().repos[0], report());
    assert.equal(doc.bomFormat, 'CycloneDX');
    assert.equal(doc.specVersion, '1.5');
    assert.deepEqual(doc.vulnerabilities.map((v) => v.id), ['GHSA-aaaa-bbbb-cccc', 'GHSA-kev', 'MAL-2024-1']);
    assert.deepEqual(doc.vulnerabilities[0].affects.map((a) => a.ref), ['pkg:npm/a@1.0.0', 'pkg:npm/b@1.1.0']);
    const refs = doc.components.map((c) => c['bom-ref']);
    assert.deepEqual(refs, ['pkg:npm/a@1.0.0', 'pkg:npm/b@1.1.0', 'pkg:npm/evil@6.6.6']);
    assert.equal(doc.vulnerabilities[0].source.url, 'https://osv.dev/vulnerability/GHSA-aaaa-bbbb-cccc');
    assert.deepEqual(doc.vulnerabilities[0].references.map((r) => r.id), ['CVE-2024-0001']);
  });

  it('AC-2 sets the state, rating, and response from the advisory', () => {
    const [plain, kev, mal] = buildVex(report().repos[0], report()).vulnerabilities;
    assert.equal(plain.analysis.state, 'in_triage');
    assert.deepEqual(plain.analysis.response, ['update']);
    assert.equal(plain.recommendation, 'Upgrade to 1.2.0 or later.');
    assert.equal(plain.ratings[0].severity, 'high');
    assert.equal(kev.analysis.state, 'exploitable');
    assert.deepEqual(kev.analysis.response, ['can_not_fix']);
    assert.equal(kev.ratings[0].severity, 'medium');
    assert.equal(mal.analysis.state, 'exploitable');
    assert.equal(mal.ratings[0].severity, 'critical');
  });

  it('writes one file per scanned repo with mode 0600', async () => {
    const out = await mkdtemp(path.join(os.tmpdir(), 'dc-vex-'));
    const paths = await writeVexes(report(), out, 'scan-x');
    assert.equal(paths.length, 1);
    assert.equal(path.basename(paths[0]), 'scan-x-vex-acme-app.cdx.json');
    assert.equal((await stat(paths[0])).mode & 0o777, 0o600);
    const again = await writeVexes(report(), out, 'scan-x');
    assert.equal(path.basename(again[0]), 'scan-x-vex-acme-app-1.cdx.json');
    JSON.parse(await readFile(paths[0], 'utf8'));
  });
});

describe('REQ-147 VEX CLI', () => {
  const LOCKFILE = JSON.stringify({
    name: 'app',
    lockfileVersion: 3,
    packages: { '': { name: 'app', version: '1.0.0' }, 'node_modules/x': { version: '1.0.0', integrity: 'sha512-AAAA' } },
  });

  /** @param {string[]} flags @param {object} [io] */
  async function scan(flags, io = {}) {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dc-vex-cli-'));
    const outDir = await mkdtemp(path.join(os.tmpdir(), 'dc-vex-out-'));
    await writeFile(path.join(dir, 'package-lock.json'), LOCKFILE, 'utf8');
    let stdout = '';
    let stderr = '';
    const code = await main(['scan', '--path', dir, '--out', outDir, '--no-sbom', '--no-sarif', '--no-imports', ...flags], {}, {
      stdout: { write: (c) => { stdout += c; return true; } },
      stderr: { write: (c) => { stderr += c; return true; } },
      fetch: fakeOsv().fetch,
      ...io,
    });
    return { code, stdout, stderr, files: await readdir(outDir), outDir };
  }

  const vexFiles = (/** @type {string[]} */ files) => files.filter((f) => /-vex-.+\.cdx\.json$/.test(f));

  it('AC-1 writes a VEX file and prints its path', async () => {
    const { code, stdout, files, outDir } = await scan([]);
    assert.equal(code, 0);
    assert.equal(vexFiles(files).length, 1);
    assert.ok(stdout.includes(`VEX: ${path.join(outDir, vexFiles(files)[0])}\n`));
  });

  it('AC-3 writes no VEX file with --no-vex', async () => {
    const { code, stdout, files } = await scan(['--no-vex']);
    assert.equal(code, 0);
    assert.equal(vexFiles(files).length, 0);
    assert.doesNotMatch(stdout, /VEX:/);
  });

  it('AC-3 exits 2 when the VEX write fails', async () => {
    const { code, stderr, files } = await scan([], { vexWriter: async () => { throw new Error('disk full'); } });
    assert.equal(code, 2);
    assert.match(stderr, /VEX write failed\. Error: disk full/);
    assert.equal(vexFiles(files).length, 0);
  });
});
