// REGRESSION-CANDIDATE: covers the scan flow from repo discovery to the report, tagged for human review
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, truncate, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { runScan } from '../lib/scan.mjs';
import { renderMarkdown, writeReport } from '../lib/report.mjs';
import { AuthError, RateLimitError } from '../lib/github.mjs';
import { DEFAULT_CHECKS } from '../lib/score.mjs';
import { MAX_LOCKFILE_CHARS } from '../lib/lockfile.mjs';
import { OSV_API_BASE } from '../lib/osv.mjs';
import { EPSS_API_BASE } from '../lib/epss.mjs';
import { KEV_URL } from '../lib/kev.mjs';
import {
  HIGH_ADVISORY,
  V3_LOCKFILE_DIR,
  alwaysBlock,
  failingFetch,
  fakeGitHub,
  fakeOsv,
  generateLockfile,
  readV3Lockfile,
  registryFor,
  SIGSTORE_LOCKFILE,
  SIGSTORE_TREE,
  withSigstoreSource,
  packTarball,
  sriOf,
  withTarballs,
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
      reason: 'no lockfile',
      lockfiles: [],
      packages: [],
    });
    const app = report.repos.find((repo) => repo.fullName === 'acme/app');
    assert.equal(app?.status, 'scanned');
    assert.equal(app?.packages.length, 4);
    assert.deepEqual(report.summary, { repos: 2, scanned: 1, skipped: 1, allow: 3, warn: 1, block: 0, unreadLockfiles: 0 });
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
      ecosystem: 'npm',
      lockfile: 'package-lock.json',
      direct: false,
      dev: false,
      depth: 2,
      license: null,
      integrity: null,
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
      { fullName: `local:${dir}`, archived: false, status: 'skipped', reason: 'no lockfile', lockfiles: [], packages: [] },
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
    // The fixture declares no licence for a, so the licence check adds its own finding.
    assert.deepEqual(pkg.findings.filter((/** @type {any} */ f) => f.checkId !== 'licence'), [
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
          cves: ['CVE-2026-1234'],
          epss: null,
          kev: false,
          breakingFix: false,
        },
      },
    ]);
    assert.equal(pkg.decision, 'warn');
    const integrity = json.repos[0].packages.find((/** @type {any} */ entry) => entry.name === 'b').findings
      .filter((/** @type {any} */ f) => f.checkId !== 'licence');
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
    assert.deepEqual(report.summary, { repos: 1, scanned: 1, skipped: 0, allow: 0, warn: 4, block: 0, unreadLockfiles: 0 });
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

    // The repo list, the tree, the lockfile, and the archive request for the imports.
    assert.deepEqual(
      github.calls.map(({ url }) => url.origin),
      [API_BASE, API_BASE, API_BASE, API_BASE],
    );
    // Two OSV calls, one EPSS call, and one KEV download, beside the registry calls.
    assert.equal(osv.calls.length - registryCalls(osv.calls).length - popularCalls(osv.calls).length, 4);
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
    // 101 OSV calls, one EPSS call, and one KEV download, beside the registry calls.
    assert.equal(osv.calls.length - registryCalls(osv.calls).length - popularCalls(osv.calls).length, 103);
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

/**
 * Lists the calls that went to the EPSS API.
 * @param {Array<{ url: URL, init: RequestInit | undefined }>} calls
 * @param {string} [epssApiBase]
 */
function epssCalls(calls, epssApiBase = EPSS_API_BASE) {
  return calls.filter(({ url }) => url.origin === new URL(epssApiBase).origin && url.pathname === '/data/v1/epss');
}

/**
 * Lists the calls that went to the KEV file.
 * @param {Array<{ url: URL, init: RequestInit | undefined }>} calls
 * @param {string} [kevUrl]
 */
function kevCalls(calls, kevUrl = KEV_URL) {
  return calls.filter(({ url }) => url.href === new URL(kevUrl).href);
}

const EXPLOITED_FEEDS = {
  osv: { 'a@1.4.0': [HIGH_ADVISORY] },
  epss: { 'CVE-2026-1234': { score: 0.9, percentile: 0.99 } },
  kev: ['CVE-2026-1234'],
};

describe('req-010-exploit-reporting: runScan with the EPSS and KEV feeds', () => {
  it('AC-1 keeps the CVEs, EPSS score, KEV flag, and breaking fix flag on the finding in the JSON report', async () => {
    const outDir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-req010-ac1-'));
    const { fetch } = fakeGitHub({ 'acme/app': await readV3Lockfile() }, EXPLOITED_FEEDS);

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });
    const { jsonPath } = await writeReport(report, outDir);
    const json = JSON.parse(await readFile(jsonPath, 'utf8'));

    const pkg = json.repos[0].packages.find((/** @type {any} */ entry) => entry.name === 'a');
    const [finding] = pkg.findings;
    assert.equal(finding.checkId, 'known-vulnerability');
    assert.equal(finding.severity, 'block');
    assert.deepEqual(finding.advisory, {
      id: 'GHSA-aaaa-bbbb-cccc',
      aliases: ['CVE-2026-1234'],
      severity: 'HIGH',
      fixedIn: '1.4.2',
      url: 'https://osv.dev/vulnerability/GHSA-aaaa-bbbb-cccc',
      cves: ['CVE-2026-1234'],
      epss: { score: 0.9, percentile: 0.99 },
      kev: true,
      breakingFix: false,
    });
    assert.equal(pkg.decision, 'block');
  });

  it('AC-2 names KEV and the EPSS score in the Markdown row', async () => {
    const { fetch } = fakeGitHub({ 'acme/app': await readV3Lockfile() }, EXPLOITED_FEEDS);

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });
    const markdown = renderMarkdown(report);

    const row = markdown.split('\n').find((line) => line.startsWith('| a |'));
    assert.ok(row, 'no Markdown row for package a');
    assert.match(row, /KEV/);
    assert.match(row, /EPSS 0\.90/);
  });

  it('AC-3 downloads KEV once and asks EPSS once for two repos with advisories', async () => {
    const lockfile = await readV3Lockfile();
    const { fetch, calls } = fakeGitHub({ 'acme/app': lockfile, 'acme/tools': lockfile }, EXPLOITED_FEEDS);

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });

    assert.equal(kevCalls(calls).length, 1);
    assert.equal(epssCalls(calls).length, 1);
    assert.equal(epssCalls(calls)[0].url.searchParams.get('cve'), 'CVE-2026-1234');
    for (const repo of report.repos) {
      const pkg = repo.packages.find((entry) => entry.name === 'a');
      assert.equal(pkg?.findings[0]?.advisory?.kev, true, repo.fullName);
    }
  });

  it('sends no EPSS or KEV request when the scan finds no advisory', async () => {
    const { fetch, calls } = fakeGitHub({ 'acme/app': await readV3Lockfile() });

    await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });

    assert.deepEqual(
      calls.filter((call) => !registryCalls([call]).length && !popularCalls([call]).length).map(({ url }) => url.origin),
      [API_BASE, API_BASE, API_BASE, API_BASE, OSV_API_BASE],
    );
  });

  it('sends EPSS and KEV requests to epssApiBase and kevUrl through osvFetch, never the GitHub fetch', async () => {
    const epssApiBase = 'https://epss.example.test';
    const kevUrl = 'https://kev.example.test/catalogue.json';
    const github = fakeGitHub({ 'acme/app': await readV3Lockfile() });
    const feeds = fakeOsv({ ...EXPLOITED_FEEDS, epssApiBase, kevUrl });

    const report = await runScan({
      token: TOKEN,
      fetch: github.fetch,
      apiBase: API_BASE,
      osvFetch: feeds.fetch,
      epssApiBase,
      kevUrl,
      now: NOW,
    });

    assert.deepEqual(
      github.calls.map(({ url }) => url.origin),
      [API_BASE, API_BASE, API_BASE, API_BASE],
    );
    assert.equal(epssCalls(feeds.calls, epssApiBase).length, 1);
    assert.equal(kevCalls(feeds.calls, kevUrl).length, 1);
    const { advisory } = packageNamed(report, 'a').findings[0] ?? {};
    assert.equal(advisory?.kev, true);
    assert.deepEqual(advisory?.epss, { score: 0.9, percentile: 0.99 });
  });

  it('NFR-010 scores 1,000 package versions with fake OSV, EPSS, and KEV feeds in under 2 seconds', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-nfr010-'));
    await writeFile(path.join(dir, 'package-lock.json'), generateLockfile(1000), 'utf8');
    /** @type {Record<string, object[]>} */
    const advisories = {};
    /** @type {Record<string, { score: number, percentile: number }>} */
    const scores = {};
    /** @type {string[]} */
    const kev = [];
    for (let i = 0; i < 1000; i += 10) {
      const cve = `CVE-2026-${String(10000 + i)}`;
      const id = `GHSA-nfr10-0000-${String(i).padStart(4, '0')}`;
      advisories[`pkg-${i}@1.0.${i}`] = [{ ...HIGH_ADVISORY, id, aliases: [cve] }];
      scores[cve] = { score: 0.2, percentile: 0.8 };
      if (i % 100 === 0) kev.push(cve);
    }
    const feeds = fakeOsv({ osv: advisories, epss: scores, kev });

    const started = performance.now();
    const report = await runScan({ path: dir, osvFetch: feeds.fetch, now: NOW });
    const elapsed = performance.now() - started;

    assert.equal(report.repos[0].packages.length, 1000);
    const flagged = report.repos[0].packages.filter((pkg) =>
      pkg.findings.some((finding) => finding.advisory?.epss?.score === 0.2),
    );
    assert.equal(flagged.length, 100);
    const listed = report.repos[0].packages.filter((pkg) => pkg.findings.some((finding) => finding.advisory?.kev));
    assert.equal(listed.length, 10);
    // 100 unique CVEs fill one EPSS batch.
    assert.equal(epssCalls(feeds.calls).length, 1);
    assert.equal(kevCalls(feeds.calls).length, 1);
    assert.ok(elapsed < 2000, `scan took ${elapsed.toFixed(0)} ms`);
  });

  it('NFR-011 sends no EPSS or KEV request that holds the GitHub token or an Authorization header', async () => {
    const lockfile = await readV3Lockfile();
    const { fetch, calls } = fakeGitHub({ 'acme/app': lockfile, 'acme/tools': lockfile }, EXPLOITED_FEEDS);

    await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });

    const requests = [...epssCalls(calls), ...kevCalls(calls)];
    assert.equal(requests.length, 2, 'the scan did not send one EPSS and one KEV request');
    for (const { url, init } of requests) {
      const headers = new Headers(init?.headers);
      assert.equal(headers.has('authorization'), false, url.href);
      for (const [, value] of headers) assert.ok(!value.includes(TOKEN), url.href);
      assert.ok(!url.href.includes(TOKEN), url.href);
      assert.ok(!String(init?.body ?? '').includes(TOKEN), url.href);
    }
  });
});

