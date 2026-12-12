// REGRESSION-CANDIDATE: covers the scan flow from repo discovery to the report, tagged for human review
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { runScan } from '../lib/scan.mjs';
import { renderMarkdown, writeReport } from '../lib/report.mjs';
import { AuthError, RateLimitError } from '../lib/github.mjs';
import { DEFAULT_CHECKS } from '../lib/score.mjs';
import { OSV_API_BASE } from '../lib/osv.mjs';
import {
  HIGH_ADVISORY,
  V3_LOCKFILE_DIR,
  alwaysBlock,
  failingFetch,
  fakeGitHub,
  fakeOsv,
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

    const report = await runScan({ path: dir, fetch, osvFetch: fakeOsv().fetch, now: NOW });

    assert.equal(report.repos.length, 1);
    assert.equal(report.repos[0].fullName, `local:${dir}`);
    assert.equal(report.repos[0].archived, false);
    assert.equal(report.repos[0].status, 'scanned');
    assert.equal(report.repos[0].packages.length, 4);
  });

  it('lists a folder with no lockfile as skipped', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-scan-'));

    const report = await runScan({ path: dir, osvFetch: fakeOsv().fetch, now: NOW });

    assert.deepEqual(report.repos, [
      { fullName: `local:${dir}`, archived: false, status: 'skipped', reason: 'no package-lock.json', packages: [] },
    ]);
  });

  it('NFR-001 scores and reports 1,000 package versions in under 2 seconds', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-nfr001-'));
    const outDir = path.join(dir, 'out');
    await writeFile(path.join(dir, 'package-lock.json'), generateLockfile(1000), 'utf8');

    const started = performance.now();
    const report = await runScan({ path: dir, osvFetch: fakeOsv().fetch, now: NOW });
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

/**
 * Lists the calls that went to the OSV API.
 * @param {Array<{ url: URL, init: RequestInit | undefined }>} calls
 * @param {string} [osvApiBase]
 */
function osvCalls(calls, osvApiBase = OSV_API_BASE) {
  return calls.filter(({ url }) => url.origin === new URL(osvApiBase).origin);
}

/**
 * Finds one package entry in the first repo of a report.
 * @param {import('../lib/report.mjs').ScanReport} report
 * @param {string} name
 */
function packageNamed(report, name) {
  const pkg = report.repos[0].packages.find((entry) => entry.name === name);
  assert.ok(pkg, `no package entry named ${name}`);
  return pkg;
}

describe('req-007-advisory-reporting: runScan with the known-vulnerability check', () => {
  it('AC-1 keeps the full advisory object on the finding in the JSON report', async () => {
    const outDir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-ac1-'));
    const { fetch } = fakeGitHub({ 'acme/app': await readV3Lockfile() }, { osv: { 'a@1.4.0': [HIGH_ADVISORY] } });

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });
    const { jsonPath } = await writeReport(report, outDir);
    const json = JSON.parse(await readFile(jsonPath, 'utf8'));

    const pkg = json.repos[0].packages.find((/** @type {any} */ entry) => entry.name === 'a');
    assert.deepEqual(pkg.findings, [
      {
        checkId: 'known-vulnerability',
        severity: 'warn',
        points: 40,
        reason: 'GHSA-aaaa-bbbb-cccc high advisory. Fixed in 1.4.2.',
        advisory: {
          id: 'GHSA-aaaa-bbbb-cccc',
          aliases: ['CVE-2026-1234'],
          severity: 'HIGH',
          fixedIn: '1.4.2',
          url: 'https://osv.dev/vulnerability/GHSA-aaaa-bbbb-cccc',
        },
      },
    ]);
    assert.equal(pkg.decision, 'warn');
    const integrity = json.repos[0].packages.find((/** @type {any} */ entry) => entry.name === 'b').findings;
    assert.deepEqual(integrity.map((/** @type {any} */ finding) => 'advisory' in finding), [false]);
  });

  it('AC-2 names the advisory id and the fix version in the Markdown row', async () => {
    const { fetch } = fakeGitHub({ 'acme/app': await readV3Lockfile() }, { osv: { 'a@1.4.0': [HIGH_ADVISORY] } });

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });
    const markdown = renderMarkdown(report);

    const row = markdown.split('\n').find((line) => line.startsWith('| a |'));
    assert.ok(row, 'no Markdown row for package a');
    assert.match(row, /GHSA-aaaa-bbbb-cccc/);
    assert.match(row, /Fixed in 1\.4\.2/);
  });

  it('AC-3 decides the same as a scan without the check when OSV knows no advisory', async () => {
    const lockfile = await readV3Lockfile();
    const withCheck = fakeGitHub({ 'acme/app': lockfile });
    const withoutCheck = fakeGitHub({ 'acme/app': lockfile });

    const report = await runScan({ token: TOKEN, fetch: withCheck.fetch, apiBase: API_BASE, now: NOW });
    const baseline = await runScan({
      token: TOKEN,
      fetch: withoutCheck.fetch,
      apiBase: API_BASE,
      now: NOW,
      checks: DEFAULT_CHECKS,
    });

    assert.equal(osvCalls(withCheck.calls).length, 1);
    const decisions = (/** @type {typeof report} */ scan) =>
      scan.repos[0].packages.map(({ name, version, decision }) => ({ name, version, decision }));
    assert.deepEqual(decisions(report), decisions(baseline));
    assert.deepEqual(report.summary, baseline.summary);
  });

  it('gives each package version a warn finding and finishes the scan when OSV answers 500', async () => {
    const { fetch: base } = fakeGitHub({ 'acme/app': await readV3Lockfile() });
    /** @type {typeof globalThis.fetch} */
    const fetch = async (input, init) =>
      String(input).startsWith(OSV_API_BASE) ? new Response('{}', { status: 500 }) : base(input, init);

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });

    assert.equal(report.repos[0].status, 'scanned');
    assert.equal(report.repos[0].packages.length, 4);
    for (const pkg of report.repos[0].packages) {
      const finding = pkg.findings.find((entry) => entry.checkId === 'known-vulnerability');
      assert.equal(finding?.severity, 'warn', pkg.name);
      assert.match(finding?.reason ?? '', /^vulnerability data unavailable: .*500/);
      assert.equal(pkg.decision, 'warn');
    }
    assert.deepEqual(report.summary, { repos: 1, scanned: 1, skipped: 0, allow: 0, warn: 4, block: 0 });
  });

  it('shares one OSV client across repos, so a package version is looked up once per run', async () => {
    const lockfile = await readV3Lockfile();
    const { fetch, calls } = fakeGitHub(
      { 'acme/app': lockfile, 'acme/tools': lockfile },
      { osv: { 'a@1.4.0': [HIGH_ADVISORY] } },
    );

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });

    const paths = osvCalls(calls).map(({ url }) => url.pathname);
    assert.deepEqual(paths, ['/v1/querybatch', '/v1/vulns/GHSA-aaaa-bbbb-cccc']);
    for (const repo of report.repos) {
      const pkg = repo.packages.find((entry) => entry.name === 'a');
      assert.equal(pkg?.findings[0]?.advisory?.id, 'GHSA-aaaa-bbbb-cccc', repo.fullName);
    }
  });

  it('sends OSV requests to osvApiBase through osvFetch and never through the GitHub fetch', async () => {
    const osvApiBase = 'https://osv.example.test';
    const github = fakeGitHub({ 'acme/app': await readV3Lockfile() });
    const osv = fakeOsv({ osv: { 'a@1.4.0': [HIGH_ADVISORY] }, osvApiBase });

    const report = await runScan({
      token: TOKEN,
      fetch: github.fetch,
      apiBase: API_BASE,
      osvFetch: osv.fetch,
      osvApiBase,
      now: NOW,
    });

    assert.deepEqual(
      github.calls.map(({ url }) => url.origin),
      [API_BASE, API_BASE],
    );
    assert.equal(osv.calls.length, 2);
    assert.equal(packageNamed(report, 'a').findings[0]?.advisory?.fixedIn, '1.4.2');
  });

  it('NFR-006 scores 1,000 package versions with a fake OSV in under 2 seconds', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-nfr006-'));
    await writeFile(path.join(dir, 'package-lock.json'), generateLockfile(1000), 'utf8');
    /** @type {Record<string, object[]>} */
    const advisories = {};
    for (let i = 0; i < 1000; i += 10) {
      advisories[`pkg-${i}@1.0.${i}`] = [{ ...HIGH_ADVISORY, id: `GHSA-nfr6-0000-${String(i).padStart(4, '0')}` }];
    }
    const osv = fakeOsv({ osv: advisories });

    const started = performance.now();
    const report = await runScan({ path: dir, osvFetch: osv.fetch, now: NOW });
    const elapsed = performance.now() - started;

    assert.equal(report.repos[0].packages.length, 1000);
    const flagged = report.repos[0].packages.filter((pkg) =>
      pkg.findings.some((finding) => finding.checkId === 'known-vulnerability'),
    );
    assert.equal(flagged.length, 100);
    assert.equal(osv.calls.length, 101);
    assert.ok(elapsed < 2000, `scan took ${elapsed.toFixed(0)} ms`);
  });

  it('NFR-007 sends no OSV request that holds the GitHub token or an Authorization header', async () => {
    const lockfile = await readV3Lockfile();
    const { fetch, calls } = fakeGitHub(
      { 'acme/app': lockfile, 'acme/tools': lockfile },
      { osv: { 'a@1.4.0': [HIGH_ADVISORY] } },
    );

    await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });

    const requests = osvCalls(calls);
    assert.ok(requests.length > 0, 'the scan sent no OSV request');
    for (const { url, init } of requests) {
      const headers = new Headers(init?.headers);
      assert.equal(headers.has('authorization'), false, url.pathname);
      for (const [, value] of headers) assert.ok(!value.includes(TOKEN), url.pathname);
      assert.ok(!url.href.includes(TOKEN), url.pathname);
      assert.ok(!String(init?.body ?? '').includes(TOKEN), url.pathname);
    }
  });
});
