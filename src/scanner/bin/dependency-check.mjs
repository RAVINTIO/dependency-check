#!/usr/bin/env node
// The dependency-check command line. It runs one scan and writes the report files.
// No output from this file holds the token.

import { realpathSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { checkLocalFolder, runScan, splitPackageSpec } from '../lib/scan.mjs';
import { isPackageName } from '../lib/imports.mjs';
import { isLicenceId } from '../lib/licence.mjs';
import { writeReport } from '../lib/report.mjs';
import { writeSboms } from '../lib/sbom.mjs';
import { writeSarifs } from '../lib/sarif.mjs';
import { writeVexes } from '../lib/vex.mjs';
import { cacheDirFor, createCachedFetch } from '../lib/http-cache.mjs';
import { createMavenResolver } from '../lib/maven-tree.mjs';
import { createSbtResolver } from '../lib/sbt-classpath.mjs';
import { AuthError, GitHubError, RateLimitError } from '../lib/github.mjs';

const USAGE = 'Usage: dependency-check scan [--out DIR] [--path DIR] [--warn-threshold N] [--no-public-lookup] [--no-source-diff] [--no-capability-diff] [--no-reputation] [--allow-licence ID] [--no-sbom] [--no-sarif] [--no-vex] [--no-cache] [--cache-dir DIR] [--allow-package SPEC] [--no-imports] [--allow-skips] [--maven] [--sbt]';
const DEFAULT_OUT_DIR = 'reports';
const MIN_WARN_THRESHOLD = 1;
const MAX_WARN_THRESHOLD = 100;

const EXIT_OK = 0;
const EXIT_BLOCK = 1;
const EXIT_USAGE = 2;
const EXIT_RATE_LIMIT = 3;
const EXIT_UNREAD = 4;

/** Matches any whitespace or control character. A real token holds none. */
const UNSAFE_TOKEN_CHARS = /[\s\p{Cc}]/u;

/** @typedef {import('../lib/report.mjs').ScanReport} ScanReport */

/**
 * @typedef {object} Io
 * @property {{ write: (chunk: string) => unknown }} stdout
 * @property {{ write: (chunk: string) => unknown }} stderr
 * @property {typeof globalThis.fetch} fetch
 * @property {import('../lib/score.mjs').Check[]} [checks] Replaces the default checks. Tests use it.
 * @property {typeof import('../lib/sbom.mjs').writeSboms} [sbomWriter] Replaces the SBOM writer. Tests use it.
 * @property {typeof import('../lib/sarif.mjs').writeSarifs} [sarifWriter] Replaces the SARIF writer. Tests use it.
 * @property {typeof import('../lib/vex.mjs').writeVexes} [vexWriter] Replaces the VEX writer. Tests use it.
 * @property {import('../lib/maven-tree.mjs').MavenResolver} [resolveMaven] Replaces the Maven resolver. Tests use it.
 * @property {import('../lib/sbt-classpath.mjs').SbtResolver} [resolveSbt] Replaces the sbt resolver. Tests use it.
 */

/** Raised when the command line doesn't match the usage. */
class UsageError extends Error {}

/**
 * Parses the command line into scan options.
 * @param {string[]} argv The arguments after the script name.
 * @returns {{ out: string, path: string | undefined, warnThreshold: number | undefined, publicLookup: boolean, sourceDiff: boolean, capabilityDiff: boolean, reputation: boolean, allowLicences: string[], sbom: boolean, sarif: boolean, vex: boolean, cache: boolean, cacheDir: string | undefined, allowPackages: string[], imports: boolean, allowSkips: boolean, maven: boolean, sbt: boolean }}
 * @throws {UsageError} If a flag, a value, or the command is wrong.
 */
function parseCommandLine(argv) {
  let parsed;
  try {
    parsed = parseArgs({
      args: joinNegativeThreshold(argv),
      allowPositionals: true,
      strict: true,
      options: {
        out: { type: 'string', multiple: true },
        path: { type: 'string', multiple: true },
        'warn-threshold': { type: 'string', multiple: true },
        'no-public-lookup': { type: 'boolean' },
        'no-source-diff': { type: 'boolean' },
        'no-capability-diff': { type: 'boolean' },
        'no-reputation': { type: 'boolean' },
        'allow-licence': { type: 'string', multiple: true },
        'no-sbom': { type: 'boolean' },
        'no-sarif': { type: 'boolean' },
        'no-vex': { type: 'boolean' },
        'no-cache': { type: 'boolean' },
        'cache-dir': { type: 'string', multiple: true },
        'allow-package': { type: 'string', multiple: true },
        'no-imports': { type: 'boolean' },
        'allow-skips': { type: 'boolean' },
        maven: { type: 'boolean' },
        sbt: { type: 'boolean' },
      },
    });
  } catch (error) {
    throw new UsageError(/** @type {Error} */ (error).message);
  }

  const { values, positionals } = parsed;
  if (positionals.length !== 1 || positionals[0] !== 'scan') {
    throw new UsageError('The only command is scan.');
  }
  const out = singleValue('--out', values.out);
  return {
    out: out ?? DEFAULT_OUT_DIR,
    path: singleValue('--path', values.path),
    warnThreshold: parseWarnThreshold(singleValue('--warn-threshold', values['warn-threshold'], true)),
    publicLookup: values['no-public-lookup'] !== true,
    sourceDiff: values['no-source-diff'] !== true,
    capabilityDiff: values['no-capability-diff'] !== true,
    reputation: values['no-reputation'] !== true,
    allowLicences: parseAllowLicences(values['allow-licence']),
    sbom: values['no-sbom'] !== true,
    sarif: values['no-sarif'] !== true,
    vex: values['no-vex'] !== true,
    cache: values['no-cache'] !== true,
    cacheDir: singleValue('--cache-dir', values['cache-dir']),
    allowPackages: parseAllowPackages(values['allow-package']),
    imports: values['no-imports'] !== true,
    allowSkips: values['allow-skips'] === true,
    maven: values.maven === true,
    sbt: values.sbt === true,
  };
}

/** An allowlist version: letters, digits, and the marks a semver version uses. */
const SPEC_VERSION = /^[A-Za-z0-9.+_-]{1,64}$/;

/**
 * Checks each `--allow-package` value: a package name, with an optional `@VERSION`.
 * @param {string[] | undefined} values
 * @returns {string[]}
 * @throws {UsageError} If a value is not a package name or a name and version.
 */
function parseAllowPackages(values = []) {
  for (const value of values) {
    const { name, version } = splitPackageSpec(value);
    if (!isPackageName(name) || (version !== null && !SPEC_VERSION.test(version))) {
      throw new UsageError('--allow-package needs a package name, or a name and version, such as left-pad@1.3.0.');
    }
  }
  return values;
}

/**
 * Checks each `--allow-licence` value: one licence id of 64 characters at most.
 * @param {string[] | undefined} values
 * @returns {string[]}
 * @throws {UsageError} If a value is not one licence id.
 */
function parseAllowLicences(values = []) {
  for (const value of values) {
    if (!isLicenceId(value)) throw new UsageError('--allow-licence needs one licence id, such as MIT or GPL-3.0-only.');
  }
  return values;
}

/**
 * Picks the one value of an option that may appear at most once.
 * @param {string} name The option as typed, such as `--out`.
 * @param {string[] | undefined} values
 * @param {boolean} [allowEmpty] Lets an empty value through to a later check.
 * @returns {string | undefined}
 * @throws {UsageError} If the option repeats or its value is empty.
 */
function singleValue(name, values = [], allowEmpty = false) {
  if (values.length > 1) throw new UsageError(`${name} appears more than once.`);
  const [value] = values;
  if (value === '' && !allowEmpty) throw new UsageError(`${name} needs a value.`);
  return value;
}

/**
 * Joins `--warn-threshold -5` into `--warn-threshold=-5`, so a negative value
 * reaches the range check instead of the parser's ambiguity error.
 * @param {string[]} argv
 * @returns {string[]}
 */
function joinNegativeThreshold(argv) {
  const joined = [];
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--') {
      joined.push(...argv.slice(i));
      break;
    }
    if (argv[i] === '--warn-threshold' && /^-\d/.test(argv[i + 1] ?? '')) {
      joined.push(`--warn-threshold=${argv[i + 1]}`);
      i += 1;
    } else {
      joined.push(argv[i]);
    }
  }
  return joined;
}