const NOT_A_FILE = 'package-lock.json is not a file';
const TOO_LARGE = `lockfile is larger than ${MAX_LOCKFILE_CHARS} bytes`;

/**
 * Makes an empty temp folder for one local scan.
 * @param {string} label
 */
function tempDir(label) {
  return mkdtemp(path.join(os.tmpdir(), `dependency-check-${label}-`));
}

/** Tells whether the host has mkfifo. */
function hasMkfifo() {
  try {
    execFileSync('mkfifo', ['--version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

/**
 * Builds the skipped entry a local scan lists for a folder. A root lockfile the scan
 * found but could not read also lists its skipped lockfile entry.
 * @param {string} dir
 * @param {string} reason
 */
function skippedLocal(dir, reason) {
  const lockfiles = reason === 'no lockfile' ? [] : [{ path: 'package-lock.json', ecosystem: 'npm', status: 'skipped', reason }];
  return { fullName: `local:${dir}`, archived: false, status: 'skipped', reason, lockfiles, packages: [] };
}

describe('req-012-safe-lockfile-reads: AC-1 odd local files', () => {
  it('lists a folder whose package-lock.json is a directory as skipped', async () => {
    const dir = await tempDir('isdir');
    await mkdir(path.join(dir, 'package-lock.json'));

    const report = await runScan({ path: dir, osvFetch: fakeOsv().fetch, now: NOW });

    assert.deepEqual(report.repos, [skippedLocal(dir, NOT_A_FILE)]);
  });

  it('lists a folder whose package-lock.json is a FIFO as skipped without a hang', { skip: !hasMkfifo() && 'mkfifo is missing', timeout: 5000 }, async () => {
    const dir = await tempDir('fifo');
    execFileSync('mkfifo', [path.join(dir, 'package-lock.json')]);

    const report = await runScan({ path: dir, osvFetch: fakeOsv().fetch, now: NOW });

    assert.deepEqual(report.repos, [skippedLocal(dir, NOT_A_FILE)]);
  });

  it('still lists a folder with no lockfile as no lockfile', async () => {
    const dir = await tempDir('missing');

    const report = await runScan({ path: dir, osvFetch: fakeOsv().fetch, now: NOW });

    assert.deepEqual(report.repos, [skippedLocal(dir, 'no lockfile')]);
  });

  it('still scans a normal local lockfile', async () => {
    const dir = await tempDir('normal');
    await writeFile(path.join(dir, 'package-lock.json'), await readV3Lockfile(), 'utf8');

    const report = await runScan({ path: dir, osvFetch: fakeOsv().fetch, now: NOW });

    assert.equal(report.repos[0].status, 'scanned');
    assert.equal(report.repos[0].packages.length, 4);
  });
});

describe('req-012-safe-lockfile-reads: AC-2 oversized files', () => {
  it('lists a local lockfile over the cap as skipped before any read', async () => {
    const dir = await tempDir('big');
    const file = path.join(dir, 'package-lock.json');
    await writeFile(file, '');
    // A sparse file reaches the size without using disk.
    await truncate(file, MAX_LOCKFILE_CHARS + 1);

    const report = await runScan({ path: dir, osvFetch: fakeOsv().fetch, now: NOW });

    assert.deepEqual(report.repos, [skippedLocal(dir, TOO_LARGE)]);
  });

  it('lists a GitHub lockfile over the cap as skipped, scans the rest, and keeps the token out', async () => {
    const { fetch: base } = fakeGitHub({ 'acme/big': '{}', 'acme/app': await readV3Lockfile() });
    /** @type {typeof globalThis.fetch} */
    const fetch = async (input, init) =>
      String(input).includes('/repos/acme/big/contents/')
        ? new Response('{}', { status: 200, headers: { 'content-length': String(MAX_LOCKFILE_CHARS + 1) } })
        : base(input, init);
    /** @type {string[]} */
    const lines = [];

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW, log: (line) => lines.push(line) });

    const big = report.repos.find((repo) => repo.fullName === 'acme/big');
    assert.deepEqual(big, {
      fullName: 'acme/big',
      archived: false,
      status: 'skipped',
      reason: TOO_LARGE,
      lockfiles: [{ path: 'package-lock.json', ecosystem: 'npm', status: 'skipped', reason: TOO_LARGE }],
      packages: [],
    });
    assert.equal(report.summary.scanned, 1);
    assert.ok(lines.every((line) => !line.includes(TOKEN)));
    assert.ok(!JSON.stringify(report).includes(TOKEN));
  });
});

describe('req-014-github-failure-paths: round 2 fixes', () => {
  it('G-1 stops the scan on a 429 on a lockfile', async () => {
    const { fetch: base, calls } = fakeGitHub({ 'acme/a': '{}', 'acme/b': '{}', 'acme/c': '{}' });
    /** @type {typeof globalThis.fetch} */
    const fetch = async (input, init) =>
      String(input).includes('/contents/')
        ? new Response('{}', { status: 429, headers: { 'retry-after': '60' } })
        : base(input, init);

    await assert.rejects(runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW }), (err) => {
      assert.ok(err instanceof RateLimitError);
      assert.equal(typeof err.resetAt, 'string');
      return true;
    });
    // The fake records the repo list and the tree. The lockfile call that hit the limit never reaches it.
    assert.equal(calls.length, 2);
  });

  it('G-2 stops the scan with a null reset on a lockfile rate limit with an out of range reset', async () => {
    const { fetch: base } = fakeGitHub({ 'acme/a': '{}', 'acme/b': '{}' });
    /** @type {typeof globalThis.fetch} */
    const fetch = async (input, init) =>
      String(input).includes('/contents/')
        ? new Response('{}', { status: 403, headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1e20' } })
        : base(input, init);

    await assert.rejects(runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW }), (err) => {
      assert.ok(err instanceof RateLimitError);
      assert.equal(err.resetAt, null);
      return true;
    });
  });

  it('G-5/G-6 reports only valid repos with a boolean archived flag', async () => {
    const lockfile = await readV3Lockfile();
    /** @type {typeof globalThis.fetch} */
    const fetch = async (input) => {
      const url = new URL(String(input));
      if (url.pathname === '/user/repos') {
        const repo = (name, extra = {}) => ({
          full_name: `acme/${name}`, name, owner: { login: 'acme' }, default_branch: 'main', private: false, ...extra,
        });
        return Response.json([null, repo('x', { full_name: undefined }), repo('a', { archived: 'yes' }), repo('b', { default_branch: null })]);
      }
      if (url.pathname.includes('/git/trees/')) return Response.json({ tree: [{ path: 'package-lock.json', type: 'blob' }], truncated: false });
      return new Response(lockfile, { status: 200 });
    };

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW, checks: [] });

    assert.deepEqual(report.repos.map((r) => [r.fullName, r.archived, r.status]), [
      ['acme/a', false, 'scanned'],
      ['acme/b', false, 'scanned'],
    ]);
  });
});

describe('req-014-github-failure-paths: regression', () => {
  it('skips a repo whose lockfile fetch returns 500 and scans the rest', async () => {
    const { fetch: base } = fakeGitHub({ 'acme/a': await readV3Lockfile(), 'acme/b': await readV3Lockfile() });
    /** @type {typeof globalThis.fetch} */
    const fetch = async (input, init) =>
      String(input).includes('/repos/acme/a/') ? new Response('{}', { status: 500 }) : base(input, init);

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW, checks: [] });

    assert.equal(report.repos.find((r) => r.fullName === 'acme/a')?.reason, 'GitHub error 500');
    assert.equal(report.summary.scanned, 1);
  });

  it('reports no repos for an empty repo list', async () => {
    const { fetch } = fakeGitHub({});

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW, checks: [] });

    assert.deepEqual(report.repos, []);
  });
});

/** A lockfile with a registry, git, file:, bundled, and bad-integrity entry. */
const MIXED_SOURCES_LOCKFILE = JSON.stringify({
  lockfileVersion: 3,
  packages: {
    '': { dependencies: { reg: '1', g: 'x', f: 'file:../f', bad: '1' } },
    'node_modules/reg': { version: '1.0.0', integrity: 'sha512-abc', resolved: 'https://registry.npmjs.org/reg/-/reg-1.0.0.tgz' },
    'node_modules/g': { version: '2.0.0', resolved: 'git+ssh://git@github.com/x/g.git#abc' },
    'node_modules/f': { version: '1.0.0', resolved: 'file:../f' },
    'node_modules/reg/node_modules/bun': { version: '1.0.0', inBundle: true },
    'node_modules/bad': { version: '1.0.0', integrity: 'garbage', resolved: 'https://registry.npmjs.org/bad/-/bad-1.0.0.tgz' },
  },
});

/** Writes the mixed-source lockfile into a new temp folder. */
async function mixedSourcesDir() {
  const dir = await tempDir('mixed');
  await writeFile(path.join(dir, 'package-lock.json'), MIXED_SOURCES_LOCKFILE, 'utf8');
  return dir;
}

