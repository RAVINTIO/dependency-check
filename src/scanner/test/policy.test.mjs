import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { main } from '../bin/dependency-check.mjs';
import { runScan } from '../lib/scan.mjs';
import { MALICIOUS_ADVISORY, fakeGitHub, fakeOsv, packTarball } from './fixtures/cli/fake-github.mjs';

const TOKEN = 'ghp_FAKE_TOKEN_123';
const API_BASE = 'https://api.github.com';
const NOW = () => new Date('2026-12-13T00:00:00Z');
const LOCKFILE = JSON.stringify({
  lockfileVersion: 3,
  packages: {
    '': { name: 'app', version: '1.0.0', dependencies: { used: '1.0.0', idle: '1.0.0' }, devDependencies: { tool: '1.0.0' } },
    'node_modules/used': { version: '1.0.0', resolved: 'https://npm.example.com/used.tgz', integrity: 'sha512-AAAA', license: 'MIT' },
    'node_modules/idle': { version: '1.0.0', resolved: 'https://npm.example.com/idle.tgz', integrity: 'sha512-AAAA', license: 'MIT' },
    'node_modules/tool': { version: '1.0.0', resolved: 'https://npm.example.com/tool.tgz', integrity: 'sha512-AAAA', license: 'MIT', dev: true },
  },
});

/** Writes the lockfile and one source file into a temp folder. */
async function project() {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-policy-'));
  await writeFile(path.join(dir, 'package-lock.json'), LOCKFILE, 'utf8');
  await mkdir(path.join(dir, 'src'));
  await writeFile(path.join(dir, 'src', 'index.js'), "const used = require('used');\n", 'utf8');
  return dir;
}

/** @param {any} report @param {string} name */
const entry = (report, name) => report.repos[0].packages.find((pkg) => pkg.name === name);
/** @param {any} pkg @param {string} id */
const ids = (pkg) => pkg.findings.map((f) => f.checkId);

describe('REQ-059 wiring: a local scan', () => {
  it('AC-1 records the import read and flags the unimported runtime dependency', async () => {
    const report = await runScan({ path: await project(), osvFetch: fakeOsv().fetch, now: NOW });

    assert.deepEqual(report.repos[0].importScan, { status: 'read', files: 1 });
    assert.ok(ids(entry(report, 'idle')).includes('unused-dependency'));
    assert.ok(!ids(entry(report, 'used')).includes('unused-dependency'));
    assert.ok(!ids(entry(report, 'tool')).includes('unused-dependency'));
  });

  it('AC-3 records the skip and reads no source with imports off', async () => {
    const report = await runScan({ path: await project(), osvFetch: fakeOsv().fetch, now: NOW, imports: false });

    assert.deepEqual(report.repos[0].importScan, { status: 'skipped', reason: 'imports turned off' });
    assert.ok(!ids(entry(report, 'idle')).includes('unused-dependency'));
  });

  it('gives a skipped repo no importScan', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-policy-empty-'));
    const report = await runScan({ path: dir, osvFetch: fakeOsv().fetch, now: NOW });
    assert.equal(report.repos[0].status, 'skipped');
    assert.equal(Object.hasOwn(report.repos[0], 'importScan'), false);
  });
});

describe('REQ-059 wiring: a GitHub scan', () => {
  const archive = packTarball({ 'src/index.js': "import used from 'used'" });

  it('AC-4 reads the archive and records the read', async () => {
    const { fetch, calls } = fakeGitHub({ 'acme/app': LOCKFILE }, { archives: { 'acme/app': archive } });

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });

    assert.deepEqual(report.repos[0].importScan, { status: 'read', files: 1 });
    assert.ok(ids(entry(report, 'idle')).includes('unused-dependency'));
    const archiveCalls = calls.filter(({ url }) => url.pathname === '/repos/acme/app/tarball');
    assert.equal(archiveCalls.length, 1);
    assert.equal(archiveCalls[0].init.redirect, 'manual');
  });

  it('records a failed archive read as a skip', async () => {
    const { fetch } = fakeGitHub({ 'acme/app': LOCKFILE });
    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });
    assert.deepEqual(report.repos[0].importScan, { status: 'skipped', reason: 'archive request failed' });
    assert.ok(!ids(entry(report, 'idle')).includes('unused-dependency'));
  });

  it('AC-7 sends no archive request with imports off', async () => {
    const { fetch, calls } = fakeGitHub({ 'acme/app': LOCKFILE }, { archives: { 'acme/app': archive } });
    await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW, imports: false });
    assert.equal(calls.filter(({ url }) => url.pathname.endsWith('/tarball')).length, 0);
  });
});

