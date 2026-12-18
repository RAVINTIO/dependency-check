// REGRESSION-CANDIDATE: covers the scan CLI flags, outputs, and exit codes, tagged for human review
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { EventEmitter } from 'node:events';
import { mkdir, mkdtemp, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as cli from '../bin/dependency-check.mjs';
import {
  MALICIOUS_ADVISORY,
  V3_LOCKFILE_DIR,
  alwaysBlock,
  failingFetch,
  fakeGitHub,
  fakeOsv,
  readV3Lockfile,
  SIGSTORE_LOCKFILE,
  withSigstoreSource,
  packTarball,
  sriOf,
  withTarballs,
} from './fixtures/cli/fake-github.mjs';

const { main } = cli;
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
 * @param {{ fetch?: typeof globalThis.fetch, checks?: object[], sbomWriter?: Function }} [extra]
 */
async function run(argv, env, extra = {}) {
  const stdout = sink();
  const stderr = sink();
  const fetch = extra.fetch ?? fakeOsv().fetch;
  const code = await main(argv, env, { stdout, stderr, fetch, checks: extra.checks, sbomWriter: extra.sbomWriter });
  return { code, stdout: stdout.text, stderr: stderr.text };
}

/**
 * Tells whether a file name is a JSON report rather than an SBOM.
 * @param {string} name
 */
const isReportJson = (name) => name.endsWith('.json') && !name.endsWith('.cdx.json') && !name.endsWith('.sarif');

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
    const jsonFile = (await readdir(outDir)).find(isReportJson);
    const report = JSON.parse(await readFile(path.join(outDir, jsonFile ?? ''), 'utf8'));
    const docs = report.repos.find((repo) => repo.fullName === 'acme/docs');
    assert.equal(docs.status, 'skipped');
    assert.equal(docs.reason, 'no lockfile');
    assert.equal(report.repos.find((repo) => repo.fullName === 'acme/app').status, 'scanned');
  });

  it('AC-3 writes one JSON and one Markdown report for a local scan and exits 0 with no block', async () => {
    const outDir = await tempDir('dependency-check-ac3-');

    const result = await run(['scan', '--path', LOCAL_DIR, '--out', outDir], {});

    assert.equal(result.code, 0);
    const files = (await readdir(outDir)).sort();
    const reports = files.filter((name) => !name.endsWith('.cdx.json') && !name.endsWith('.sarif'));
    assert.equal(reports.length, 2);
    assert.match(reports[0], /^scan-.+\.json$/);
    assert.match(reports[1], /^scan-.+\.md$/);
    assert.equal(files.length, 5);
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
    const jsonFile = (await readdir(outDir)).find(isReportJson);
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
    // The registry gets one call per name, 4 names across both repos.
    // The popular names list downloads once per run.
    const registry = calls.filter(({ url }) => url.origin === 'https://registry.npmjs.org');
    const lists = calls.filter(({ url }) => url.pathname.endsWith('/lib/top.js'));
    assert.equal(lists.length, 1);
    // Each repo also sends 1 tree request and 1 archive request for its imports.
    assert.equal(calls.length - registry.length - lists.length, 8);
    assert.equal(registry.length, 4);
    assert.ok(!result.stdout.includes(FAKE_TOKEN));
    assert.ok(!result.stderr.includes(FAKE_TOKEN));
    const files = await readdir(outDir);
    assert.equal(files.filter((name) => !name.endsWith('.cdx.json') && !name.endsWith('.sarif')).length, 2);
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
  it('exits 4, not the block code, when the local lockfile cannot be opened', async () => {
    // A self-referencing symlink fails open with ELOOP, even as root.
    // REQ-021 AC-3 makes it a skipped repo, and REQ-063 makes an unread lockfile exit 4.
    const dir = await tempDir('req-004-eloop-');
    const { symlink } = await import('node:fs/promises');
    await symlink('package-lock.json', path.join(dir, 'package-lock.json'));
    const out = await tempDir('req-004-eloop-out-');
    const result = await run(['scan', '--path', dir, '--out', out], {});
    assert.equal(result.code, 4);
    assert.match(result.stderr, /could not be opened \(ELOOP\)/);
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
    ['an empty list', async () => Response.json([]), 4],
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

  it('exits 4 and skips a repo whose lockfile fetch returns 500', async () => {
    const out = await tempDir('req-014-reg-500-');
    const fetch = listThen(['a'], () => new Response('{}', { status: 500 }));
    const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch, checks: [] });
    assert.equal(result.code, 4);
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

const CLI_PATH = fileURLToPath(new URL('../bin/dependency-check.mjs', import.meta.url));
const EMPTY_LOCKFILE = JSON.stringify({ lockfileVersion: 3, packages: { '': {} } });

/** Makes a temp folder whose lockfile lists no package, so a scan makes no network call. */
async function emptyLockfileDir() {
  const dir = await tempDir('dependency-check-empty-lock-');
  await writeFile(path.join(dir, 'package-lock.json'), EMPTY_LOCKFILE, 'utf8');
  return dir;
}

/** Builds a fetch that counts its calls and answers each with a 500. */
function countingFetch() {
  const counter = { calls: 0 };
  /** @type {typeof globalThis.fetch} */
  counter.fetch = async () => {
    counter.calls += 1;
    return new Response('{}', { status: 500 });
  };
  return counter;
}

/** Copies the environment without a GitHub token. */
function envWithoutToken() {
  const env = { ...process.env };
  delete env.GITHUB_TOKEN;
  delete env.GH_TOKEN;
  return env;
}

describe('req-020-cli-exit-rules: round 4 fixes', () => {
  it('AC-1 exits 0 with no stack trace when the stdout pipe closes at once', { timeout: 20000 }, async () => {
    const dir = await emptyLockfileDir();
    const out = await tempDir('dependency-check-epipe-out-');
    const child = spawn(process.execPath, [CLI_PATH, 'scan', '--path', dir, '--out', out, '--no-cache'], {
      env: envWithoutToken(),
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    child.stdout.destroy();
    let stderr = '';
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    const code = await new Promise((resolve) => child.on('close', resolve));

    assert.equal(code, 0, stderr);
    assert.doesNotMatch(stderr, /EPIPE|Unhandled/);
  });

  it('AC-1 ignoreBrokenPipe ignores EPIPE and reports any other stream error', () => {
    assert.equal(typeof cli.ignoreBrokenPipe, 'function');
    const stream = new EventEmitter();
    const failures = [];
    cli.ignoreBrokenPipe(stream, (error) => failures.push(error));

    stream.emit('error', Object.assign(new Error('write EPIPE'), { code: 'EPIPE' }));
    assert.equal(failures.length, 0);
    const other = Object.assign(new Error('write EIO'), { code: 'EIO' });
    stream.emit('error', other);
    assert.deepEqual(failures, [other]);
  });

  it('AC-2 exits 2 and names --path when the folder is missing', async () => {
    const missing = path.join(await tempDir('dependency-check-missing-'), 'nope');
    const result = await run(['scan', '--path', missing, '--out', await tempDir('dependency-check-o-')], {}, { checks: [] });

    assert.equal(result.code, 2);
    assert.match(result.stderr, /--path/);
    assert.ok(result.stderr.includes(missing));
  });

  it('AC-2 exits 2 and names --path when it names a file', async () => {
    const dir = await emptyLockfileDir();
    const file = path.join(dir, 'package-lock.json');
    const result = await run(['scan', '--path', file, '--out', await tempDir('dependency-check-o-')], {}, { checks: [] });

    assert.equal(result.code, 2);
    assert.match(result.stderr, /--path is not a folder/);
  });

  for (const [option, argv] of [
    ['--path', ['scan', '--path', '']],
    ['--path', ['scan', '--path=']],
    ['--out', ['scan', '--path', LOCAL_DIR, '--out', '']],
    ['--out', ['scan', '--path', LOCAL_DIR, '--out=']],
  ]) {
    it(`AC-2 exits 2 for an empty value: ${argv.slice(1).join(' ')}`, async () => {
      const counter = countingFetch();
      const result = await run(argv, {}, { fetch: counter.fetch });

      assert.equal(result.code, 2);
      assert.ok(result.stderr.includes(option), result.stderr);
      assert.match(result.stderr, /Usage: dependency-check scan/);
      assert.equal(counter.calls, 0);
    });
  }

  for (const option of ['--path', '--out']) {
    it(`AC-3 exits 2 for a repeated ${option} before any fetch`, async () => {
      const counter = countingFetch();
      const a = await tempDir('dependency-check-rep-a-');
      const b = await tempDir('dependency-check-rep-b-');
      const argv = option === '--out' ? ['scan', '--out', a, '--out', b] : ['scan', '--path', a, '--path', b];
      const result = await run(argv, { GITHUB_TOKEN: FAKE_TOKEN }, { fetch: counter.fetch });

      assert.equal(result.code, 2);
      assert.ok(result.stderr.includes(`${option} appears more than once.`), result.stderr);
      assert.equal(counter.calls, 0);
      assert.deepEqual(await readdir(a), []);
      assert.deepEqual(await readdir(b), []);
    });
  }

  it('AC-3 exits 2 and names --out when it names a file, before any fetch', async () => {
    const dir = await tempDir('dependency-check-outfile-');
    const file = path.join(dir, 'taken');
    await writeFile(file, 'x', 'utf8');
    const counter = countingFetch();

    const result = await run(['scan', '--out', file], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch: counter.fetch });

    assert.equal(result.code, 2);
    assert.match(result.stderr, /--out/);
    assert.ok(result.stderr.includes(file));
    assert.equal(counter.calls, 0);
  });

  it('AC-3 exits 2 for an --out below a file, before a local scan', async () => {
    const dir = await tempDir('dependency-check-outnested-');
    const file = path.join(dir, 'taken');
    await writeFile(file, 'x', 'utf8');
    const counter = countingFetch();

    const result = await run(['scan', '--path', LOCAL_DIR, '--out', path.join(file, 'sub')], {}, { fetch: counter.fetch });

    assert.equal(result.code, 2);
    assert.match(result.stderr, /--out/);
    assert.doesNotMatch(result.stderr, /scanned/);
    assert.equal(counter.calls, 0);
  });
});

describe('req-020-cli-exit-rules: regression', () => {
  it('exits 2 with the usage text for empty argv and makes no fetch', async () => {
    const counter = countingFetch();
    const result = await run([], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch: counter.fetch });

    assert.equal(result.code, 2);
    assert.match(result.stderr, /Usage: dependency-check scan/);
    assert.equal(counter.calls, 0);
  });

  it('exits 2 and names an unknown flag', async () => {
    const result = await run(['scan', '--path', LOCAL_DIR, '--outdir', 'x'], {}, { checks: [] });

    assert.equal(result.code, 2);
    assert.match(result.stderr, /--outdir/);
  });

  it('exits 2 when -- turns the options into extra positionals', async () => {
    const result = await run(['scan', '--', '--path', LOCAL_DIR], {}, { checks: [] });

    assert.equal(result.code, 2);
    assert.match(result.stderr, /The only command is scan/);
  });

  it('accepts a trailing -- with nothing after it', async () => {
    const out = await tempDir('dependency-check-dashdash-');
    const result = await run(['scan', '--path', LOCAL_DIR, '--out', out, '--'], {}, { checks: [] });

    assert.equal(result.code, 0);
  });

  it('still exits 2 for a repeated --warn-threshold before any fetch', async () => {
    const counter = countingFetch();
    const result = await run(['scan', '--warn-threshold', '5', '--warn-threshold', '5'], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch: counter.fetch });

    assert.equal(result.code, 2);
    assert.match(result.stderr, /--warn-threshold appears more than once/);
    assert.equal(counter.calls, 0);
  });

  it('accepts the --path=X and --out=X forms', async () => {
    const dir = await emptyLockfileDir();
    const out = await tempDir('dependency-check-eqform-');
    const result = await run(['scan', `--path=${dir}`, `--out=${out}`], {});

    assert.equal(result.code, 0);
    assert.equal((await readdir(out)).filter((name) => !name.endsWith('.cdx.json') && !name.endsWith('.sarif')).length, 2);
  });

  it('creates a nested --out folder before the scan', async () => {
    const dir = await emptyLockfileDir();
    const out = path.join(await tempDir('dependency-check-nested-'), 'a', 'b');
    const result = await run(['scan', '--path', dir, '--out', out], {});

    assert.equal(result.code, 0);
    assert.ok((await stat(out)).isDirectory());
  });

  it('accepts an --out folder that already exists', async () => {
    const dir = await emptyLockfileDir();
    const out = await tempDir('dependency-check-exists-');
    const result = await run(['scan', '--path', dir, '--out', out], {});

    assert.equal(result.code, 0);
  });

  it('keeps the --warn-threshold message for an empty value', async () => {
    const result = await run(['scan', '--path', LOCAL_DIR, '--warn-threshold='], {}, { checks: [] });

    assert.equal(result.code, 2);
    assert.match(result.stderr, /--warn-threshold takes a whole number/);
  });
});

describe('req-020-cli-exit-rules: improve cycle 1 fixes', () => {
  it('creates no --out folder when --path is missing', async () => {
    const root = await tempDir('dependency-check-noout-');
    const out = path.join(root, 'o');
    const result = await run(['scan', '--path', path.join(root, 'nope'), '--out', out], {}, { checks: [] });

    assert.equal(result.code, 2);
    assert.match(result.stderr, /--path folder not found/);
    await assert.rejects(stat(out), { code: 'ENOENT' });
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

/**
 * Reads the JSON report in an out folder.
 * @param {string} out
 */
async function readJsonReport(out) {
  const name = (await readdir(out)).find(isReportJson);
  assert.ok(name, 'no JSON report written');
  return JSON.parse(await readFile(path.join(out, name), 'utf8'));
}

describe('req-021-partial-results: round 5 fixes', () => {
  it('AC-1 writes the partial report and exits 1 when a block precedes the rate limit', async () => {
    const out = await tempDir('req-021-ac1-');
    const lockfile = await readV3Lockfile();
    const fetch = rateLimitedOn(
      { 'o/a': lockfile, 'o/b': lockfile, 'o/c': lockfile },
      'o/b',
      { osv: { 'b@2.0.1': [MALICIOUS_ADVISORY] } },
    );

    const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch });

    assert.equal(result.code, 1);
    assert.match(result.stderr, /rate limit/i);
    assert.match(result.stderr, /partial/i);
    assert.match(result.stdout, /JSON report: .+\nMarkdown report: .+\n(?:SBOM: .+\n)*(?:SARIF: .+\n)*(?:VEX: .+\n)*Decisions: allow \d+, warn \d+, block 1\n/);
    const report = await readJsonReport(out);
    assert.deepEqual(report.repos.map((repo) => repo.fullName), ['o/a']);
    assert.ok(!result.stderr.includes(FAKE_TOKEN));
  });

  it('AC-2 writes a partial report with 2 repos and exits 3 with no block', async () => {
    const out = await tempDir('req-021-ac2-');
    const lockfile = await readV3Lockfile();
    const fetch = rateLimitedOn({ 'o/a': lockfile, 'o/b': lockfile, 'o/c': lockfile }, 'o/c');

    const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch, checks: [] });

    assert.equal(result.code, 3);
    assert.match(result.stderr, /rate limit/i);
    assert.match(result.stdout, /Decisions: allow \d+, warn 0, block 0\n/);
    const report = await readJsonReport(out);
    assert.equal(report.summary.repos, 2);
  });

  it('writes no report and exits 3 on a rate limit on the repo list', async () => {
    const out = await tempDir('req-021-list-');
    const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch: failingFetch(429, { 'retry-after': '60' }) });

    assert.equal(result.code, 3);
    assert.equal(result.stdout, '');
    assert.deepEqual(await readdir(out), []);
  });

  it('exits 2 when the partial report cannot be written', async () => {
    const root = await tempDir('req-021-nowrite-');
    const out = path.join(root, 'out');
    const lockfile = await readV3Lockfile();
    const base = rateLimitedOn({ 'o/a': lockfile, 'o/b': lockfile }, 'o/b');
    /** @type {typeof globalThis.fetch} */
    const fetch = async (input, init) => {
      // Swap the out folder for a file once the scan runs, so the write fails.
      if (String(input).includes('/repos/o/b/')) {
        const { rm } = await import('node:fs/promises');
        await rm(out, { recursive: true });
        await writeFile(out, 'not a folder');
      }
      return base(input, init);
    };

    const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch, checks: [] });

    assert.equal(result.code, 2);
    assert.match(result.stderr, /scan failed/i);
  });

  it('AC-3 lists a lockfile linked to itself as skipped and exits 4', async () => {
    const { symlink } = await import('node:fs/promises');
    const dir = await tempDir('req-021-eloop-');
    await symlink('package-lock.json', path.join(dir, 'package-lock.json'));
    const out = await tempDir('req-021-eloop-out-');

    const result = await run(['scan', '--path', dir, '--out', out], {}, { checks: [] });

    assert.equal(result.code, 4);
    const report = await readJsonReport(out);
    assert.equal(report.repos[0].status, 'skipped');
    assert.equal(report.repos[0].reason, 'package-lock.json could not be opened (ELOOP)');
  });
});