describe('req-017-score-rules: round 3 fixes', () => {
  for (const warnThreshold of [null, 0, NaN, '20', 'abc', -5, 101, 1000, 2.5, Infinity]) {
    it(`S-2 AC-3 raises RangeError for warnThreshold ${String(warnThreshold)}`, async () => {
      const dir = await mixedSourcesDir();
      await assert.rejects(
        runScan({ path: dir, checks: [], now: NOW, warnThreshold: /** @type {any} */ (warnThreshold) }),
        RangeError,
      );
    });
  }

  it('S-2 uses the default threshold when warnThreshold is undefined', async () => {
    const dir = await mixedSourcesDir();
    const report = await runScan({ path: dir, checks: [], now: NOW, warnThreshold: undefined });
    assert.equal(report.policy.warnThreshold, 20);
  });

  it('S-3 AC-2 a check that throws on one package warns that package and the scan goes on', async () => {
    const dir = await mixedSourcesDir();
    const check = {
      id: 'flaky',
      run(/** @type {{ name: string }} */ pkg) {
        if (pkg.name === 'g') throw new Error('run boom');
        return [];
      },
    };
    const report = await runScan({ path: dir, checks: [check], now: NOW });
    const g = report.repos[0].packages.find((p) => p.name === 'g');
    assert.deepEqual(g?.findings, [{ checkId: 'flaky', severity: 'warn', points: 20, reason: 'check flaky failed: Error' }]);
    assert.equal(g?.decision, 'warn');
    assert.equal(report.repos[0].packages.filter((p) => p.findings.length > 0).length, 1);
  });

  it('S-3 AC-2 a check whose prepare throws warns every package and other checks still run', async () => {
    const dir = await mixedSourcesDir();
    let otherRuns = 0;
    const broken = { id: 'broken', prepare() { throw new TypeError('prep boom'); }, run: () => [] };
    const other = { id: 'other', run: () => { otherRuns += 1; return []; } };
    const report = await runScan({ path: dir, checks: [broken, other], now: NOW });
    const { packages } = report.repos[0];
    assert.equal(packages.length, 5);
    assert.equal(otherRuns, 5);
    for (const pkg of packages) {
      assert.deepEqual(pkg.findings, [{ checkId: 'broken', severity: 'warn', points: 20, reason: 'check broken failed: TypeError' }]);
    }
    assert.equal(report.summary.warn, 5);
  });

  it('S-3 a check that returns null warns and the scan goes on', async () => {
    const dir = await mixedSourcesDir();
    const report = await runScan({ path: dir, checks: [{ id: 'nul', run: () => null }], now: NOW });
    assert.equal(report.summary.warn, 5);
  });

  it('S-4 AC-3 gives git, file: and bundled entries info and bad integrity warn', async () => {
    const dir = await mixedSourcesDir();
    const report = await runScan({ path: dir, checks: DEFAULT_CHECKS, now: NOW });
    const byName = Object.fromEntries(report.repos[0].packages.map((p) => [p.name, p]));
    for (const name of ['g', 'f']) {
      assert.equal(byName[name].findings[0].severity, 'info', name);
      assert.equal(byName[name].findings[0].points, 0, name);
      assert.equal(byName[name].decision, 'allow', name);
    }
    assert.equal(byName.bad.findings[0].severity, 'warn');
    assert.equal(byName.bad.decision, 'warn');
    assert.deepEqual(byName.reg.findings, []);
  });

  it('S-1 keeps a NaN-point score a number in the report', async () => {
    const dir = await mixedSourcesDir();
    const nan = { id: 'n', run: () => [{ checkId: 'n', severity: 'warn', points: NaN, reason: 'r' }] };
    const report = await runScan({ path: dir, checks: [nan], now: NOW });
    assert.equal(report.repos[0].packages[0].score, 0);
  });
});

describe('req-017-score-rules: regression', () => {
  it('summary counts match the package decisions', async () => {
    const dir = await mixedSourcesDir();
    const report = await runScan({ path: dir, checks: DEFAULT_CHECKS, now: NOW });
    const counts = { allow: 0, warn: 0, block: 0 };
    for (const pkg of report.repos[0].packages) counts[pkg.decision] += 1;
    assert.equal(report.summary.allow, counts.allow);
    assert.equal(report.summary.warn, counts.warn);
    assert.equal(report.summary.block, counts.block);
  });

  it('accepts warnThreshold 1 and 100', async () => {
    const dir = await mixedSourcesDir();
    for (const warnThreshold of [1, 100]) {
      const report = await runScan({ path: dir, checks: [], now: NOW, warnThreshold });
      assert.equal(report.policy.warnThreshold, warnThreshold);
    }
  });
});

describe('req-020-cli-exit-rules: round 4 fixes', () => {
  it('AC-2 rejects a missing --path folder and names it', async () => {
    const dir = path.join(await tempDir('gone'), 'nope');

    await assert.rejects(runScan({ path: dir, checks: [], now: NOW }), {
      message: `--path folder not found: ${dir}`,
    });
  });

  it('AC-2 rejects an empty --path as missing', async () => {
    await assert.rejects(runScan({ path: '', checks: [], now: NOW }), { message: '--path folder not found: ' });
  });

  it('AC-2 rejects a --path that names a file', async () => {
    const dir = await tempDir('file');
    const file = path.join(dir, 'package-lock.json');
    await writeFile(file, await readV3Lockfile(), 'utf8');

    await assert.rejects(runScan({ path: file, checks: [], now: NOW }), {
      message: `--path is not a folder: ${file}`,
    });
  });

  it('AC-2 checks the folder before any fetch', async () => {
    let calls = 0;
    const fetch = async () => {
      calls += 1;
      return new Response('{}', { status: 500 });
    };
    const dir = path.join(await tempDir('gone-fetch'), 'nope');

    await assert.rejects(runScan({ path: dir, fetch, osvFetch: fetch, now: NOW }), /--path folder not found/);
    assert.equal(calls, 0);
  });
});

/**
 * Wraps fakeGitHub so the lockfile of `limited` answers 429.
 * @param {Record<string, string | null>} lockfiles
 * @param {string} limited
 * @param {object} [options]
 */
function rateLimitedOn(lockfiles, limited, options) {
  const { fetch: base } = fakeGitHub(lockfiles, options);
  /** @type {typeof globalThis.fetch} */
  return async (input, init) =>
    String(input).includes(`/repos/${limited}/contents/`)
      ? new Response('{}', { status: 429, headers: { 'retry-after': '60' } })
      : base(input, init);
}

describe('req-021-partial-results: round 5 fixes', () => {
  it('AC-1 attaches the partial report with the block found before the rate limit', async () => {
    const lockfile = await readV3Lockfile();
    const fetch = rateLimitedOn({ 'o/a': lockfile, 'o/b': lockfile, 'o/c': lockfile }, 'o/b');

    await assert.rejects(runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW, checks: [alwaysBlock] }), (err) => {
      assert.ok(err instanceof RateLimitError);
      assert.deepEqual(err.partialReport.repos.map((repo) => repo.fullName), ['o/a']);
      assert.equal(err.partialReport.summary.block, 4);
      assert.equal(err.partialReport.generatedAt, '2026-12-12T10:00:00.000Z');
      return true;
    });
  });

  it('AC-2 attaches a partial report with 2 clean repos', async () => {
    const lockfile = await readV3Lockfile();
    const fetch = rateLimitedOn({ 'o/a': lockfile, 'o/b': lockfile, 'o/c': lockfile }, 'o/c');

    await assert.rejects(runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW, checks: [] }), (err) => {
      assert.ok(err instanceof RateLimitError);
      assert.equal(err.partialReport.summary.repos, 2);
      assert.equal(err.partialReport.summary.block, 0);
      return true;
    });
  });

  it('attaches no partial report when the first lockfile hits the rate limit', async () => {
    const fetch = rateLimitedOn({ 'o/a': '{}', 'o/b': '{}' }, 'o/a');

    await assert.rejects(runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW }), (err) => {
      assert.ok(err instanceof RateLimitError);
      assert.equal(err.partialReport, undefined);
      return true;
    });
  });

  it('attaches no partial report on a rate limit on the repo list', async () => {
    const fetch = failingFetch(429, { 'retry-after': '60' });

    await assert.rejects(runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW }), (err) => {
      assert.ok(err instanceof RateLimitError);
      assert.equal(err.partialReport, undefined);
      return true;
    });
  });

  it('AC-3 skips a local lockfile that is a link to itself with the error code', async () => {
    const { symlink } = await import('node:fs/promises');
    const dir = await tempDir('eloop');
    await symlink('package-lock.json', path.join(dir, 'package-lock.json'));

    const report = await runScan({ path: dir, osvFetch: fakeOsv().fetch, now: NOW });

    assert.deepEqual(report.repos, [skippedLocal(dir, 'package-lock.json could not be opened (ELOOP)')]);
  });
});

describe('req-021-partial-results: improve cycle 1 fixes', () => {
  it('skips the repo only for an open error that a retry cannot fix', async () => {
    const scan = await import('../lib/scan.mjs');
    assert.equal(typeof scan.openFailureReason, 'function');
    for (const code of ['ELOOP', 'EACCES', 'EPERM', 'ENAMETOOLONG', 'ENOTDIR']) {
      assert.equal(scan.openFailureReason(code), `package-lock.json could not be opened (${code})`);
    }
    for (const code of ['EMFILE', 'ENFILE', 'EAGAIN', 'EIO', undefined]) {
      assert.equal(scan.openFailureReason(code), null, String(code));
    }
  });
});

/**
 * Lists the calls that went to the popular names list.
 * @param {Array<{ url: URL, init: RequestInit | undefined }>} calls
 */
function popularCalls(calls) {
  return calls.filter(({ url }) => url.hostname === 'raw.githubusercontent.com' && url.pathname.endsWith('/lib/top.js'));
}

/**
 * Lists the calls that went to the npm registry.
 * @param {Array<{ url: URL, init: RequestInit | undefined }>} calls
 * @param {string} [registryUrl]
 */
function registryCalls(calls, registryUrl = 'https://registry.npmjs.org') {
  return calls.filter(({ url }) => url.origin === new URL(registryUrl).origin);
}

/**
 * Finds the registry-identity findings of one package version.
 * @param {any} pkg
 */
function identityOf(pkg) {
  return pkg.findings.filter((/** @type {any} */ finding) => finding.checkId === 'registry-identity');
}

