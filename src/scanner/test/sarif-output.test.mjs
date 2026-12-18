// REQ-146: one SARIF 2.1.0 file per scanned repo (ADR-0080).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { main } from '../bin/dependency-check.mjs';
import { buildSarif, writeSarifs } from '../lib/sarif.mjs';
import { fakeOsv } from './fixtures/cli/fake-github.mjs';

/** @param {string} checkId @param {'info'|'warn'|'block'} severity @param {string} reason */
const finding = (checkId, severity, reason) => ({ checkId, severity, points: 10, reason });

/** A report with one scanned repo and one skipped repo. */
function report() {
  return {
    schemaVersion: 1,
    generatedAt: '2026-12-18T00:00:00Z',
    tool: { name: 'dependency-check', version: '0.64.0' },
    policy: { warnThreshold: 30 },
    summary: { repos: 2, scanned: 1, skipped: 1, allow: 0, warn: 1, block: 1, unreadLockfiles: 0 },
    repos: [
      {
        fullName: 'acme/app',
        archived: false,
        status: 'scanned',
        lockfiles: [{ path: 'web/package-lock.json', ecosystem: 'npm', status: 'scanned' }],
        packages: [
          {
            name: 'evil', version: '1.0.0', ecosystem: 'npm', lockfile: 'web/package-lock.json',
            direct: true, dev: false, depth: 1, score: 100, decision: 'block',
            findings: [finding('vulnerability', 'block', 'malicious package'), finding('licence', 'info', 'MIT')],
          },
          {
            name: 'old', version: '2.0.0', ecosystem: 'npm',
            direct: false, dev: false, depth: 2, score: 40, decision: 'warn',
            findings: [finding('maintenance', 'warn', 'no release in 3 years')],
          },
        ],
      },
      { fullName: 'acme/gone', archived: true, status: 'skipped', reason: 'archived', packages: [] },
    ],
  };
}

describe('REQ-146 SARIF output', () => {
  it('AC-1 gives one result per warn or block finding at the matching level', () => {
    const doc = buildSarif(report().repos[0], report());
    assert.equal(doc.version, '2.1.0');
    assert.match(doc.$schema, /sarif-schema-2\.1\.0\.json$/);
    const results = doc.runs[0].results;
    assert.deepEqual(results.map((r) => r.level), ['error', 'warning']);
    assert.match(results[0].message.text, /evil@1\.0\.0: malicious package/);
    assert.equal(doc.runs[0].tool.driver.name, 'dependency-check');
    assert.equal(doc.runs[0].tool.driver.version, '0.64.0');
  });

  it('AC-2 names the check as a rule and the lockfile as the location', () => {
    const run = buildSarif(report().repos[0], report()).runs[0];
    const ids = run.tool.driver.rules.map((r) => r.id);
    assert.deepEqual(ids, ['maintenance', 'vulnerability']);
    const [first, second] = run.results;
    assert.equal(first.ruleId, 'vulnerability');
    assert.equal(run.tool.driver.rules[first.ruleIndex].id, 'vulnerability');
    const loc = first.locations[0].physicalLocation;
    assert.equal(loc.artifactLocation.uri, 'web/package-lock.json');
    assert.equal(loc.region.startLine, 1);
    // A package with no lockfile path takes the repo's first scanned lockfile.
    assert.equal(second.locations[0].physicalLocation.artifactLocation.uri, 'web/package-lock.json');
  });

  it('AC-2 gives the same fingerprint on a second build', () => {
    const a = buildSarif(report().repos[0], report()).runs[0].results;
    const b = buildSarif(report().repos[0], report()).runs[0].results;
    assert.match(a[0].partialFingerprints['dependencyCheck/v1'], /^[0-9a-f]{64}$/);
    assert.deepEqual(a.map((r) => r.partialFingerprints), b.map((r) => r.partialFingerprints));
    assert.notEqual(a[0].partialFingerprints['dependencyCheck/v1'], a[1].partialFingerprints['dependencyCheck/v1']);
  });

  it('gives no location when the repo has no lockfile path', () => {
    const r = report();
    delete r.repos[0].lockfiles;
    const results = buildSarif(r.repos[0], r).runs[0].results;
    assert.equal(results[1].locations, undefined);
  });

  it('writes one file per scanned repo with mode 0600', async () => {
    const out = await mkdtemp(path.join(os.tmpdir(), 'dc-sarif-'));
    const paths = await writeSarifs(report(), out, 'scan-x');
    assert.equal(paths.length, 1);
    assert.match(path.basename(paths[0]), /^scan-x-sarif-acme-app\.sarif$/);
    assert.equal((await stat(paths[0])).mode & 0o777, 0o600);
    const again = await writeSarifs(report(), out, 'scan-x');
    assert.match(path.basename(again[0]), /^scan-x-sarif-acme-app-1\.sarif$/);
    JSON.parse(await readFile(paths[0], 'utf8'));
  });
});

describe('REQ-146 SARIF CLI', () => {
  const LOCKFILE = JSON.stringify({
    name: 'app',
    lockfileVersion: 3,
    packages: {
      '': { name: 'app', version: '1.0.0' },
      'node_modules/gpl': { version: '1.0.0', license: 'GPL-3.0-only', integrity: 'sha512-AAAA' },
    },
  });

  /** @param {string[]} flags @param {object} [io] */
  async function scan(flags, io = {}) {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dc-sarif-cli-'));
    const outDir = await mkdtemp(path.join(os.tmpdir(), 'dc-sarif-out-'));
    await writeFile(path.join(dir, 'package-lock.json'), LOCKFILE, 'utf8');
    let stdout = '';
    let stderr = '';
    const code = await main(['scan', '--path', dir, '--out', outDir, '--no-sbom', '--no-imports', ...flags], {}, {
      stdout: { write: (c) => { stdout += c; return true; } },
      stderr: { write: (c) => { stderr += c; return true; } },
      fetch: fakeOsv().fetch,
      ...io,
    });
    return { code, stdout, stderr, files: await readdir(outDir), outDir };
  }

  it('AC-1 writes a SARIF file and prints its path', async () => {
    const { code, stdout, files, outDir } = await scan([]);
    assert.equal(code, 0);
    const sarif = files.filter((f) => f.endsWith('.sarif'));
    assert.equal(sarif.length, 1);
    assert.ok(stdout.includes(`SARIF: ${path.join(outDir, sarif[0])}\n`));
    const doc = JSON.parse(await readFile(path.join(outDir, sarif[0]), 'utf8'));
    assert.ok(doc.runs[0].results.some((r) => r.ruleId === 'licence' && r.level === 'warning'));
  });

  it('AC-3 writes no SARIF file with --no-sarif', async () => {
    const { code, stdout, files } = await scan(['--no-sarif']);
    assert.equal(code, 0);
    assert.equal(files.filter((f) => f.endsWith('.sarif')).length, 0);
    assert.doesNotMatch(stdout, /SARIF:/);
  });

  it('AC-3 exits 2 when the SARIF write fails', async () => {
    const { code, stderr, files } = await scan([], { sarifWriter: async () => { throw new Error('disk full'); } });
    assert.equal(code, 2);
    assert.match(stderr, /SARIF write failed\. Error: disk full/);
    assert.equal(files.filter((f) => f.endsWith('.sarif')).length, 0);
  });
});