describe('req-021-partial-results: regression', () => {
  it('exits 2 with no report on an auth error after a scanned repo', async () => {
    const out = await tempDir('req-021-auth-');
    const lockfile = await readV3Lockfile();
    const { fetch: base } = fakeGitHub({ 'o/a': lockfile, 'o/b': lockfile });
    /** @type {typeof globalThis.fetch} */
    const fetch = async (input, init) =>
      String(input).includes('/repos/o/b/contents/')
        ? new Response('{}', { status: 401 })
        : base(input, init);

    const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch, checks: [] });

    assert.equal(result.code, 2);
    assert.equal(result.stdout, '');
    assert.deepEqual(await readdir(out), []);
  });

  it('still exits 1 for a block beside skipped repos', async () => {
    const out = await tempDir('req-021-skip-');
    const { fetch } = fakeGitHub({ 'o/a': await readV3Lockfile(), 'o/b': null, 'o/c': '{ not json' });

    const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch, checks: [alwaysBlock] });

    assert.equal(result.code, 1);
    const report = await readJsonReport(out);
    assert.equal(report.summary.skipped, 2);
  });

  it('still exits 2 with no report on a 500 on the repo list', async () => {
    const out = await tempDir('req-021-500-');
    const result = await run(['scan', '--out', out], { GITHUB_TOKEN: FAKE_TOKEN }, { fetch: failingFetch(500) });

    assert.equal(result.code, 2);
    assert.deepEqual(await readdir(out), []);
  });
});

