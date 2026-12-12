// REGRESSION-CANDIDATE: covers the scan CLI flags, outputs, and exit codes, tagged for human review
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { main } from '../bin/dependency-check.mjs';
import {
  MALICIOUS_ADVISORY,
  V3_LOCKFILE_DIR,
  alwaysBlock,
  failingFetch,
  fakeGitHub,
  fakeOsv,
  readV3Lockfile,
} from './fixtures/cli/fake-github.mjs';

const FAKE_TOKEN = 'ghp_FAKE_TOKEN_123';
const LOCAL_DIR = fileURLToPath(V3_LOCKFILE_DIR);

/** Collects everything written to one stream. */
function sink() {
  const chunks = [];
  return {
    /** @param {string} chunk */
    write(chunk) {
      chunks.push(String(chunk));
      return true;
    },
    get text() {
      return chunks.join('');
    },
  };
}

/**
 * Runs main with captured streams and the given fetch.
 * With no fetch given, the fetch answers OSV, EPSS, and KEV with no data and throws on any other call.
 * @param {string[]} argv
 * @param {Record<string, string | undefined>} env
 * @param {{ fetch?: typeof globalThis.fetch, checks?: object[] }} [extra]
 */
async function run(argv, env, extra = {}) {
  const stdout = sink();
  const stderr = sink();
  const fetch = extra.fetch ?? fakeOsv().fetch;
  const code = await main(argv, env, { stdout, stderr, fetch, checks: extra.checks });
  return { code, stdout: stdout.text, stderr: stderr.text };
}

/** @param {string} prefix */
function tempDir(prefix) {
  return mkdtemp(path.join(os.tmpdir(), prefix));
}

describe('req-004-scan-cli: dependency-check scan', () => {
  it('AC-1 exits 2 and names GITHUB_TOKEN when the token is missing and no --path is given', async () => {
    const result = await run(['scan'], {});

    assert.equal(result.code, 2);
    assert.match(result.stderr, /GITHUB_TOKEN/);
  });

  it('AC-2 reports a repo with no lockfile as skipped and scores the other', async () => {
    const outDir = await tempDir('dependency-check-ac2-');
    const { fetch } = fakeGitHub({ 'acme/app': await readV3Lockfile(), 'acme/docs': null });

    const result = await run(['scan', '--out', outDir], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch });

    assert.equal(result.code, 0);
    const jsonFile = (await readdir(outDir)).find((name) => name.endsWith('.json'));
    const report = JSON.parse(await readFile(path.join(outDir, jsonFile ?? ''), 'utf8'));
    const docs = report.repos.find((repo) => repo.fullName === 'acme/docs');
    assert.equal(docs.status, 'skipped');
    assert.equal(docs.reason, 'no package-lock.json');
    assert.equal(report.repos.find((repo) => repo.fullName === 'acme/app').status, 'scanned');
  });

  it('AC-3 writes one JSON and one Markdown report for a local scan and exits 0 with no block', async () => {
    const outDir = await tempDir('dependency-check-ac3-');

    const result = await run(['scan', '--path', LOCAL_DIR, '--out', outDir], {});

    assert.equal(result.code, 0);
    const files = (await readdir(outDir)).sort();
    assert.equal(files.length, 2);
    assert.match(files[0], /^scan-.+\.json$/);
    assert.match(files[1], /^scan-.+\.md$/);
    for (const file of files) assert.ok(result.stdout.includes(path.join(outDir, file)));
    assert.match(result.stdout, /allow 3/);
    assert.match(result.stdout, /warn 1/);
    assert.match(result.stdout, /block 0/);
    assert.match(result.stderr, /local:/);
  });

  it('exits 1 when a check returns a block finding', async () => {
    const outDir = await tempDir('dependency-check-block-');

    const result = await run(['scan', '--path', LOCAL_DIR, '--out', outDir], {}, { checks: [alwaysBlock] });

    assert.equal(result.code, 1);
    assert.match(result.stdout, /block 4/);
  });

  it('exits 2 when GitHub rejects the token', async () => {
    const outDir = await tempDir('dependency-check-auth-');

    const result = await run(['scan', '--out', outDir], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch: failingFetch(401) });

    assert.equal(result.code, 2);
    assert.notEqual(result.stderr, '');
    assert.deepEqual(await readdir(outDir), []);
  });

  it('exits 3 and names the reset time when the rate limit runs out', async () => {
    const outDir = await tempDir('dependency-check-rate-');
    const fetch = failingFetch(403, { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1800000000' });

    const result = await run(['scan', '--out', outDir], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch });

    assert.equal(result.code, 3);
    assert.match(result.stderr, new RegExp(new Date(1800000000 * 1000).toISOString()));
  });

  for (const argv of [
    ['scan', '--warn-threshold', 'abc'],
    ['scan', '--warn-threshold', '0'],
    ['scan', '--warn-threshold', '101'],
    ['scan', '--warn-threshold', '-5'],
    ['scan', '--warn-threshold', '1e2'],
    ['scan', '--bogus'],
    ['scan', 'extra'],
    ['report'],
    [],
  ]) {
    it(`exits 2 with the usage text for: ${argv.join(' ') || '(no arguments)'}`, async () => {
      const result = await run(argv, { GITHUB_TOKEN: FAKE_TOKEN });

      assert.equal(result.code, 2);
      assert.match(result.stderr, /Usage: dependency-check scan/);
    });
  }

  it('accepts a --warn-threshold within 1 to 100 and records it in the report', async () => {
    const outDir = await tempDir('dependency-check-threshold-');

    const result = await run(['scan', '--path', LOCAL_DIR, '--out', outDir, '--warn-threshold', '100'], {});

    assert.equal(result.code, 0);
    const jsonFile = (await readdir(outDir)).find((name) => name.endsWith('.json'));
    const report = JSON.parse(await readFile(path.join(outDir, jsonFile ?? ''), 'utf8'));
    assert.equal(report.policy.warnThreshold, 100);
    assert.equal(report.summary.warn, 0);
  });

  it('NFR-002 never writes the token to stdout, stderr, or either report file', async () => {
    const outDir = await tempDir('dependency-check-nfr002-');
    const { fetch, calls } = fakeGitHub({ 'acme/app': await readV3Lockfile(), 'acme/tools': await readV3Lockfile() });

    const result = await run(['scan', '--out', outDir], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch });

    assert.equal(result.code, 0);
    // One repo list, two lockfiles, and one OSV batch. The second repo reuses the OSV cache.
    // No advisory names a CVE, so the scan sends no EPSS or KEV request.
    assert.equal(calls.length, 4);
    assert.ok(!result.stdout.includes(FAKE_TOKEN));
    assert.ok(!result.stderr.includes(FAKE_TOKEN));
    const files = await readdir(outDir);
    assert.equal(files.length, 2);
    for (const file of files) {
      assert.ok(!(await readFile(path.join(outDir, file), 'utf8')).includes(FAKE_TOKEN), file);
    }
  });
});