describe('REQ-028 registry wiring: runScan with the registry-identity check', () => {
  it('AC-1 sends registry requests through osvFetch with no Authorization header, never the GitHub fetch', async () => {
    const lockfile = await readV3Lockfile();
    const github = fakeGitHub({ 'acme/app': lockfile });
    const feeds = fakeOsv({ registry: registryFor([lockfile]) });

    const report = await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, osvFetch: feeds.fetch, now: NOW });

    assert.deepEqual(
      github.calls.map(({ url }) => url.origin),
      [API_BASE, API_BASE, API_BASE, API_BASE],
    );
    const calls = registryCalls(feeds.calls);
    assert.deepEqual(calls.map(({ url }) => url.pathname).sort(), ['/@acme%2Fwidgets', '/a', '/b', '/test-runner']);
    for (const { init } of calls) {
      const headers = new Headers(init?.headers);
      assert.equal(headers.get('authorization'), null);
    }
    for (const pkg of report.repos[0].packages) assert.deepEqual(identityOf(pkg), [], pkg.name);
  });

  it('AC-1 sends registry requests to registryUrl', async () => {
    const lockfile = await readV3Lockfile();
    const registryUrl = 'https://npm.example.test';
    const feeds = fakeOsv({ registry: registryFor([lockfile]), registryUrl });

    await runScan({ path: fileURLToPath(V3_LOCKFILE_DIR), osvFetch: feeds.fetch, registryUrl, now: NOW });

    assert.equal(registryCalls(feeds.calls, registryUrl).length, 4);
    assert.equal(registryCalls(feeds.calls).length, 0);
  });

  it('AC-1 asks for each name once per run across repos', async () => {
    const lockfile = await readV3Lockfile();
    const github = fakeGitHub({ 'acme/app': lockfile, 'acme/tools': lockfile });

    await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, now: NOW });

    assert.equal(registryCalls(github.calls).length, 4);
  });

  it('AC-2 keeps at most 8 registry calls in flight', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-req028-'));
    const lockfile = generateLockfile(20);
    await writeFile(path.join(dir, 'package-lock.json'), lockfile, 'utf8');
    const feeds = fakeOsv({ registry: registryFor([lockfile]) });
    let inFlight = 0;
    let peak = 0;
    /** @type {typeof globalThis.fetch} */
    const osvFetch = async (input, init) => {
      if (new URL(String(input)).origin !== 'https://registry.npmjs.org') return feeds.fetch(input, init);
      inFlight += 1;
      peak = Math.max(peak, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 5));
      inFlight -= 1;
      return feeds.fetch(input, init);
    };

    await runScan({ path: dir, osvFetch, now: NOW });

    assert.equal(registryCalls(feeds.calls).length, 20);
    assert.equal(peak, 8);
  });

  it('AC-3 skips git and other-host entries with an info finding and no registry request', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-req028-'));
    const lockfile = JSON.stringify({
      name: 'app',
      lockfileVersion: 3,
      packages: {
        '': { name: 'app', dependencies: { g: '*', priv: '*' } },
        'node_modules/g': { version: '1.0.0', resolved: 'git+ssh://git@github.com/o/g.git#abc' },
        'node_modules/priv': {
          version: '1.0.0',
          resolved: 'https://npm.example.com/priv/-/priv-1.0.0.tgz',
          integrity: 'sha512-cHJpdg==',
        },
      },
    });
    await writeFile(path.join(dir, 'package-lock.json'), lockfile, 'utf8');
    const feeds = fakeOsv();

    // Public lookup off: the name traps check sends no request for a private name (ADR-0016).
    const report = await runScan({ path: dir, osvFetch: feeds.fetch, now: NOW, publicLookup: false });

    assert.equal(registryCalls(feeds.calls).length, 0);
    for (const name of ['g', 'priv']) {
      const [finding, ...rest] = identityOf(packageNamed(report, name));
      assert.equal(rest.length, 0, name);
      assert.equal(finding?.severity, 'info', name);
      assert.equal(finding?.points, 0, name);
    }
  });

  it('blocks a version that the registry does not list', async () => {
    const lockfile = await readV3Lockfile();
    const registry = registryFor([lockfile]);
    registry.a = { versions: { '1.0.0': { dist: {} } }, time: {} };
    const github = fakeGitHub({ 'acme/app': lockfile }, { registry });

    const report = await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, now: NOW });

    const pkg = packageNamed(report, 'a');
    assert.equal(pkg.decision, 'block');
    assert.deepEqual(identityOf(pkg), [
      { checkId: 'registry-identity', severity: 'block', points: 80, reason: 'version 1.4.0 not found in the npm registry' },
    ]);
  });

  it('gives each package version an info finding when the registry is down, and sends no call after the first batch', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-req028-'));
    await writeFile(path.join(dir, 'package-lock.json'), generateLockfile(20), 'utf8');
    const feeds = fakeOsv({ registry: 'down' });

    const report = await runScan({ path: dir, osvFetch: feeds.fetch, now: NOW });

    // The calls in flight when the first failure lands still finish. No call starts after it.
    assert.ok(registryCalls(feeds.calls).length <= 8);
    for (const pkg of report.repos[0].packages) {
      const [finding] = identityOf(pkg);
      assert.equal(finding?.severity, 'info', pkg.name);
      assert.match(finding?.reason ?? '', /^npm registry lookup failed: /, pkg.name);
    }
  });
});

/**
 * Finds the name-traps findings of one package version.
 * @param {any} pkg
 */
function trapsOf(pkg) {
  return pkg.findings.filter((/** @type {any} */ finding) => finding.checkId === 'name-traps');
}

/**
 * Writes a lockfile with one private-host entry and one near-miss name to a temp folder.
 * @returns {Promise<string>}
 */
async function nameTrapsDir() {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-req032-'));
  const lockfile = JSON.stringify({
    name: 'app',
    lockfileVersion: 3,
    packages: {
      '': { name: 'app', dependencies: { expresss: '*', 'internal-utils': '*' } },
      'node_modules/expresss': {
        version: '1.0.0',
        resolved: 'https://registry.npmjs.org/expresss/-/expresss-1.0.0.tgz',
        integrity: 'sha512-ZXhwcmVzc3M=',
      },
      'node_modules/internal-utils': {
        version: '1.0.0',
        resolved: 'https://npm.corp.example/internal-utils/-/internal-utils-1.0.0.tgz',
        integrity: 'sha512-aW50ZXJuYWw=',
      },
    },
  });
  await writeFile(path.join(dir, 'package-lock.json'), lockfile, 'utf8');
  return dir;
}

describe('REQ-032 name traps wiring: runScan with the name-traps check', () => {
  it('AC-1 downloads the popular list once through osvFetch with no Authorization header', async () => {
    const lockfile = await readV3Lockfile();
    const github = fakeGitHub({ 'acme/app': lockfile, 'acme/tools': lockfile });
    const feeds = fakeOsv({ registry: registryFor([lockfile]) });

    await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, osvFetch: feeds.fetch, now: NOW });

    const lists = feeds.calls.filter(({ url }) => url.hostname === 'raw.githubusercontent.com' && url.pathname.endsWith('/lib/top.js'));
    assert.equal(lists.length, 1);
    assert.equal(new Headers(lists[0].init?.headers).get('authorization'), null);
    assert.equal(github.calls.filter(({ url }) => url.pathname.endsWith('/lib/top.js')).length, 0);
  });

  it('warns on a near-miss name and on a private name with a public twin', async () => {
    const dir = await nameTrapsDir();
    const feeds = fakeOsv({
      registry: {
        expresss: { versions: { '1.0.0': { dist: { integrity: 'sha512-ZXhwcmVzc3M=' } } }, time: {} },
        'internal-utils': { versions: { '9.9.9': { dist: {} } }, time: {} },
      },
    });

    const report = await runScan({ path: dir, osvFetch: feeds.fetch, now: NOW });

    assert.deepEqual(trapsOf(packageNamed(report, 'expresss')), [
      { checkId: 'name-traps', severity: 'warn', points: 40, reason: 'name is one edit from popular package express' },
    ]);
    const [confusion] = trapsOf(packageNamed(report, 'internal-utils'));
    assert.equal(confusion?.severity, 'warn');
    assert.equal(confusion?.points, 40);
  });

  it('AC-3 gives each package version an info finding when the popular list is down', async () => {
    const feeds = fakeOsv({ popular: 'down' });

    const report = await runScan({ path: fileURLToPath(V3_LOCKFILE_DIR), osvFetch: feeds.fetch, now: NOW });

    for (const pkg of report.repos[0].packages) {
      const [finding, ...rest] = trapsOf(pkg);
      assert.equal(rest.length, 0, pkg.name);
      assert.equal(finding?.severity, 'info', pkg.name);
      assert.match(finding?.reason ?? '', /^popular package list unavailable: /, pkg.name);
    }
  });

  it('sends the private name to the public registry by default, and not with publicLookup false', async () => {
    const dir = await nameTrapsDir();
    const on = fakeOsv({ registry: {} });
    const off = fakeOsv({ registry: {} });

    await runScan({ path: dir, osvFetch: on.fetch, now: NOW });
    await runScan({ path: dir, osvFetch: off.fetch, now: NOW, publicLookup: false });

    const asked = (/** @type {typeof on} */ feeds) => registryCalls(feeds.calls).map(({ url }) => url.pathname);
    assert.ok(asked(on).includes('/internal-utils'));
    assert.ok(!asked(off).includes('/internal-utils'));
  });
});

describe('REQ-032 name traps wiring: separate failure state', () => {
  it('keeps registry identity working in a later repo after a public lookup of a private name fails', async () => {
    const lockfileOf = (/** @type {Record<string, object>} */ packages) =>
      JSON.stringify({ lockfileVersion: 3, packages: { '': { name: 'app', dependencies: {} }, ...packages } });
    const github = fakeGitHub(
      {
        'acme/private': lockfileOf({
          'node_modules/internal-utils': {
            version: '1.0.0',
            resolved: 'https://npm.corp.example/internal-utils/-/internal-utils-1.0.0.tgz',
          },
        }),
        'acme/public': lockfileOf({
          'node_modules/a': { version: '1.4.0', resolved: 'https://registry.npmjs.org/a/-/a-1.4.0.tgz', integrity: 'sha512-YTEuNC4w' },
        }),
      },
      { registry: { a: { versions: { '1.0.0': { dist: {} } }, time: {} } } },
    );
    /** @type {typeof globalThis.fetch} */
    const fetch = async (input, init) => {
      const url = new URL(String(input));
      if (url.origin === 'https://registry.npmjs.org' && url.pathname === '/internal-utils') {
        return new Response('down', { status: 503 });
      }
      return github.fetch(input, init);
    };

    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, now: NOW });

    const repo = report.repos.find((entry) => entry.fullName === 'acme/public');
    const pkg = repo?.packages.find((entry) => entry.name === 'a');
    assert.deepEqual(pkg && identityOf(pkg), [
      { checkId: 'registry-identity', severity: 'block', points: 80, reason: 'version 1.4.0 not found in the npm registry' },
    ]);
  });
});

const PROVENANCE_INTEGRITY = `sha512-${Buffer.alloc(64, 7).toString('base64')}`;
const PROVENANCE_LOCKFILE = JSON.stringify({
  lockfileVersion: 3,
  packages: {
    '': { name: 'app', dependencies: { widget: '1.0.0' } },
    'node_modules/widget': {
      version: '1.0.0',
      resolved: 'https://registry.npmjs.org/widget/-/widget-1.0.0.tgz',
      integrity: PROVENANCE_INTEGRITY,
    },
  },
});
const ATTESTED_REGISTRY = {
  widget: {
    versions: {
      '1.0.0': {
        dist: {
          integrity: PROVENANCE_INTEGRITY,
          attestations: { url: 'x', provenance: { predicateType: 'https://slsa.dev/provenance/v1' } },
        },
      },
    },
    time: { '1.0.0': '2020-01-01T00:00:00.000Z' },
  },
};
const isAttestationCall = (/** @type {{ url: URL }} */ { url }) => url.pathname.startsWith('/-/npm/v1/attestations/');
const provenanceOf = (pkg) => pkg.findings.filter((finding) => finding.checkId === 'build-provenance');

