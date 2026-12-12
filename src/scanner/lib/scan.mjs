// Runs one scan: finds each lockfile, scores each package version, and builds the report.
// The scan never logs the token.

import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { listRepos, fetchLockfile } from './github.mjs';
import { parseLockfile, LockfileError } from './lockfile.mjs';
import { scorePackage, DEFAULT_CHECKS, DEFAULT_WARN_THRESHOLD } from './score.mjs';
import { buildReport } from './report.mjs';

/** @typedef {import('./score.mjs').Check} Check */
/** @typedef {import('./report.mjs').RepoEntry} RepoEntry */
/** @typedef {import('./report.mjs').ScanReport} ScanReport */

const TOOL_NAME = 'dependency-check';
const LOCKFILE_NAME = 'package-lock.json';
const NO_LOCKFILE = `no ${LOCKFILE_NAME}`;
const PACKAGE_JSON_URL = new URL('../../../package.json', import.meta.url);

/**
 * @typedef {object} ScanOptions
 * @property {string} [token] The GitHub token. A local scan needs none.
 * @property {typeof globalThis.fetch} [fetch]
 * @property {string} [apiBase]
 * @property {string} [path] A folder that holds a package-lock.json. It replaces the GitHub scan.
 * @property {number} [warnThreshold]
 * @property {Check[]} [checks]
 * @property {() => Date} [now]
 * @property {(line: string) => void} [log] Receives one progress line per repo.
 */

/**
 * Reads the tool version from the repo-root package.json.
 * @returns {Promise<string>}
 */
async function toolVersion() {
  const { version } = JSON.parse(await readFile(PACKAGE_JSON_URL, 'utf8'));
  return version;
}

/**
 * Reads the lockfile in a local folder.
 * @param {string} dir
 * @returns {Promise<string | null>} The lockfile text, or null if the folder has none.
 */
async function readLocalLockfile(dir) {
  try {
    return await readFile(path.join(dir, LOCKFILE_NAME), 'utf8');
  } catch (error) {
    if (/** @type {NodeJS.ErrnoException} */ (error).code === 'ENOENT') return null;
    throw error;
  }
}

/**
 * Builds a skipped repo entry.
 * @param {string} fullName
 * @param {boolean} archived
 * @param {string} reason
 * @returns {RepoEntry}
 */
function skipped(fullName, archived, reason) {
  return { fullName, archived, status: 'skipped', reason, packages: [] };
}

/**
 * Parses one lockfile and scores each package version in it.
 * @param {{ fullName: string, archived: boolean, text: string | null }} source
 * @param {{ checks: Check[], warnThreshold: number }} policy
 * @returns {Promise<RepoEntry>}
 */
async function scanLockfile({ fullName, archived, text }, { checks, warnThreshold }) {
  if (text === null) return skipped(fullName, archived, NO_LOCKFILE);

  let lockfile;
  try {
    lockfile = parseLockfile(text);
  } catch (error) {
    if (error instanceof LockfileError) return skipped(fullName, archived, `invalid lockfile: ${error.message}`);
    throw error;
  }

  const context = { repo: fullName };
  const packages = [];
  for (const pkg of lockfile.packages) {
    const { score, decision, findings } = await scorePackage(pkg, { checks, warnThreshold, context });
    const { name, version, direct, dev, depth } = pkg;
    packages.push({ name, version, direct, dev, depth, score, decision, findings });
  }
  return { fullName, archived, status: 'scanned', packages };
}

/**
 * Describes the outcome for one repo in a single progress line.
 * @param {RepoEntry} entry
 * @returns {string}
 */
function progressLine(entry) {
  if (entry.status === 'skipped') return `skipped ${entry.fullName}: ${entry.reason}`;
  return `scanned ${entry.fullName}: ${entry.packages.length} package versions`;
}

/**
 * Runs the scan on a local folder or on every repo the token can reach.
 * An AuthError or a RateLimitError stops the scan and propagates.
 * @param {ScanOptions} options
 * @returns {Promise<ScanReport>}
 */
export async function runScan({
  token,
  fetch = globalThis.fetch,
  apiBase,
  path: localPath,
  warnThreshold = DEFAULT_WARN_THRESHOLD,
  checks = DEFAULT_CHECKS,
  now = () => new Date(),
  log = () => {},
}) {
  const policy = { checks, warnThreshold };
  /** @type {RepoEntry[]} */
  const repos = [];

  if (localPath !== undefined) {
    const text = await readLocalLockfile(localPath);
    const entry = await scanLockfile({ fullName: `local:${localPath}`, archived: false, text }, policy);
    log(progressLine(entry));
    repos.push(entry);
  } else {
    const client = { token: /** @type {string} */ (token), fetch, apiBase };
    for (const repo of await listRepos(client)) {
      const text = await fetchLockfile({ ...client, repo });
      const entry = await scanLockfile({ fullName: repo.fullName, archived: repo.archived, text }, policy);
      log(progressLine(entry));
      repos.push(entry);
    }
  }

  return buildReport({
    repos,
    warnThreshold,
    generatedAt: now().toISOString(),
    tool: { name: TOOL_NAME, version: await toolVersion() },
  });
}
