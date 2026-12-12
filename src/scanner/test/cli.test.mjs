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

/**
 * Returns a fetch that answers the repo list with `repos` names and each lockfile with `lockfile`.
 * @param {string[]} names
 * @param {() => Response} lockfile
 */
function listThen(names, lockfile) {
  /** @type {typeof globalThis.fetch} */
  return async (input) => {
    const url = new URL(String(input));
    if (url.pathname === '/user/repos') {
      return Response.json(names.map((name) => ({
        full_name: `acme/${name}`, name, owner: { login: 'acme' }, default_branch: 'main', archived: false, private: false,
      })));
    }
    return lockfile();
  };
}

describe('req-014-github-failure-paths: round 2 fixes', () => {
  it('AC-1 exits 3 and names the reset time on a 429 on the repo list', async () => {
    const out = await tempDir('req-014-429-');
    const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch: failingFetch(429, { 'retry-after': '60' }) });
    assert.equal(result.code, 3);
    assert.match(result.stderr, /resets at \d{4}-\d{2}-\d{2}T/);
    assert.ok(!result.stderr.includes(FAKE_TOKEN));
    assert.deepEqual(await readdir(out), []);
  });

  it('AC-1 exits 3 and names the reset time on a 403 with retry-after on a lockfile', async () => {
    const out = await tempDir('req-014-403-');
    const fetch = listThen(['a', 'b'], () => new Response('{}', { status: 403, headers: { 'retry-after': '60' } }));
    const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch, checks: [] });
    assert.equal(result.code, 3);
    assert.match(result.stderr, /resets at \d{4}-\d{2}-\d{2}T/);
    assert.deepEqual(await readdir(out), []);
  });

  it('G-2 exits 3 with an unknown reset time on an out of range reset on a lockfile', async () => {
    const out = await tempDir('req-014-reset-');
    const headers = { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1e20' };
    const fetch = listThen(['a'], () => new Response('{}', { status: 403, headers }));
    const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch, checks: [] });
    assert.equal(result.code, 3);
    assert.match(result.stderr, /an unknown time/);
  });

  it('G-5 exits 2 and names the shape when the repo list is not an array', async () => {
    const out = await tempDir('req-014-shape-');
    const fetch = async () => Response.json({ items: [] });
    const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch });
    assert.equal(result.code, 2);
    assert.match(result.stderr, /an object/);
  });

  for (const token of ['ghp_SECRET\nTAIL ', 'ghp_SECRET\nTAIL', ' ghp_SECRET\0TAIL', 'ghp_SECRETTAIL\r', 'ghp_SECRET TAIL', 'ghp_SECRET\tTAIL']) {
    it(`AC-3 G-7 refuses the token ${JSON.stringify(token)} before any request and never quotes it`, async () => {
      const out = await tempDir('req-014-token-');
      let calls = 0;
      const fetch = async () => {
        calls += 1;
        throw new Error('no request may go out');
      };
      const result = await run(['scan', '--out', out], { GITHUB_TOKEN: token }, { fetch });
      assert.equal(result.code, 2);
      assert.equal(calls, 0);
      assert.match(result.stderr, /GITHUB_TOKEN/);
      for (const part of ['SECRET', 'TAIL', 'ghp_']) assert.ok(!result.stderr.includes(part), `stderr holds ${part}`);
      assert.equal(result.stdout, '');
    });
  }

  it('G-7 redacts the trimmed token in error text', async () => {
    const out = await tempDir('req-014-redact-');
    const fetch = async () => {
      throw new Error(`boom ${FAKE_TOKEN}`);
    };
    const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch });
    assert.equal(result.code, 2);
    assert.ok(!result.stderr.includes(FAKE_TOKEN));
    assert.match(result.stderr, /\[redacted\]/);
  });

  it('G-7 still scans a local folder with no token check', async () => {
    const out = await tempDir('req-014-local-');
    const result = await run(['scan', '--path', LOCAL_DIR, '--out', out], { GITHUB_TOKEN: 'bad token\n' }, { checks: [] });
    assert.equal(result.code, 0);
  });
});