/**
 * Checks that the threshold holds digits only and falls within 1 to 100.
 * A whole number outside the range, a negative one included, is named as out of range.
 * @param {string | undefined} raw
 * @returns {number | undefined}
 */
function parseWarnThreshold(raw) {
  if (raw === undefined) return undefined;
  const range = `a whole number from ${MIN_WARN_THRESHOLD} to ${MAX_WARN_THRESHOLD}`;
  if (!/^-?\d+$/.test(raw)) throw new UsageError(`--warn-threshold takes ${range}.`);
  const value = Number(raw);
  if (value < MIN_WARN_THRESHOLD || value > MAX_WARN_THRESHOLD) {
    throw new UsageError(`--warn-threshold ${raw} is out of range. It takes ${range}.`);
  }
  return value;
}

/**
 * Runs the command line and returns the exit code.
 * @param {string[]} argv The arguments after the script name.
 * @param {Record<string, string | undefined>} env
 * @param {Io} io
 * @returns {Promise<number>}
 */
export async function main(argv, env, io) {
  const { stdout, stderr } = io;

  let options;
  try {
    options = parseCommandLine(argv);
  } catch (error) {
    if (!(error instanceof UsageError)) throw error;
    stderr.write(`${error.message}\n${USAGE}\n`);
    return EXIT_USAGE;
  }

  const token = env.GITHUB_TOKEN;
  if (options.path === undefined && !token) {
    stderr.write(`Set GITHUB_TOKEN to scan your GitHub repos, or pass --path to scan a local folder.\n${USAGE}\n`);
    return EXIT_USAGE;
  }
  if (options.path === undefined && UNSAFE_TOKEN_CHARS.test(/** @type {string} */ (token))) {
    stderr.write('GITHUB_TOKEN holds whitespace or a control character. Set it to the token alone.\n');
    return EXIT_USAGE;
  }

  if (options.path !== undefined) {
    try {
      await checkLocalFolder(options.path);
    } catch (error) {
      return scanFailed(stderr, error, token);
    }
  }

  try {
    await mkdir(options.out, { recursive: true });
  } catch (error) {
    const code = /** @type {NodeJS.ErrnoException} */ (error).code ?? 'unknown error';
    stderr.write(`--out folder could not be made: ${options.out} (${code}).\n`);
    return EXIT_USAGE;
  }

  let report;
  try {
    const cacheDir = options.cache ? (options.cacheDir ?? cacheDirFor(env)) : undefined;
    const feedFetch = io.fetch ?? globalThis.fetch;
    report = await runScan({
      token,
      fetch: io.fetch,
      // Only the tokenless feed reads use the cache. GitHub reads stay uncached (ADR-0082).
      osvFetch: cacheDir ? createCachedFetch({ fetch: feedFetch, dir: cacheDir }) : io.fetch,
      path: options.path,
      warnThreshold: options.warnThreshold,
      publicLookup: options.publicLookup,
      sourceDiff: options.sourceDiff,
      capabilityDiff: options.capabilityDiff,
      reputation: options.reputation,
      allowLicences: options.allowLicences,
      allowPackages: options.allowPackages,
      imports: options.imports,
      // `--maven` runs the Maven resolver, which can run build extensions from the scanned repo (ADR-0037).
      resolveMaven: options.maven ? (io.resolveMaven ?? createMavenResolver()) : undefined,
      // `--sbt` runs sbt, which runs build code and plugins from the scanned repo (ADR-0063).
      resolveSbt: options.sbt ? (io.resolveSbt ?? createSbtResolver()) : undefined,
      checks: io.checks,
      log: scanLog(stderr, token),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      stderr.write(`GitHub rejected the token in GITHUB_TOKEN. ${redact(error.message, token)}\n`);
      return EXIT_USAGE;
    }
    if (error instanceof RateLimitError) {
      const resetAt = error.resetAt ?? 'an unknown time';
      stderr.write(`GitHub rate limit reached. The quota resets at ${resetAt}. ${redact(error.message, token)}\n`);
      const partial = /** @type {RateLimitError & { partialReport?: ScanReport }} */ (error).partialReport;
      if (!partial) return EXIT_RATE_LIMIT;
      stderr.write('The report is partial. It holds only the repos scanned before the rate limit.\n');
      const written = await writeAndPrint(partial, { ...options, sbomWriter: io.sbomWriter, sarifWriter: io.sarifWriter, vexWriter: io.vexWriter }, stdout, stderr, token);
      if (written !== EXIT_OK) return written;
      return partial.summary.block > 0 ? EXIT_BLOCK : EXIT_RATE_LIMIT;
    }
    if (error instanceof GitHubError) {
      stderr.write(`GitHub could not list the repos. ${redact(error.message, token)}\n`);
      return EXIT_USAGE;
    }
    return scanFailed(stderr, error, token);
  }

  const written = await writeAndPrint(report, { ...options, sbomWriter: io.sbomWriter, sarifWriter: io.sarifWriter, vexWriter: io.vexWriter }, stdout, stderr, token);
  if (written !== EXIT_OK) return written;
  if (report.summary.block > 0) return EXIT_BLOCK;
  return unreadExit(report, options.allowSkips, stderr);
}

/**
 * Fails the gate when a found lockfile went unread or the run scanned none (ADR-0026).
 * @param {ScanReport} report
 * @param {boolean} allowSkips Turns the unread code into EXIT_OK.
 * @param {{ write(chunk: string): unknown }} stderr
 * @returns {number} EXIT_UNREAD or EXIT_OK.
 */
function unreadExit(report, allowSkips, stderr) {
  const { unreadLockfiles } = report.summary;
  const scanned = report.repos.some((repo) => (repo.lockfiles ?? []).some((lockfile) => lockfile.status === 'scanned'));
  if (unreadLockfiles === 0 && scanned) return EXIT_OK;
  const cause = unreadLockfiles > 0
    ? `${unreadLockfiles} ${unreadLockfiles === 1 ? 'lockfile' : 'lockfiles'} could not be read. The report names each one.`
    : 'no lockfile was scanned.';
  if (allowSkips) {
    stderr.write(`Note: ${cause}\n`);
    return EXIT_OK;
  }
  stderr.write(`Gate failed: ${cause} Pass --allow-skips to exit 0.\n`);
  return EXIT_UNREAD;
}

/**
 * Writes the report and each SBOM, then prints their paths and the decision counts.
 * @param {ScanReport} report
 * @param {{ out: string, sbom: boolean, sarif?: boolean, vex?: boolean, sbomWriter?: typeof writeSboms, sarifWriter?: typeof writeSarifs, vexWriter?: typeof writeVexes }} options The writers are replaceable in tests.
 * @param {{ write(chunk: string): unknown }} stdout
 * @param {{ write(chunk: string): unknown }} stderr
 * @param {string | undefined} token
 * @returns {Promise<number>} EXIT_OK, or the usage code if the write failed.
 */
async function writeAndPrint(report, { out, sbom, sarif = true, vex = true, sbomWriter = writeSboms, sarifWriter = writeSarifs, vexWriter = writeVexes }, stdout, stderr, token) {
  let jsonPath;
  let mdPath;
  /** @type {string[]} */
  let sbomPaths = [];
  try {
    ({ jsonPath, mdPath } = await writeReport(report, out));
  } catch (error) {
    return scanFailed(stderr, error, token);
  }
  stdout.write(`JSON report: ${jsonPath}\nMarkdown report: ${mdPath}\n`);
  if (sbom) {
    try {
      sbomPaths = await sbomWriter(report, out, path.basename(jsonPath, '.json'));
    } catch (error) {
      // The reports exist, so the run prints their paths and then fails on the SBOM alone.
      const text = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
      stderr.write(`SBOM write failed. ${redact(text, token)}\n`);
      return EXIT_USAGE;
    }
  }
  /** @type {string[]} */
  let sarifPaths = [];
  if (sarif) {
    try {
      sarifPaths = await sarifWriter(report, out, path.basename(jsonPath, '.json'));
    } catch (error) {
      const text = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
      for (const sbomPath of sbomPaths) stdout.write(`SBOM: ${sbomPath}\n`);
      stderr.write(`SARIF write failed. ${redact(text, token)}\n`);
      return EXIT_USAGE;
    }
  }
  /** @type {string[]} */
  let vexPaths = [];
  if (vex) {
    try {
      vexPaths = await vexWriter(report, out, path.basename(jsonPath, '.json'));
    } catch (error) {
      const text = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
      for (const sbomPath of sbomPaths) stdout.write(`SBOM: ${sbomPath}\n`);
      for (const sarifPath of sarifPaths) stdout.write(`SARIF: ${sarifPath}\n`);
      stderr.write(`VEX write failed. ${redact(text, token)}\n`);
      return EXIT_USAGE;
    }
  }
  const { allow, warn, block } = report.summary;
  for (const sbomPath of sbomPaths) stdout.write(`SBOM: ${sbomPath}\n`);
  for (const sarifPath of sarifPaths) stdout.write(`SARIF: ${sarifPath}\n`);
  for (const vexPath of vexPaths) stdout.write(`VEX: ${vexPath}\n`);
  stdout.write(`Decisions: allow ${allow}, warn ${warn}, block ${block}\n`);
  return EXIT_OK;
}

/**
 * Tells whether this file runs as the entry script, through a symlink or not.
 * @returns {boolean}
 */
function isEntryScript() {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return import.meta.url === pathToFileURL(realpathSync(entry)).href;
  } catch {
    return false;
  }
}