describe('REQ-032 name traps wiring: the --no-public-lookup flag', () => {
  it('AC-2 sends no registry request for a private-host name', async () => {
    const dir = await tempDir('dependency-check-req032-cli-');
    const outDir = await tempDir('dependency-check-req032-out-');
    const lockfile = JSON.stringify({
      name: 'app',
      lockfileVersion: 3,
      packages: {
        '': { name: 'app', dependencies: { 'internal-utils': '*' } },
        'node_modules/internal-utils': {
          version: '1.0.0',
          resolved: 'https://npm.corp.example/internal-utils/-/internal-utils-1.0.0.tgz',
          integrity: 'sha512-aW50ZXJuYWw=',
        },
      },
    });
    await writeFile(path.join(dir, 'package-lock.json'), lockfile, 'utf8');
    const feeds = fakeOsv();

    const result = await run(['scan', '--path', dir, '--out', outDir, '--no-public-lookup'], {}, { fetch: feeds.fetch });

    assert.equal(result.code, 0);
    assert.equal(feeds.calls.filter(({ url }) => url.pathname === '/internal-utils').length, 0);
  });

  it('looks up the private-host name without the flag', async () => {
    const dir = await tempDir('dependency-check-req032-cli-');
    const outDir = await tempDir('dependency-check-req032-out-');
    await writeFile(
      path.join(dir, 'package-lock.json'),
      JSON.stringify({
        lockfileVersion: 3,
        packages: {
          '': { name: 'app', dependencies: { 'internal-utils': '*' } },
          'node_modules/internal-utils': {
            version: '1.0.0',
            resolved: 'https://npm.corp.example/internal-utils/-/internal-utils-1.0.0.tgz',
          },
        },
      }),
      'utf8',
    );
    const feeds = fakeOsv({ registry: {} });

    await run(['scan', '--path', dir, '--out', outDir], {}, { fetch: feeds.fetch });

    assert.equal(feeds.calls.filter(({ url }) => url.pathname === '/internal-utils').length, 1);
  });
});