async function provenanceDir() {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'provenance-'));
  await writeFile(path.join(dir, 'package-lock.json'), PROVENANCE_LOCKFILE, 'utf8');
  return dir;
}

describe('REQ-036 provenance wiring: runScan with the build-provenance check', () => {
  it('AC-1 sends the attestation call through osvFetch with no Authorization header', async () => {
    const github = fakeGitHub({ 'acme/app': PROVENANCE_LOCKFILE });
    const feeds = fakeOsv({ registry: ATTESTED_REGISTRY });

    const report = await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, osvFetch: feeds.fetch, now: NOW });

    const calls = feeds.calls.filter(isAttestationCall);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url.pathname, '/-/npm/v1/attestations/widget@1.0.0');
    assert.equal(new Headers(calls[0].init?.headers).get('authorization'), null);
    assert.equal(github.calls.filter(isAttestationCall).length, 0);
    // The fake registry serves no bundle for the marked version.
    assert.equal(provenanceOf(report.repos[0].packages[0])[0]?.severity, 'warn');
  });

  it('AC-3 gives each attested version an info finding when the attestations path answers 503', async () => {
    const feeds = fakeOsv({ registry: ATTESTED_REGISTRY });
    const osvFetch = async (/** @type {any} */ input, /** @type {any} */ init) =>
      new URL(String(input)).pathname.startsWith('/-/npm/v1/attestations/')
        ? Response.json({ error: 'down' }, { status: 503 })
        : feeds.fetch(input, init);

    const report = await runScan({ path: await provenanceDir(), osvFetch, now: NOW });

    const findings = provenanceOf(report.repos[0].packages[0]);
    assert.equal(findings.length, 1);
    assert.equal(findings[0].severity, 'info');
    assert.match(findings[0].reason, /^provenance lookup failed: /);
    assert.equal(report.repos[0].status, 'scanned');
  });

  it('sends no attestation call for versions without the provenance mark', async () => {
    const lockfile = await readV3Lockfile();
    const feeds = fakeOsv({ registry: registryFor([lockfile]) });

    await runScan({ path: fileURLToPath(V3_LOCKFILE_DIR), osvFetch: feeds.fetch, now: NOW });

    assert.equal(feeds.calls.filter(isAttestationCall).length, 0);
  });
});

describe('REQ-040 source diff wiring: runScan with the source-diff check', () => {
  const isTarball = (/** @type {{ url: URL }} */ { url }) => url.pathname.endsWith('.tgz');
  const isTree = (/** @type {{ url: URL }} */ { url }) => url.pathname.includes('/git/trees/');

  it('AC-1 sends the tarball call with no Authorization header and the tree call through the GitHub fetch', async () => {
    const github = withSigstoreSource(fakeGitHub({ 'acme/app': SIGSTORE_LOCKFILE }).fetch);
    const feeds = withSigstoreSource(fakeOsv().fetch);

    const report = await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, osvFetch: feeds.fetch, now: NOW });

    const tarballs = feeds.calls.filter(isTarball);
    assert.equal(tarballs.length, 1);
    assert.equal(new Headers(tarballs[0].init?.headers).get('authorization'), null);
    const trees = github.calls.filter(isTree);
    assert.equal(trees.length, 1);
    assert.equal(new Headers(trees[0].init?.headers).get('authorization'), `Bearer ${TOKEN}`);
    assert.equal(feeds.calls.filter(isTree).length + github.calls.filter(isTarball).length, 0);
    const findings = report.repos[0].packages[0].findings;
    assert.deepEqual(findings.filter((finding) => finding.checkId === 'source-diff'), []);
    assert.equal(findings.find((finding) => finding.checkId === 'build-provenance')?.reason, 'npm provenance verified');
  });

  it('warns when the tarball holds a file beside source files that the commit lacks', async () => {
    const tree = SIGSTORE_TREE.filter((path) => !path.endsWith('config.ts')).concat('packages/client/dist/index.js');
    const github = withSigstoreSource(fakeGitHub({ 'acme/app': SIGSTORE_LOCKFILE }).fetch, { tree });
    const feeds = withSigstoreSource(fakeOsv().fetch);

    const report = await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, osvFetch: feeds.fetch, now: NOW });

    const findings = report.repos[0].packages[0].findings.filter((finding) => finding.checkId === 'source-diff');
    assert.deepEqual(findings.map((finding) => [finding.severity, finding.points]), [['warn', 40]]);
    // dist/sigstore.js mirrors src/sigstore.ts, and the tree lacks src/config.ts.
    assert.match(findings[0].reason, /^1 tarball file absent/);
  });

  it('AC-3 sends no tarball or tree call for a version without the provenance mark', async () => {
    const github = withSigstoreSource(fakeGitHub({ 'acme/app': SIGSTORE_LOCKFILE }).fetch, { provenance: false });
    const feeds = withSigstoreSource(fakeOsv().fetch, { provenance: false });

    await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, osvFetch: feeds.fetch, now: NOW });

    assert.equal([...feeds.calls, ...github.calls].filter((call) => isTarball(call) || isTree(call)).length, 0);
  });

  it('sends no tarball or tree call with sourceDiff off', async () => {
    const github = withSigstoreSource(fakeGitHub({ 'acme/app': SIGSTORE_LOCKFILE }).fetch);
    const feeds = withSigstoreSource(fakeOsv().fetch);

    await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, osvFetch: feeds.fetch, now: NOW, sourceDiff: false });

    assert.equal([...feeds.calls, ...github.calls].filter((call) => isTarball(call) || isTree(call)).length, 0);
  });
});

describe('REQ-044 maintenance wiring: runScan with the maintenance-health check', () => {
  const isDepsDev = (/** @type {{ url: URL }} */ { url }) => url.hostname === 'api.deps.dev';
  const REPOSITORY = { type: 'git', url: 'git+https://github.com/Acme/Widget.git' };
  /** A lockfile with 2 versions of `w`, both from the acme/widget repo. */
  const LOCKFILE = JSON.stringify({
    lockfileVersion: 3,
    packages: {
      '': { name: 'app', version: '1.0.0' },
      'node_modules/w': { version: '1.0.0', resolved: 'https://registry.npmjs.org/w/-/w-1.0.0.tgz' },
      'node_modules/q': { version: '1.0.0', resolved: 'https://registry.npmjs.org/q/-/q-1.0.0.tgz' },
      'node_modules/q/node_modules/w': { version: '2.0.0', resolved: 'https://registry.npmjs.org/w/-/w-2.0.0.tgz' },
    },
  });
  const REGISTRY = {
    w: {
      versions: { '1.0.0': { repository: REPOSITORY }, '2.0.0': { repository: REPOSITORY } },
      time: { created: '2020-01-01T00:00:00.000Z', '1.0.0': '2020-01-01T00:00:00.000Z', '2.0.0': '2026-01-01T00:00:00.000Z' },
      maintainers: [{ name: 'one' }, { name: 'two' }],
    },
    q: { versions: { '1.0.0': {} }, time: { created: '2020-01-01T00:00:00.000Z', '1.0.0': '2020-01-01T00:00:00.000Z' } },
  };
  const LOW = { scorecard: { date: '2026-08-24T00:00:00Z', overallScore: 2.6, checks: [{ name: 'Maintained', score: 10, reason: 'active' }] } };
  const maintenanceOf = (/** @type {{ findings: Array<{ checkId: string }> }} */ pkg) =>
    pkg.findings.filter((finding) => finding.checkId === 'maintenance-health');

  it('AC-1 sends deps.dev calls through osvFetch with no Authorization header, never the GitHub fetch', async () => {
    const github = fakeGitHub({ 'acme/app': LOCKFILE }, { registry: REGISTRY });
    const feeds = fakeOsv({ registry: REGISTRY, depsdev: { 'acme/widget': LOW } });

    const report = await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, osvFetch: feeds.fetch, now: NOW });

    const calls = feeds.calls.filter(isDepsDev);
    assert.deepEqual(calls.map(({ url }) => url.pathname), ['/v3/projects/github.com%2Facme%2Fwidget']);
    assert.equal(new Headers(calls[0].init?.headers).get('authorization'), null);
    assert.equal(github.calls.filter(isDepsDev).length, 0);
    const w = report.repos[0].packages.filter((pkg) => pkg.name === 'w');
    assert.equal(w.length, 2);
    for (const pkg of w) {
      assert.deepEqual(maintenanceOf(pkg).map((finding) => finding.reason), ['OpenSSF Scorecard 2.6 of 10, below 3']);
    }
  });

  it('AC-2 sends 1 deps.dev call for 2 versions from one repo', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'maintenance-'));
    await writeFile(path.join(dir, 'package-lock.json'), LOCKFILE);
    const feeds = fakeOsv({ registry: REGISTRY, depsdev: { 'acme/widget': LOW } });

    await runScan({ path: dir, osvFetch: feeds.fetch, now: NOW });

    assert.equal(feeds.calls.filter(isDepsDev).length, 1);
  });

  it('AC-3 gives each covered version 1 info finding when deps.dev answers 503, and the scan finishes', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'maintenance-'));
    await writeFile(path.join(dir, 'package-lock.json'), LOCKFILE);
    const feeds = fakeOsv({ registry: REGISTRY, depsdev: 'down' });

    const report = await runScan({ path: dir, osvFetch: feeds.fetch, now: NOW });

    for (const pkg of report.repos[0].packages) {
      const findings = maintenanceOf(pkg);
      if (pkg.name === 'q') {
        assert.deepEqual(findings, []);
        continue;
      }
      assert.deepEqual(findings.map((finding) => [finding.severity, finding.points]), [['info', 0]], pkg.name);
      assert.match(findings[0].reason, /^maintenance lookup failed \(/);
    }
  });

  it('sends deps.dev calls to depsDevUrl', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'maintenance-'));
    await writeFile(path.join(dir, 'package-lock.json'), LOCKFILE);
    const depsDevUrl = 'https://deps.example.test';
    const feeds = fakeOsv({ registry: REGISTRY, depsdev: { 'acme/widget': LOW }, depsDevUrl });

    await runScan({ path: dir, osvFetch: feeds.fetch, depsDevUrl, now: NOW });

    assert.deepEqual(feeds.calls.filter(({ url }) => url.origin === depsDevUrl).length, 1);
  });
});

