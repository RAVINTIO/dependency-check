// REGRESSION-CANDIDATE: covers the scan flow from repo discovery to the report, tagged for human review
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { runScan } from '../lib/scan.mjs';
import { writeReport } from '../lib/report.mjs';
import { AuthError, RateLimitError } from '../lib/github.mjs';
import {
  V3_LOCKFILE_DIR,
  alwaysBlock,
  failingFetch,
  fakeGitHub,
  generateLockfile,
  readV3Lockfile,
} from './fixtures/cli/fake-github.mjs';

const TOKEN = 'ghp_fake-token-for-scan-tests';
const API_BASE = 'https://api.example.test';
const NOW = () => new Date('2026-12-12T10:00:00.000Z');
const PACKAGE_JSON = new URL('../../../package.json', import.meta.url);

describe('req-004-scan-cli: runScan with the GitHub API', () => {
  it('AC-2 lists a repo with no lockfile as skipped and scores the other', async () => {
    const { fetch } = fakeGitHub({ 'acme/app': await readV3Lockfile(), 'acme/docs': null });

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });

    const docs = report.repos.find((repo) => repo.fullName === 'acme/docs');
    assert.deepEqual(docs, {
      fullName: 'acme/docs',
      archived: false,
      status: 'skipped',
      reason: 'no package-lock.json',
      packages: [],
    });
    const app = report.repos.find((repo) => repo.fullName === 'acme/app');
    assert.equal(app?.status, 'scanned');
    assert.equal(app?.packages.length, 4);
    assert.deepEqual(report.summary, { repos: 2, scanned: 1, skipped: 1, allow: 3, warn: 1, block: 0 });
    assert.equal(report.generatedAt, '2026-12-12T10:00:00.000Z');
  });

  it('skips a repo with an invalid lockfile and keeps the parser message', async () => {
    const { fetch } = fakeGitHub({ 'acme/broken': '{ not json', 'acme/app': await readV3Lockfile() });

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });

    const broken = report.repos.find((repo) => repo.fullName === 'acme/broken');
    assert.equal(broken?.status, 'skipped');
    assert.match(broken?.reason ?? '', /^invalid lockfile: .+/);
    assert.equal(report.summary.scanned, 1);
  });

  it('scores each package version with the injected checks and threshold', async () => {
    const { fetch } = fakeGitHub({ 'acme/app': await readV3Lockfile() });

    const report = await runScan({
      token: TOKEN,
      fetch,
      apiBase: API_BASE,
      now: NOW,
      checks: [alwaysBlock],
      warnThreshold: 50,
    });

    assert.equal(report.summary.block, 4);
    assert.equal(report.policy.warnThreshold, 50);
    const pkg = report.repos[0].packages.find((entry) => entry.name === 'b');
    assert.deepEqual(pkg, {
      name: 'b',
      version: '2.0.1',
      direct: false,
      dev: false,
      depth: 2,
      score: 100,
      decision: 'block',
      findings: [alwaysBlock.run()[0]],
    });
  });

  it('writes one progress line per repo to the log', async () => {
    const { fetch } = fakeGitHub({ 'acme/app': await readV3Lockfile(), 'acme/docs': null });
    /** @type {string[]} */
    const lines = [];

    await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW, log: (line) => lines.push(line) });

    assert.equal(lines.length, 2);
    assert.match(lines[0], /acme\/app/);
    assert.match(lines[1], /acme\/docs/);
  });

  it('names the tool and reads its version from package.json', async () => {
    const { fetch } = fakeGitHub({});
    const { version } = JSON.parse(await readFile(PACKAGE_JSON, 'utf8'));

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });

    assert.deepEqual(report.tool, { name: 'dependency-check', version });
  });

  it('lets an AuthError propagate', async () => {
    await assert.rejects(
      runScan({ token: TOKEN, fetch: failingFetch(401), apiBase: API_BASE, now: NOW }),
      AuthError,
    );
  });

  it('lets a RateLimitError propagate', async () => {
    const fetch = failingFetch(403, { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1800000000' });
    await assert.rejects(runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW }), RateLimitError);
  });
});

describe('req-004-scan-cli: runScan with a local path', () => {
  it('scans the package-lock.json in the folder with no token and no network', async () => {
    const dir = fileURLToPath(V3_LOCKFILE_DIR);
    const fetch = () => {
      throw new Error('a local scan must not call fetch');
    };

    const report = await runScan({ path: dir, fetch, now: NOW });

    assert.equal(report.repos.length, 1);
    assert.equal(report.repos[0].fullName, `local:${dir}`);
    assert.equal(report.repos[0].archived, false);
    assert.equal(report.repos[0].status, 'scanned');
    assert.equal(report.repos[0].packages.length, 4);
  });

  it('lists a folder with no lockfile as skipped', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-scan-'));

    const report = await runScan({ path: dir, now: NOW });

    assert.deepEqual(report.repos, [
      { fullName: `local:${dir}`, archived: false, status: 'skipped', reason: 'no package-lock.json', packages: [] },
    ]);
  });

  it('NFR-001 scores and reports 1,000 package versions in under 2 seconds', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-nfr001-'));
    const outDir = path.join(dir, 'out');
    await writeFile(path.join(dir, 'package-lock.json'), generateLockfile(1000), 'utf8');

    const started = performance.now();
    const report = await runScan({ path: dir, now: NOW });
    await writeReport(report, outDir);
    const elapsed = performance.now() - started;

    assert.equal(report.repos[0].packages.length, 1000);
    assert.ok(elapsed < 2000, `scan took ${elapsed.toFixed(0)} ms`);
  });
});

describe('req-004-scan-cli: a GitHub error on one repo', () => {
  it('lists the repo as skipped with the status and scans the rest', async () => {
    const { fetch: base } = fakeGitHub({ 'acme/app': await readV3Lockfile(), 'acme/broken': null });
    /** @type {typeof globalThis.fetch} */
    const fetch = async (input, init) =>
      String(input).includes('/repos/acme/broken/')
        ? new Response('{}', { status: 500 })
        : base(input, init);

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });

    const broken = report.repos.find((repo) => repo.fullName === 'acme/broken');
    assert.equal(broken?.status, 'skipped');
    assert.equal(broken?.reason, 'GitHub error 500');
    assert.equal(report.summary.scanned, 1);
  });
});

describe('req-004-scan-cli: a network failure on one repo', () => {
  it('lists the repo as skipped with the error name and scans the rest', async () => {
    const { fetch: base } = fakeGitHub({ 'acme/slow': null, 'acme/app': await readV3Lockfile() });
    /** @type {typeof globalThis.fetch} */
    const fetch = async (input, init) => {
      if (String(input).includes('/repos/acme/slow/')) {
        throw new DOMException('The operation was aborted due to timeout', 'TimeoutError');
      }
      return base(input, init);
    };

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });

    const slow = report.repos.find((repo) => repo.fullName === 'acme/slow');
    assert.equal(slow?.reason, 'lockfile fetch failed: TimeoutError');
    assert.equal(report.summary.scanned, 1);
  });
});