describe('REQ-040 source diff wiring: the --no-source-diff flag', () => {
  const isSourceCall = (/** @type {{ url: URL }} */ { url }) =>
    url.pathname.endsWith('.tgz') || url.pathname.includes('/git/trees/');

  /** Scans the real sigstore 3.0.0 with the given extra flags and returns the source calls. */
  async function sourceCalls(/** @type {string[]} */ flags) {
    const dir = await tempDir('dependency-check-req040-cli-');
    const outDir = await tempDir('dependency-check-req040-out-');
    await writeFile(path.join(dir, 'package-lock.json'), SIGSTORE_LOCKFILE, 'utf8');
    const feeds = withSigstoreSource(fakeOsv().fetch);
    const result = await run(['scan', '--path', dir, '--out', outDir, ...flags], {}, { fetch: feeds.fetch });
    assert.equal(result.code, 0);
    return feeds.calls.filter(isSourceCall);
  }

  it('AC-2 sends no tarball or tree request with the flag', async () => {
    assert.equal((await sourceCalls(['--no-source-diff'])).length, 0);
  });

  it('reads the tarball and the tree without the flag', async () => {
    assert.equal((await sourceCalls([])).length, 2);
  });
});

describe('REQ-050 capability wiring: the --no-capability-diff flag', () => {
  const OLD = packTarball({ 'index.js': 'module.exports = 1;' });
  const NEW = packTarball({ 'index.js': 'eval(input);' });
  const day = (days) => new Date(Date.now() - days * 86_400_000).toISOString();
  const REGISTRY = {
    w: {
      versions: { '1.0.0': { dist: { integrity: sriOf(OLD) } }, '1.0.1': { dist: { integrity: sriOf(NEW) } } },
      time: { created: day(60), '1.0.0': day(60), '1.0.1': day(30) },
    },
  };
  const LOCKFILE = JSON.stringify({
    lockfileVersion: 3,
    packages: {
      '': { name: 'app', version: '1.0.0' },
      'node_modules/w': { version: '1.0.1', resolved: 'https://registry.npmjs.org/w/-/w-1.0.1.tgz', integrity: sriOf(NEW) },
    },
  });

  /** Scans w 1.0.1 with the given extra flags and returns the tarball calls. */
  async function tarballCalls(/** @type {string[]} */ flags) {
    const dir = await tempDir('dependency-check-req050-cli-');
    const outDir = await tempDir('dependency-check-req050-out-');
    await writeFile(path.join(dir, 'package-lock.json'), LOCKFILE, 'utf8');
    const feeds = withTarballs(fakeOsv({ registry: REGISTRY }).fetch, { '/w/-/w-1.0.0.tgz': OLD, '/w/-/w-1.0.1.tgz': NEW });
    await run(['scan', '--path', dir, '--out', outDir, ...flags], {}, { fetch: feeds.fetch });
    return feeds.calls;
  }

  it('AC-2 sends no tarball request with the flag', async () => {
    assert.equal((await tarballCalls(['--no-capability-diff'])).length, 0);
  });

  it('downloads both tarballs without the flag', async () => {
    assert.equal((await tarballCalls([])).length, 2);
  });
});