describe('REQ-047 release wiring: runScan with the release-behaviour check', () => {
  const isRegistry = (/** @type {{ url: URL }} */ { url }) => url.hostname === 'registry.npmjs.org';
  /** A lockfile with w 1.0.1 and w 1.0.0. */
  const LOCKFILE = JSON.stringify({
    lockfileVersion: 3,
    packages: {
      '': { name: 'app', version: '1.0.0' },
      'node_modules/w': { version: '1.0.1', resolved: 'https://registry.npmjs.org/w/-/w-1.0.1.tgz' },
      'node_modules/q': { version: '1.0.0', resolved: 'https://registry.npmjs.org/q/-/q-1.0.0.tgz' },
      'node_modules/q/node_modules/w': { version: '1.0.0', resolved: 'https://registry.npmjs.org/w/-/w-1.0.0.tgz' },
    },
  });
  const SCRIPT = 'node -e "**[click](http://evil.example)**"';
  const REGISTRY = {
    w: {
      versions: { '1.0.0': {}, '1.0.1': { scripts: { postinstall: SCRIPT } } },
      time: { created: '2020-01-01T00:00:00.000Z', '1.0.0': '2020-01-01T00:00:00.000Z', '1.0.1': '2020-02-01T00:00:00.000Z' },
    },
    q: { versions: { '1.0.0': {} }, time: { created: '2020-01-01T00:00:00.000Z', '1.0.0': '2020-01-01T00:00:00.000Z' } },
  };
  const releaseOf = (/** @type {{ findings: Array<{ checkId: string }> }} */ pkg) =>
    pkg.findings.filter((finding) => finding.checkId === 'release-behaviour');

  async function scan() {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'release-'));
    await writeFile(path.join(dir, 'package-lock.json'), LOCKFILE);
    const feeds = fakeOsv({ registry: REGISTRY });
    const report = await runScan({ path: dir, osvFetch: feeds.fetch, now: NOW });
    return { dir, feeds, report };
  }

  it('AC-1 sends 1 packument request per name, with no extra call', async () => {
    const { feeds } = await scan();
    const paths = feeds.calls.filter(isRegistry).map(({ url }) => url.pathname).filter((p) => !p.startsWith('/-/'));
    assert.deepEqual(paths.filter((p) => p === '/w').length, 1);
  });

  it('AC-2 warns with 40 points on the version that adds a postinstall script', async () => {
    const { report } = await scan();
    const w = report.repos[0].packages.filter((pkg) => pkg.name === 'w');
    const byVersion = Object.fromEntries(w.map((pkg) => [pkg.version, releaseOf(pkg).map((f) => [f.severity, f.points])]));
    assert.deepEqual(byVersion, { '1.0.0': [], '1.0.1': [['warn', 40]] });
  });

  it('AC-3 keeps the script text out of both reports', async () => {
    const { report } = await scan();
    assert.ok(!JSON.stringify(report).includes('evil.example'));
    assert.ok(!renderMarkdown(report).includes('evil.example'));
  });
});

describe('REQ-050 capability wiring: runScan with the capability-diff check', () => {
  const isTarball = (/** @type {{ url: URL }} */ { url }) => url.pathname.endsWith('.tgz');
  const OLD = packTarball({ 'index.js': 'module.exports = 1;' });
  const NEW = packTarball({ 'index.js': "require('child_process').exec('id');" });
  const LOCKFILE = JSON.stringify({
    lockfileVersion: 3,
    packages: {
      '': { name: 'app', version: '1.0.0' },
      'node_modules/w': { version: '1.0.1', resolved: 'https://registry.npmjs.org/w/-/w-1.0.1.tgz', integrity: sriOf(NEW) },
    },
  });
  const day = (days) => new Date(NOW().getTime() - days * 86_400_000).toISOString();
  const REGISTRY = {
    w: {
      versions: { '1.0.0': { dist: { integrity: sriOf(OLD) } }, '1.0.1': { dist: { integrity: sriOf(NEW) } } },
      time: { created: day(60), '1.0.0': day(60), '1.0.1': day(30) },
    },
  };
  const TARBALLS = { '/w/-/w-1.0.0.tgz': OLD, '/w/-/w-1.0.1.tgz': NEW };
  const capabilityOf = (/** @type {{ findings: Array<{ checkId: string }> }} */ pkg) =>
    pkg.findings.filter((finding) => finding.checkId === 'capability-diff');

  it('AC-1 downloads both tarballs through osvFetch with no Authorization header', async () => {
    const github = fakeGitHub({ 'acme/app': LOCKFILE }, { registry: REGISTRY });
    const feeds = withTarballs(fakeOsv({ registry: REGISTRY }).fetch, TARBALLS);

    await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, osvFetch: feeds.fetch, now: NOW });

    assert.deepEqual(feeds.calls.map(({ url }) => url.pathname).sort(), ['/w/-/w-1.0.0.tgz', '/w/-/w-1.0.1.tgz']);
    for (const { init } of feeds.calls) assert.equal(new Headers(init?.headers).get('authorization'), null);
    assert.equal(github.calls.filter(isTarball).length, 0);
  });

  it('AC-2 sends no tarball request with capabilityDiff off', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'capability-'));
    await writeFile(path.join(dir, 'package-lock.json'), LOCKFILE);
    const feeds = withTarballs(fakeOsv({ registry: REGISTRY }).fetch, TARBALLS);

    await runScan({ path: dir, osvFetch: feeds.fetch, now: NOW, capabilityDiff: false });

    assert.equal(feeds.calls.length, 0);
  });

  it('AC-3 warns with 20 points on a release that adds child_process use', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'capability-'));
    await writeFile(path.join(dir, 'package-lock.json'), LOCKFILE);
    const feeds = withTarballs(fakeOsv({ registry: REGISTRY }).fetch, TARBALLS);

    const report = await runScan({ path: dir, osvFetch: feeds.fetch, now: NOW });

    const findings = capabilityOf(report.repos[0].packages[0]);
    assert.deepEqual(findings.map((f) => [f.severity, f.points, f.reason]), [
      ['warn', 20, 'child process use added since the previous release'],
    ]);
  });
});

describe('REQ-053 reputation wiring: runScan with the reputation check', () => {
  const isSearch = (/** @type {{ url: URL }} */ { url }) => url.pathname === '/-/v1/search';
  const day = (days) => new Date(NOW().getTime() - days * 86_400_000).toISOString();
  const LOCKFILE = JSON.stringify({
    lockfileVersion: 3,
    packages: {
      '': { name: 'app', version: '1.0.0' },
      'node_modules/young': { version: '1.0.0', resolved: 'https://registry.npmjs.org/young/-/young-1.0.0.tgz', integrity: 'sha512-AAAA' },
      'node_modules/old': { version: '1.0.0', resolved: 'https://registry.npmjs.org/old/-/old-1.0.0.tgz', integrity: 'sha512-BBBB' },
    },
  });
  const REGISTRY = {
    young: { versions: { '1.0.0': { dist: { integrity: 'sha512-AAAA' } } }, time: { created: day(60), '1.0.0': day(60) } },
    old: { versions: { '1.0.0': { dist: { integrity: 'sha512-BBBB' } } }, time: { created: day(900), '1.0.0': day(900) } },
  };
  const SEARCH = { young: { weekly: 30_000, monthly: 40_000, dependents: '0' }, old: { weekly: 30_000, monthly: 40_000, dependents: '0' } };
  const reputationOf = (/** @type {{ findings: Array<{ checkId: string }> }} */ pkg) =>
    pkg.findings.filter((finding) => finding.checkId === 'reputation');

  it('AC-1 sends 1 search call for the young package through osvFetch with no Authorization header', async () => {
    const github = fakeGitHub({ 'acme/app': LOCKFILE }, { registry: REGISTRY });
    const feeds = fakeOsv({ registry: REGISTRY, search: SEARCH });

    await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, osvFetch: feeds.fetch, now: NOW });

    const searches = feeds.calls.filter(isSearch);
    assert.deepEqual(searches.map(({ url }) => url.searchParams.get('text')), ['young']);
    for (const { init } of searches) assert.equal(new Headers(init?.headers).get('authorization'), null);
    assert.equal(github.calls.filter(isSearch).length, 0);
  });

  it('AC-2 sends no search call with reputation off', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'reputation-'));
    await writeFile(path.join(dir, 'package-lock.json'), LOCKFILE);
    const feeds = fakeOsv({ registry: REGISTRY, search: SEARCH });

    await runScan({ path: dir, osvFetch: feeds.fetch, now: NOW, reputation: false });

    assert.equal(feeds.calls.filter(isSearch).length, 0);
  });

  it('AC-3 reports 2 reputation warns of 10 for the young package only', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'reputation-'));
    await writeFile(path.join(dir, 'package-lock.json'), LOCKFILE);
    const feeds = fakeOsv({ registry: REGISTRY, search: SEARCH });

    const report = await runScan({ path: dir, osvFetch: feeds.fetch, now: NOW });

    const [scanned] = report.repos;
    const young = scanned.packages.find((pkg) => pkg.name === 'young');
    const old = scanned.packages.find((pkg) => pkg.name === 'old');
    assert.deepEqual(reputationOf(young).map((finding) => [finding.severity, finding.points]), [['warn', 10], ['warn', 10]]);
    assert.deepEqual(reputationOf(old), []);
  });
});

describe('REQ-054 licence data: report package fields', () => {
  it('AC-3 adds the lockfile licence and integrity to each package entry', async () => {
    const lockfile = JSON.stringify({
      lockfileVersion: 3,
      packages: {
        '': { name: 'app', version: '1.0.0', dependencies: { a: '1.0.0', b: '1.0.0' } },
        'node_modules/a': { version: '1.0.0', integrity: 'sha512-AAAA', license: 'MIT' },
        'node_modules/b': { version: '1.0.0' },
      },
    });
    const dir = await mkdtemp(path.join(os.tmpdir(), 'licence-'));
    await writeFile(path.join(dir, 'package-lock.json'), lockfile);
    const report = await runScan({ path: dir, checks: [], now: NOW });
    const [a, b] = report.repos[0].packages;
    assert.equal(a.license, 'MIT');
    assert.equal(a.integrity, 'sha512-AAAA');
    assert.equal(b.license, null);
    assert.equal(b.integrity, null);
  });
});