describe('REQ-059 allowlist', () => {
  it('AC-1 makes an allowed package decide allow with an info finding', async () => {
    const report = await runScan({ path: await project(), osvFetch: fakeOsv().fetch, now: NOW, allowPackages: ['idle'] });
    const idle = entry(report, 'idle');

    assert.equal(idle.decision, 'allow');
    assert.deepEqual(idle.findings.at(-1), { checkId: 'allowlist', severity: 'info', points: 0, reason: 'on the allowlist' });
    assert.ok(idle.score > 0);
  });

  it('matches one version only when the entry names it', async () => {
    const dir = await project();
    const match = await runScan({ path: dir, osvFetch: fakeOsv().fetch, now: NOW, allowPackages: ['idle@1.0.0'] });
    const miss = await runScan({ path: dir, osvFetch: fakeOsv().fetch, now: NOW, allowPackages: ['idle@2.0.0'] });
    assert.ok(ids(entry(match, 'idle')).includes('allowlist'));
    assert.ok(!ids(entry(miss, 'idle')).includes('allowlist'));
  });

  it('matches a scoped name with and without a version', async () => {
    const lockfile = JSON.stringify({
      lockfileVersion: 3,
      packages: { '': { dependencies: { '@s/x': '1.0.0' } }, 'node_modules/@s/x': { version: '1.0.0', resolved: 'https://npm.example.com/x.tgz', integrity: 'sha512-AAAA' } },
    });
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-policy-scoped-'));
    await writeFile(path.join(dir, 'package-lock.json'), lockfile, 'utf8');
    for (const spec of ['@s/x', '@s/x@1.0.0']) {
      const report = await runScan({ path: dir, osvFetch: fakeOsv().fetch, now: NOW, allowPackages: [spec] });
      assert.ok(ids(entry(report, '@s/x')).includes('allowlist'), spec);
    }
  });

  it('AC-2 keeps a block on an allowed package', async () => {
    const lockfile = JSON.stringify({
      lockfileVersion: 3,
      packages: { '': {}, 'node_modules/b': { version: '2.0.1', resolved: 'https://npm.example.com/b.tgz', integrity: 'sha512-AAAA' } },
    });
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-policy-block-'));
    await writeFile(path.join(dir, 'package-lock.json'), lockfile, 'utf8');
    const osv = fakeOsv({ osv: { 'b@2.0.1': [MALICIOUS_ADVISORY] } });

    const report = await runScan({ path: dir, osvFetch: osv.fetch, now: NOW, allowPackages: ['b@2.0.1'] });

    assert.equal(entry(report, 'b').decision, 'block');
    assert.equal(report.summary.block, 1);
  });

  it('counts an allowed package as allow in the summary', async () => {
    const dir = await project();
    const before = await runScan({ path: dir, osvFetch: fakeOsv().fetch, now: NOW });
    const after = await runScan({ path: dir, osvFetch: fakeOsv().fetch, now: NOW, allowPackages: ['idle', 'used', 'tool'] });
    assert.equal(after.summary.allow, 3);
    assert.equal(after.summary.warn, 0);
    assert.equal(before.summary.allow + before.summary.warn, 3);
  });
});

describe('REQ-059 CLI flags', () => {
  /** Collects a stream. */
  const sink = () => {
    const chunks = [];
    return { write: (chunk) => (chunks.push(String(chunk)), true), get text() { return chunks.join(''); } };
  };

  /** Runs the CLI on the project with the given flags. */
  async function cli(flags) {
    const out = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-policy-out-'));
    const stdout = sink();
    const stderr = sink();
    const code = await main(['scan', '--path', await project(), '--out', out, '--no-sbom', '--no-vex', ...flags], {}, { stdout, stderr, fetch: fakeOsv().fetch });
    const name = (await readdir(out)).find((file) => file.endsWith('.json'));
    const report = name ? JSON.parse(await readFile(path.join(out, name), 'utf8')) : null;
    return { code, stderr: stderr.text, report };
  }

  it('AC-6 takes --allow-package more than once', async () => {
    const { code, report } = await cli(['--allow-package', 'idle', '--allow-package', 'used@1.0.0']);
    assert.equal(code, 0);
    assert.ok(ids(entry(report, 'idle')).includes('allowlist'));
    assert.ok(ids(entry(report, 'used')).includes('allowlist'));
  });

  it('AC-7 records the skip with --no-imports', async () => {
    const { report } = await cli(['--no-imports']);
    assert.deepEqual(report.repos[0].importScan, { status: 'skipped', reason: 'imports turned off' });
  });

  for (const bad of ['', '@', '@s', 'a b', 'x@', '@s/x@', '../x', 'x@1 2', 'A'.repeat(215)]) {
    it(`exits 2 on the package spec ${JSON.stringify(bad.slice(0, 12))}`, async () => {
      const { code, stderr } = await cli([`--allow-package=${bad}`]);
      assert.equal(code, 2);
      assert.match(stderr, /--allow-package/);
    });
  }

  it('lists both flags in the usage text', async () => {
    const stderr = sink();
    await main(['scan', '--bogus'], {}, { stdout: sink(), stderr, fetch: fakeOsv().fetch });
    assert.match(stderr.text, /\[--allow-package SPEC\]/);
    assert.match(stderr.text, /\[--no-imports\]/);
  });
});