describe('REQ-053 reputation wiring: the --no-reputation flag', () => {
  const day = (days) => new Date(Date.now() - days * 86_400_000).toISOString();
  const REGISTRY = {
    young: { versions: { '1.0.0': { dist: { integrity: 'sha512-AAAA' } } }, time: { created: day(60), '1.0.0': day(60) } },
  };
  const LOCKFILE = JSON.stringify({
    lockfileVersion: 3,
    packages: {
      '': { name: 'app', version: '1.0.0' },
      'node_modules/young': { version: '1.0.0', resolved: 'https://registry.npmjs.org/young/-/young-1.0.0.tgz', integrity: 'sha512-AAAA' },
    },
  });

  /** Scans young 1.0.0 with the given extra flags and returns the search calls. */
  async function searchCalls(/** @type {string[]} */ flags) {
    const dir = await tempDir('dependency-check-req053-cli-');
    const outDir = await tempDir('dependency-check-req053-out-');
    await writeFile(path.join(dir, 'package-lock.json'), LOCKFILE, 'utf8');
    const feeds = fakeOsv({ registry: REGISTRY });
    await run(['scan', '--path', dir, '--out', outDir, ...flags], {}, { fetch: feeds.fetch });
    return feeds.calls.filter(({ url }) => url.pathname === '/-/v1/search');
  }

  it('AC-2 sends no search call with the flag', async () => {
    assert.equal((await searchCalls(['--no-reputation'])).length, 0);
  });

  it('sends 1 search call without the flag', async () => {
    assert.equal((await searchCalls([])).length, 1);
  });

  it('lists the flag in the usage text', async () => {
    const result = await run(['scan', '--bogus'], {}, {});
    assert.match(result.stderr, /\[--no-reputation\]/);
  });
});