/**
 * Builds a small v3 lockfile whose root declares each name at 1.0.0.
 * @param {string[]} names
 */
function lockOf(names) {
  const packages = { '': { dependencies: Object.fromEntries(names.map((n) => [n, '1.0.0'])) } };
  for (const name of names) packages[`node_modules/${name}`] = { version: '1.0.0', integrity: `sha512-${name}` };
  return JSON.stringify({ lockfileVersion: 3, packages });
}

describe('req-061-lockfile-search: scan every lockfile in a repo', () => {
  const quiet = [{ id: 'none', run: () => [] }];

  it('AC-1 scans the root and nested lockfiles of a folder and names each one', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-mono-'));
    await mkdir(path.join(dir, 'packages/api'), { recursive: true });
    await mkdir(path.join(dir, 'node_modules/x'), { recursive: true });
    await writeFile(path.join(dir, 'package-lock.json'), lockOf(['left']));
    await writeFile(path.join(dir, 'packages/api/package-lock.json'), lockOf(['right']));
    await writeFile(path.join(dir, 'node_modules/x/package-lock.json'), lockOf(['hidden']));

    const report = await runScan({ path: dir, checks: quiet, imports: false, now: NOW });
    const [repo] = report.repos;
    assert.equal(repo.status, 'scanned');
    assert.deepEqual(repo.lockfiles, [
      { path: 'package-lock.json', ecosystem: 'npm', status: 'scanned' },
      { path: 'packages/api/package-lock.json', ecosystem: 'npm', status: 'scanned' },
    ]);
    assert.deepEqual(repo.packages.map((p) => [p.name, p.ecosystem, p.lockfile]), [
      ['left', 'npm', 'package-lock.json'],
      ['right', 'npm', 'packages/api/package-lock.json'],
    ]);
    assert.equal(report.summary.unreadLockfiles, 0);
  });

  it('records a broken nested lockfile as skipped and still scans the rest', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-mono-'));
    await mkdir(path.join(dir, 'apps/web'), { recursive: true });
    await writeFile(path.join(dir, 'package-lock.json'), lockOf(['left']));
    await writeFile(path.join(dir, 'apps/web/package-lock.json'), '{');

    const report = await runScan({ path: dir, checks: quiet, imports: false, now: NOW });
    const [repo] = report.repos;
    assert.equal(repo.status, 'scanned');
    assert.equal(repo.lockfiles[1].status, 'skipped');
    assert.match(repo.lockfiles[1].reason, /^invalid lockfile: /);
    assert.equal(report.summary.unreadLockfiles, 1);
  });

  it('lists a folder with only a broken lockfile as skipped with the lockfile reason', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-mono-'));
    await writeFile(path.join(dir, 'package-lock.json'), '{');
    const report = await runScan({ path: dir, checks: quiet, imports: false, now: NOW });
    assert.equal(report.repos[0].status, 'skipped');
    assert.match(report.repos[0].reason, /^invalid lockfile: /);
    assert.equal(report.summary.unreadLockfiles, 1);
  });

  it('AC-2 sends one tree call and one contents call per lockfile, with the token to the API host only', async () => {
    const github = fakeGitHub({ 'acme/mono': { 'package-lock.json': lockOf(['left']), 'apps/web/package-lock.json': lockOf(['right']) } });
    const report = await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, checks: quiet, imports: false, now: NOW });
    const repoCalls = github.calls.filter((c) => c.url.pathname.startsWith('/repos/'));
    assert.deepEqual(repoCalls.map((c) => c.url.pathname), [
      '/repos/acme/mono/git/trees/main',
      '/repos/acme/mono/contents/package-lock.json',
      '/repos/acme/mono/contents/apps/web/package-lock.json',
    ]);
    for (const call of github.calls) assert.equal(call.url.origin, new URL(API_BASE).origin);
    assert.deepEqual(report.repos[0].lockfiles.map((l) => l.status), ['scanned', 'scanned']);
  });

  it('AC-3 records a skip for a truncated tree and still reads the listed lockfiles', async () => {
    const github = fakeGitHub(
      { 'acme/big': { 'package-lock.json': lockOf(['left']) } },
      { trees: { 'acme/big': { paths: ['package-lock.json'], truncated: true } } },
    );
    const report = await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, checks: quiet, imports: false, now: NOW });
    assert.deepEqual(report.repos[0].lockfiles, [
      { path: 'package-lock.json', ecosystem: 'npm', status: 'scanned' },
      { path: '**/package-lock.json', ecosystem: 'npm', status: 'skipped', reason: 'file list truncated' },
      { path: '**/npm-shrinkwrap.json', ecosystem: 'npm', status: 'skipped', reason: 'file list truncated' },
      { path: '**/yarn.lock', ecosystem: 'npm', status: 'skipped', reason: 'file list truncated' },
      { path: '**/pnpm-lock.yaml', ecosystem: 'npm', status: 'skipped', reason: 'file list truncated' },
      ...['uv.lock', 'poetry.lock', 'Pipfile.lock', 'pdm.lock', 'pylock.toml', 'requirements.txt'].map((name) => ({
        path: `**/${name}`,
        ecosystem: 'pypi',
        status: 'skipped',
        reason: 'file list truncated',
      })),
      { path: '**/go.mod', ecosystem: 'go', status: 'skipped', reason: 'file list truncated' },
      { path: '**/Cargo.lock', ecosystem: 'cargo', status: 'skipped', reason: 'file list truncated' },
      { path: '**/Gemfile.lock', ecosystem: 'gem', status: 'skipped', reason: 'file list truncated' },
      { path: '**/composer.lock', ecosystem: 'composer', status: 'skipped', reason: 'file list truncated' },
      { path: '**/packages.lock.json', ecosystem: 'nuget', status: 'skipped', reason: 'file list truncated' },
      { path: '**/gradle.lockfile', ecosystem: 'maven', status: 'skipped', reason: 'file list truncated' },
      { path: '**/pom.xml', ecosystem: 'maven', status: 'skipped', reason: 'file list truncated' },
      { path: '**/build.sbt.lock', ecosystem: 'maven', status: 'skipped', reason: 'file list truncated' },
      { path: '**/build.sbt', ecosystem: 'maven', status: 'skipped', reason: 'file list truncated' },
      { path: '**/Package.resolved', ecosystem: 'swift', status: 'skipped', reason: 'file list truncated' },
      { path: '**/pubspec.lock', ecosystem: 'pub', status: 'skipped', reason: 'file list truncated' },
      { path: '**/mix.lock', ecosystem: 'hex', status: 'skipped', reason: 'file list truncated' },
      { path: '**/renv.lock', ecosystem: 'cran', status: 'skipped', reason: 'file list truncated' },
      { path: '**/cabal.project.freeze', ecosystem: 'hackage', status: 'skipped', reason: 'file list truncated' },
      { path: '**/stack.yaml.lock', ecosystem: 'hackage', status: 'skipped', reason: 'file list truncated' },
      { path: '**/conan.lock', ecosystem: 'conan', status: 'skipped', reason: 'file list truncated' },
      { path: '**/conanfile.txt', ecosystem: 'conan', status: 'skipped', reason: 'file list truncated' },
      { path: '**/vcpkg.json', ecosystem: 'vcpkg', status: 'skipped', reason: 'file list truncated' },
      { path: '.github/workflows/*.yml', ecosystem: 'actions', status: 'skipped', reason: 'file list truncated' },
    ]);
    // One skip per lockfile name that the truncated list may hide.
    assert.equal(report.summary.unreadLockfiles, 29);
  });

  it('REQ-089 AC-2 skips a root pom.xml in GitHub mode with no fetch without --maven, and lists no module pom', async () => {
    const github = fakeGitHub({ 'acme/java': { 'pom.xml': '<project/>', 'core/pom.xml': '<project/>' } });
    const report = await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, checks: quiet, imports: false, now: NOW });
    assert.deepEqual(report.repos[0].lockfiles, [{ path: 'pom.xml', ecosystem: 'maven', status: 'skipped', reason: 'pom.xml needs the Maven resolver: pass --maven to run it' }]);
    assert.equal(github.calls.filter((c) => c.url.pathname.includes('/contents/')).length, 0);
  });

  it('AC-3 records each lockfile past the limit as skipped without a fetch', async () => {
    const paths = Array.from({ length: 101 }, (_, i) => `p/${String(i).padStart(3, '0')}/package-lock.json`);
    const github = fakeGitHub(
      { 'acme/many': Object.fromEntries(paths.map((p) => [p, lockOf([])])) },
    );
    const report = await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, checks: quiet, imports: false, now: NOW });
    const { lockfiles } = report.repos[0];
    assert.equal(lockfiles.length, 101);
    assert.deepEqual(lockfiles[100], { path: 'p/100/package-lock.json', ecosystem: 'npm', status: 'skipped', reason: 'lockfile limit reached' });
    assert.equal(github.calls.filter((c) => c.url.pathname.includes('/contents/')).length, 100);
  });

  it('records a failed tree call as an unread search, not as a repo with no lockfile', async () => {
    const base = fakeGitHub({ 'acme/down': lockOf(['left']) });
    /** @type {typeof globalThis.fetch} */
    const fetch = async (input, init) => {
      if (String(input).includes('/git/trees/')) return new Response('{}', { status: 500 });
      return base.fetch(input, init);
    };
    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, checks: quiet, imports: false, now: NOW });
    assert.equal(report.repos[0].status, 'skipped');
    assert.equal(report.repos[0].reason, 'GitHub error 500');
    assert.equal(report.summary.unreadLockfiles, 29);
  });

  it('lists a repo with no lockfile as skipped with no lockfile entry', async () => {
    const github = fakeGitHub({ 'acme/docs': null });
    const report = await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, checks: quiet, imports: false, now: NOW });
    assert.deepEqual(report.repos[0], { fullName: 'acme/docs', archived: false, status: 'skipped', reason: 'no lockfile', lockfiles: [], packages: [] });
    assert.equal(report.summary.unreadLockfiles, 0);
  });
});