/**
 * Reports an unexpected error without a stack trace and without the token.
 * It returns the usage code, so a crash never reads as a block.
 * @param {{ write(chunk: string): unknown }} stderr
 * @param {unknown} error
 * @param {string | undefined} token
 * @returns {number}
 */
function scanFailed(stderr, error, token) {
  const text = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  stderr.write(`Scan failed. ${redact(text, token)}\n`);
  return EXIT_USAGE;
}

/**
 * Makes a stream ignore EPIPE, which it raises when the reader closes the pipe.
 * The exit code then follows the scan. Any other stream error goes to onFailure.
 * @param {{ on(event: 'error', listener: (error: NodeJS.ErrnoException) => void): unknown }} stream
 * @param {(error: NodeJS.ErrnoException) => void} [onFailure] Defaults to setting exit code 2.
 * @returns {void}
 */
export function ignoreBrokenPipe(stream, onFailure = () => {
  process.exitCode = EXIT_USAGE;
}) {
  stream.on('error', (error) => {
    if (error?.code === 'EPIPE') return;
    onFailure(error);
  });
}

/**
 * Replaces the token, and the token without its outer whitespace, with a marker.
 * @param {string} text
 * @param {string | undefined} token
 * @returns {string}
 */
/**
 * Builds the scan log writer. Each line passes through redact before it reaches stderr.
 * @param {{ write: (text: string) => unknown }} stderr
 * @param {string | undefined} token
 * @returns {(line: string) => void}
 */
export function scanLog(stderr, token) {
  return (line) => {
    stderr.write(`${redact(String(line), token)}\n`);
  };
}

/** @param {string} text @param {string | undefined} token */
function redact(text, token) {
  let safe = text;
  for (const value of [token, token?.trim()]) {
    if (value) safe = safe.replaceAll(value, '[redacted]');
  }
  return safe;
}

if (isEntryScript()) {
  ignoreBrokenPipe(process.stdout);
  ignoreBrokenPipe(process.stderr);
  const code = await main(process.argv.slice(2), process.env, {
    stdout: process.stdout,
    stderr: process.stderr,
    fetch: globalThis.fetch,
  });
  // A stream error before this point has already set exit code 2. It stays.
  if (process.exitCode === undefined) process.exitCode = code;
}