describe('req-004-scan-cli: a GitHub error on the repo list', () => {
  it('exits 2 and names the status when the repo list fails', async () => {
    const out = await tempDir('req-004-list-fail-');
    const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch: failingFetch(500) });
    assert.equal(result.code, 2);
    assert.match(result.stderr, /500/);
    assert.ok(!result.stderr.includes(FAKE_TOKEN));
  });
});

describe('req-004-scan-cli: an unexpected error', () => {
  it('exits 2, not the block code, when the local lockfile cannot be read', async () => {
    // A self-referencing symlink fails stat with ELOOP, even as root.
    // A directory at this path is a skipped repo since REQ-012 AC-1.
    const dir = await tempDir('req-004-eloop-');
    const { symlink } = await import('node:fs/promises');
    await symlink('package-lock.json', path.join(dir, 'package-lock.json'));
    const out = await tempDir('req-004-eloop-out-');
    const result = await run(['scan', '--path', dir, '--out', out], {});
    assert.equal(result.code, 2);
    assert.match(result.stderr, /scan failed/i);
  });

  it('exits 2 when the network fails on the repo list', async () => {
    const out = await tempDir('req-004-net-');
    const fetch = async () => {
      throw new TypeError('fetch failed');
    };
    const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch });
    assert.equal(result.code, 2);
    assert.ok(!result.stderr.includes(FAKE_TOKEN));
  });
});

describe('req-007-advisory-reporting: dependency-check scan with OSV advisories', () => {
  it('exits 1 and names the advisory when OSV reports a malicious package version', async () => {
    const outDir = await tempDir('dependency-check-malicious-');
    const { fetch } = fakeGitHub(
      { 'acme/app': await readV3Lockfile() },
      { osv: { 'b@2.0.1': [MALICIOUS_ADVISORY] } },
    );

    const result = await run(['scan', '--out', outDir], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch });

    assert.equal(result.code, 1);
    assert.match(result.stdout, /block 1/);
    const mdFile = (await readdir(outDir)).find((name) => name.endsWith('.md'));
    const markdown = await readFile(path.join(outDir, mdFile ?? ''), 'utf8');
    assert.match(markdown, /\| b \| 2\.0\.1 \| 100 \| block \|.*MAL-2026-0001 malicious advisory/);
  });
});