describe('req-014-github-failure-paths: regression', () => {
  const cases = [
    ['a 401', failingFetch(401), 2],
    ['a primary rate limit', failingFetch(403, { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1765000000' }), 3],
    ['a 5xx', failingFetch(502), 2],
    ['a network error', async () => { throw new TypeError('fetch failed'); }, 2],
    ['a timeout', async () => { throw new DOMException('timeout', 'TimeoutError'); }, 2],
    ['a body that is not JSON', async () => new Response('<html>oops', { status: 200 }), 2],
    ['an empty list', async () => Response.json([]), 0],
  ];
  for (const [label, fetch, code] of cases) {
    it(`exits ${code} on ${label} on the repo list and keeps the token out`, async () => {
      const out = await tempDir('req-014-reg-');
      const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch, checks: [] });
      assert.equal(result.code, code);
      assert.ok(!result.stderr.includes(FAKE_TOKEN));
      assert.ok(!result.stdout.includes(FAKE_TOKEN));
    });
  }

  it('names the primary rate limit reset time', async () => {
    const out = await tempDir('req-014-reg-primary-');
    const fetch = failingFetch(403, { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1765000000' });
    const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch });
    assert.ok(result.stderr.includes(new Date(1765000000 * 1000).toISOString()));
  });

  it('exits 0 and skips a repo whose lockfile fetch returns 500', async () => {
    const out = await tempDir('req-014-reg-500-');
    const fetch = listThen(['a'], () => new Response('{}', { status: 500 }));
    const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch, checks: [] });
    assert.equal(result.code, 0);
    assert.match(result.stderr, /skipped acme\/a: GitHub error 500/);
  });
});

describe('req-017-score-rules: round 3 fixes', () => {
  for (const argv of [
    ['--warn-threshold', '20', '--warn-threshold', '21'],
    ['--warn-threshold=20', '--warn-threshold=20'],
  ]) {
    it(`S-6 exits 2 for a repeated --warn-threshold: ${argv.join(' ')}`, async () => {
      const out = await tempDir('dependency-check-repeat-');
      const result = await run(['scan', '--path', LOCAL_DIR, '--out', out, ...argv], {}, { checks: [] });

      assert.equal(result.code, 2);
      assert.match(result.stderr, /--warn-threshold.*more than once/);
      assert.equal((await readdir(out)).length, 0);
    });
  }

  for (const argv of [['--warn-threshold', '-5'], ['--warn-threshold=-5'], ['--warn-threshold', '-1']]) {
    it(`S-6 names a negative value as out of range: ${argv.join(' ')}`, async () => {
      const result = await run(['scan', '--path', LOCAL_DIR, ...argv], {}, { checks: [] });

      assert.equal(result.code, 2);
      assert.match(result.stderr, /out of range/);
      assert.doesNotMatch(result.stderr, /ambiguous/);
    });
  }
});

describe('req-017-score-rules: regression', () => {
  for (const value of ['0', '101', 'abc', '2.5', 'NaN', '', '1e2', '20\n']) {
    it(`rejects --warn-threshold ${JSON.stringify(value)} with exit 2`, async () => {
      const result = await run(['scan', '--path', LOCAL_DIR, `--warn-threshold=${value}`], {}, { checks: [] });

      assert.equal(result.code, 2);
      assert.match(result.stderr, /Usage: dependency-check scan/);
    });
  }

  it('rejects --warn-threshold with no value with exit 2', async () => {
    const result = await run(['scan', '--path', LOCAL_DIR, '--warn-threshold'], {}, { checks: [] });

    assert.equal(result.code, 2);
  });

  it('accepts --warn-threshold 1', async () => {
    const out = await tempDir('dependency-check-one-');
    const result = await run(['scan', '--path', LOCAL_DIR, '--out', out, '--warn-threshold', '1'], {}, { checks: [] });

    assert.equal(result.code, 0);
  });
});