describe('req-060-ecosystem-seam: AC-6 each lockfile keeps its own direct set', () => {
  it('judges unused dependencies per lockfile against one repo-wide import read', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-mono-'));
    await mkdir(path.join(dir, 'apps/web'), { recursive: true });
    await writeFile(path.join(dir, 'package-lock.json'), lockOf(['left']));
    await writeFile(path.join(dir, 'apps/web/package-lock.json'), lockOf(['right']));
    await writeFile(path.join(dir, 'apps/web/index.js'), "import 'right';\n");
    /** @type {Array<[string, string[]]>} */
    const seen = [];
    const spy = { id: 'spy', prepare: (_packages, context) => { seen.push([context.lockfile, [...context.rootDependencies]]); }, run: () => [] };
    const report = await runScan({ path: dir, checks: [spy], now: NOW });
    assert.deepEqual(seen, [['package-lock.json', ['left']], ['apps/web/package-lock.json', ['right']]]);
    assert.deepEqual(report.repos[0].importScan, { status: 'read', files: 1 });
  });
});

describe('req-061-lockfile-search: review fixes', () => {
  it('keeps the lockfiles scanned before a rate limit in the same repo in the partial report', async () => {
    const { fetch: base } = fakeGitHub({ 'acme/mono': { 'package-lock.json': lockOf(['left']), 'b/package-lock.json': lockOf(['right']) } });
    /** @type {typeof globalThis.fetch} */
    const fetch = async (input, init) =>
      String(input).includes('/contents/b/')
        ? new Response('{}', { status: 403, headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1765000000' } })
        : base(input, init);
    await assert.rejects(runScan({ token: TOKEN, fetch, apiBase: API_BASE, checks: [alwaysBlock], imports: false, now: NOW }), (err) => {
      assert.ok(err instanceof RateLimitError);
      const repo = err.partialReport?.repos[0];
      assert.equal(repo?.status, 'scanned');
      assert.deepEqual(repo?.lockfiles, [
        { path: 'package-lock.json', ecosystem: 'npm', status: 'scanned' },
        { path: 'b/package-lock.json', ecosystem: 'npm', status: 'skipped', reason: 'rate limit reached before the read' },
      ]);
      assert.equal(err.partialReport?.summary.block, 1);
      return true;
    });
  });
});

describe('req-067-manifest-note: companion manifest in the scan', () => {
  const quiet = [{ id: 'none', run: () => [] }];
  const yarnLock = '# yarn lockfile v1\n\n\na@^1:\n  version "1.0.0"\n  integrity sha512-AA==\n  dependencies:\n    b "^1"\n\nb@^1:\n  version "1.0.0"\n  integrity sha512-BB==\n';
  const v1Lock = JSON.stringify({ lockfileVersion: 1, dependencies: { a: { version: '1.0.0', integrity: 'sha512-AA==' }, c: { version: '1.0.0', integrity: 'sha512-CC==', dev: true } } });

  it('AC-1 notes a missing package.json and marks no package direct or dev', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-yarn-'));
    await writeFile(path.join(dir, 'yarn.lock'), yarnLock);
    const report = await runScan({ path: dir, checks: quiet, imports: false, now: NOW });
    const [repo] = report.repos;
    assert.deepEqual(repo.lockfiles, [{ path: 'yarn.lock', ecosystem: 'npm', status: 'scanned', note: 'package.json not read: not found' }]);
    assert.deepEqual(repo.packages.map((p) => [p.name, p.direct, p.dev, p.lockfile]), [['a', false, false, 'yarn.lock'], ['b', false, false, 'yarn.lock']]);
    assert.equal(report.summary.unreadLockfiles, 0);
    assert.match(renderMarkdown(report), /- Lockfile yarn\.lock: scanned\. Note: package\.json not read: not found/);
  });

  it('notes an unreadable package.json with its reason', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-yarn-'));
    await writeFile(path.join(dir, 'yarn.lock'), yarnLock);
    await writeFile(path.join(dir, 'package.json'), '[]');
    const report = await runScan({ path: dir, checks: quiet, imports: false, now: NOW });
    assert.equal(report.repos[0].lockfiles[0].note, 'package.json not read: not a JSON object');
  });

  it('reads the package.json beside the yarn.lock for direct and dev flags', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-yarn-'));
    await mkdir(path.join(dir, 'web'));
    await writeFile(path.join(dir, 'web/yarn.lock'), yarnLock);
    await writeFile(path.join(dir, 'web/package.json'), JSON.stringify({ devDependencies: { a: '^1' } }));
    const report = await runScan({ path: dir, checks: quiet, imports: false, now: NOW });
    const [repo] = report.repos;
    assert.deepEqual(repo.lockfiles, [{ path: 'web/yarn.lock', ecosystem: 'npm', status: 'scanned' }]);
    assert.deepEqual(repo.packages.map((p) => [p.name, p.direct, p.dev, p.depth]), [['a', true, true, 1], ['b', false, true, 2]]);
  });

  it('AC-2 notes a workspace root and marks no package dev', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-yarn-'));
    await writeFile(path.join(dir, 'yarn.lock'), yarnLock);
    await writeFile(path.join(dir, 'package.json'), JSON.stringify({ workspaces: ['packages/*'], devDependencies: { a: '^1' } }));
    const report = await runScan({ path: dir, checks: quiet, imports: false, now: NOW });
    const [repo] = report.repos;
    assert.equal(repo.lockfiles[0].note, 'workspace manifests not read: dev flags unknown');
    assert.ok(repo.packages.every((p) => !p.dev));
  });

  it('reads an npm 6 lockfile with its manifest, and gives the unused rule its runtime names', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-v1-'));
    await writeFile(path.join(dir, 'npm-shrinkwrap.json'), v1Lock);
    await writeFile(path.join(dir, 'package.json'), JSON.stringify({ dependencies: { a: '1.0.0' }, devDependencies: { c: '1.0.0' } }));
    /** @type {string[][]} */
    const seen = [];
    const spy = [{ id: 'spy', prepare: (_packages, context) => { seen.push([...context.rootDependencies]); }, run: () => [] }];
    const report = await runScan({ path: dir, checks: spy, imports: false, now: NOW });
    const [repo] = report.repos;
    assert.deepEqual(repo.lockfiles, [{ path: 'npm-shrinkwrap.json', ecosystem: 'npm', status: 'scanned' }]);
    assert.deepEqual(repo.packages.map((p) => [p.name, p.direct, p.dev]), [['a', true, false], ['c', true, true]]);
    assert.deepEqual(seen, [['a']]);
  });

  it('records a Yarn 2+ lockfile with an unknown version as unread with the version named (REQ-070)', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-berry-'));
    await writeFile(path.join(dir, 'yarn.lock'), '__metadata:\n  version: 11\n');
    await writeFile(path.join(dir, 'package.json'), '{}');
    const report = await runScan({ path: dir, checks: quiet, imports: false, now: NOW });
    assert.deepEqual(report.repos[0].lockfiles, [{ path: 'yarn.lock', ecosystem: 'npm', status: 'skipped', reason: 'invalid lockfile: Yarn lockfile version 11 is not supported' }]);
    assert.equal(report.summary.unreadLockfiles, 1);
  });

  it('AC-3 sends one contents call for the manifest of a yarn.lock, and none for a v3 lockfile', async () => {
    const github = fakeGitHub({ 'acme/mixed': { 'package-lock.json': lockOf(['left']), 'yarn.lock': yarnLock, 'package.json': JSON.stringify({ dependencies: { a: '^1' } }) } });
    const report = await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, checks: quiet, imports: false, now: NOW });
    const repoCalls = github.calls.filter((c) => c.url.pathname.startsWith('/repos/'));
    assert.deepEqual(repoCalls.map((c) => c.url.pathname), [
      '/repos/acme/mixed/git/trees/main',
      '/repos/acme/mixed/contents/package-lock.json',
      '/repos/acme/mixed/contents/yarn.lock',
      '/repos/acme/mixed/contents/package.json',
    ]);
    assert.deepEqual(report.repos[0].lockfiles.map((l) => [l.path, l.status, l.note]), [['package-lock.json', 'scanned', undefined], ['yarn.lock', 'scanned', undefined]]);
    assert.equal(report.repos[0].packages.find((p) => p.lockfile === 'yarn.lock' && p.name === 'a')?.direct, true);
  });

  it('names package.json, not the lockfile, in a size note', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-yarn-'));
    await writeFile(path.join(dir, 'yarn.lock'), yarnLock);
    await writeFile(path.join(dir, 'package.json'), '{}');
    await truncate(path.join(dir, 'package.json'), MAX_LOCKFILE_CHARS + 1);
    const report = await runScan({ path: dir, checks: quiet, imports: false, now: NOW });
    assert.equal(report.repos[0].lockfiles[0].note, `package.json not read: larger than ${MAX_LOCKFILE_CHARS} bytes`);
  });

  it('names package.json, not the lockfile, in a fetch failure note', async () => {
    const { fetch: base } = fakeGitHub({ 'acme/down': { 'yarn.lock': yarnLock, 'package.json': '{}' } });
    /** @type {typeof globalThis.fetch} */
    const fetch = async (input, init) => (String(input).includes('/contents/package.json') ? Promise.reject(new TypeError('network')) : base(input, init));
    const report = await runScan({ token: TOKEN, fetch, apiBase: API_BASE, checks: quiet, imports: false, now: NOW });
    assert.equal(report.repos[0].lockfiles[0].note, 'package.json not read: fetch failed: TypeError');
  });

  it('notes a manifest missing from the default branch', async () => {
    const github = fakeGitHub({ 'acme/nomanifest': { 'yarn.lock': yarnLock } });
    const report = await runScan({ token: TOKEN, fetch: github.fetch, apiBase: API_BASE, checks: quiet, imports: false, now: NOW });
    assert.equal(report.repos[0].lockfiles[0].note, 'package.json not read: not found');
  });

  it('keeps the scanned lockfiles in the partial report when the manifest read hits a rate limit', async () => {
    const { fetch: base } = fakeGitHub({ 'acme/rl': { 'package-lock.json': lockOf(['left']), 'yarn.lock': yarnLock, 'package.json': '{}' } });
    /** @type {typeof globalThis.fetch} */
    const fetch = async (input, init) =>
      String(input).includes('/contents/package.json')
        ? new Response('{}', { status: 403, headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1765000000' } })
        : base(input, init);
    await assert.rejects(runScan({ token: TOKEN, fetch, apiBase: API_BASE, checks: quiet, imports: false, now: NOW }), (err) => {
      assert.ok(err instanceof RateLimitError);
      assert.deepEqual(err.partialReport?.repos[0]?.lockfiles, [
        { path: 'package-lock.json', ecosystem: 'npm', status: 'scanned' },
        { path: 'yarn.lock', ecosystem: 'npm', status: 'skipped', reason: 'rate limit reached before the read' },
      ]);
      return true;
    });
  });
});