describe('REQ-056 SBOM and licence wiring: the CLI', () => {
  const LOCKFILE = JSON.stringify({
    lockfileVersion: 3,
    packages: {
      '': { name: 'app', version: '1.0.0' },
      'node_modules/gpl': { version: '1.0.0', license: 'GPL-3.0-only', integrity: 'sha512-AAAA' },
    },
  });

  /** Scans the gpl lockfile with the given flags and returns the run, the output folder, and the report. */
  async function scanGpl(/** @type {string[]} */ flags) {
    const dir = await tempDir('dependency-check-req056-cli-');
    const outDir = await tempDir('dependency-check-req056-out-');
    await writeFile(path.join(dir, 'package-lock.json'), LOCKFILE, 'utf8');
    const result = await run(['scan', '--path', dir, '--out', outDir, ...flags], {});
    const files = (await readdir(outDir)).sort();
    const jsonFile = files.find((name) => /^scan-[^.]+\.json$/.test(name));
    const report = jsonFile ? JSON.parse(await readFile(path.join(outDir, jsonFile), 'utf8')) : null;
    return { result, outDir, files, report };
  }

  /** @param {any} report */
  const licenceFindings = (report) => report.repos[0].packages[0].findings.filter((f) => f.checkId === 'licence');

  it('AC-2 writes 1 SBOM per scanned repo with mode 0600 and prints its path', async () => {
    const { result, outDir, files } = await scanGpl([]);

    assert.equal(result.code, 0);
    const sboms = files.filter((name) => name.endsWith('.cdx.json') && name.includes('-sbom-'));
    assert.equal(sboms.length, 1);
    assert.match(sboms[0], /^scan-.+-sbom-local-.+\.cdx\.json$/);
    const file = path.join(outDir, sboms[0]);
    assert.equal((await stat(file)).mode & 0o777, 0o600);
    assert.ok(result.stdout.includes(`SBOM: ${file}\n`));
    const doc = JSON.parse(await readFile(file, 'utf8'));
    assert.equal(doc.components[0].purl, 'pkg:npm/gpl@1.0.0');
  });

  it('AC-2 names each SBOM after the report stem', async () => {
    const { files } = await scanGpl([]);
    const stem = files.find((name) => /^scan-[^.]+\.json$/.test(name)).replace(/\.json$/, '');
    assert.ok(files.includes(`${stem}.md`));
    assert.ok(files.some((name) => name.startsWith(`${stem}-sbom-`)));
  });

  it('AC-3 writes no SBOM and prints no SBOM line with --no-sbom', async () => {
    const { result, files } = await scanGpl(['--no-sbom', '--no-sarif', '--no-vex']);

    assert.equal(result.code, 0);
    assert.equal(files.length, 2);
    assert.doesNotMatch(result.stdout, /SBOM:/);
  });

  it('warns on a GPL package without the allow list', async () => {
    const { report } = await scanGpl([]);
    assert.deepEqual(licenceFindings(report).map((f) => f.points), [20]);
  });

  it('AC-3 gives a GPL package no licence finding with --allow-licence GPL-3.0-only', async () => {
    const { report } = await scanGpl(['--allow-licence', 'GPL-3.0-only']);
    assert.deepEqual(licenceFindings(report), []);
  });

  it('takes --allow-licence more than once', async () => {
    const { result, report } = await scanGpl(['--allow-licence', 'WTFPL', '--allow-licence', 'GPL-3.0-only']);
    assert.equal(result.code, 0);
    assert.deepEqual(licenceFindings(report), []);
  });

  for (const bad of ['', 'MIT OR ISC', 'a'.repeat(65), 'GPL;rm', '-x']) {
    it(`exits 2 on the licence id ${JSON.stringify(bad.slice(0, 12))}`, async () => {
      const result = await run(['scan', '--path', LOCAL_DIR, `--allow-licence=${bad}`], {});
      assert.equal(result.code, 2);
      assert.match(result.stderr, /--allow-licence/);
    });
  }

  it('prints the report paths and exits 2 when an SBOM write fails', async () => {
    const dir = await tempDir('dependency-check-req056-fail-');
    const outDir = await tempDir('dependency-check-req056-failout-');
    await writeFile(path.join(dir, 'package-lock.json'), LOCKFILE, 'utf8');
    const result = await run(['scan', '--path', dir, '--out', outDir], {}, { sbomWriter: async () => { throw new Error('disk full'); } });

    assert.equal(result.code, 2);
    assert.match(result.stdout, /JSON report: .+\nMarkdown report: .+\n/);
    assert.match(result.stderr, /SBOM write failed\. Error: disk full/);
    assert.equal((await readdir(outDir)).length, 2);
  });

  it('lists both flags in the usage text', async () => {
    const result = await run(['scan', '--bogus'], {}, {});
    assert.match(result.stderr, /\[--allow-licence ID\]/);
    assert.match(result.stderr, /\[--no-sbom\]/);
  });
});

describe('req-063-fail-closed-gate: exit 4 for an unread lockfile', () => {
  const quiet = [{ id: 'none', run: () => [] }];

  it('AC-1 exits 4 for a broken lockfile, and 0 with --allow-skips', async () => {
    const dir = await tempDir('dependency-check-gate-');
    await writeFile(path.join(dir, 'package-lock.json'), '{');
    const out = await tempDir('dependency-check-out-');
    const strict = await run(['scan', '--path', dir, '--out', out, '--no-sbom', '--no-imports'], {}, { checks: quiet });
    assert.equal(strict.code, 4);
    assert.match(strict.stderr, /1 lockfile could not be read/);
    const relaxed = await run(['scan', '--path', dir, '--out', out, '--no-sbom', '--no-imports', '--allow-skips'], {}, { checks: quiet });
    assert.equal(relaxed.code, 0);
  });

  it('AC-2 exits 4 when the run scans no lockfile', async () => {
    const dir = await tempDir('dependency-check-gate-');
    const out = await tempDir('dependency-check-out-');
    const result = await run(['scan', '--path', dir, '--out', out, '--no-sbom', '--no-imports'], {}, { checks: quiet });
    assert.equal(result.code, 4);
    assert.match(result.stderr, /no lockfile was scanned/);
  });

  it('AC-3 exits 1 for a block beside a broken lockfile', async () => {
    const dir = await tempDir('dependency-check-gate-');
    await writeFile(path.join(dir, 'package-lock.json'), await readFile(path.join(LOCAL_DIR, 'package-lock.json'), 'utf8'));
    await mkdir(path.join(dir, 'apps'), { recursive: true });
    await writeFile(path.join(dir, 'apps/package-lock.json'), '{');
    const out = await tempDir('dependency-check-out-');
    const result = await run(['scan', '--path', dir, '--out', out, '--no-sbom', '--no-imports'], {}, { checks: [alwaysBlock] });
    assert.equal(result.code, 1);
  });

  it('refuses a value after --allow-skips', async () => {
    const result = await run(['scan', '--allow-skips=yes'], {});
    assert.equal(result.code, 2);
  });
});
