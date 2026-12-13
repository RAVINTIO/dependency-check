// Runs one scan: finds each lockfile, prepares the checks, scores each package version, and builds the report.
// The scan never logs the token and never sends it to OSV, EPSS, or KEV.

import { constants } from 'node:fs';
import { open, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

import {
  listRepos,
  fetchLockfile,
  GitHubError,
  AuthError,
  RateLimitError,
  LockfileTooLargeError,
} from './github.mjs';
import { parseLockfile, LockfileError, MAX_LOCKFILE_CHARS } from './lockfile.mjs';
import { scorePackage, prepareChecks, DEFAULT_CHECKS, DEFAULT_WARN_THRESHOLD } from './score.mjs';
import { buildReport } from './report.mjs';
import { createOsvClient, OSV_API_BASE } from './osv.mjs';
import { createEpssClient, EPSS_API_BASE } from './epss.mjs';
import { createKevClient, KEV_URL } from './kev.mjs';
import { createKnownVulnerabilityCheck } from './checks/known-vulnerability.mjs';
import { createRegistryClient, REGISTRY_URL } from './registry.mjs';
import { createRegistryIdentityCheck } from './checks/registry-identity.mjs';
import { createPopularClient, POPULAR_URL } from './popular.mjs';
import { createNameTrapsCheck } from './checks/name-traps.mjs';
import { createAttestationClient } from './attestations.mjs';
import { createBuildProvenanceCheck } from './checks/build-provenance.mjs';
import { createSourceDiffCheck } from './checks/source-diff.mjs';
import { createSourceTreeClient } from './source-tree.mjs';
import { createTarballClient } from './tarball.mjs';
import { createDepsDevClient, DEPSDEV_URL } from './depsdev.mjs';
import { createMaintenanceHealthCheck } from './checks/maintenance-health.mjs';
import { createReleaseBehaviourCheck } from './checks/release-behaviour.mjs';
import { createCapabilityDiffCheck } from './checks/capability-diff.mjs';
import { createLicenceCheck } from './checks/licence.mjs';
import { createUnusedDependencyCheck } from './checks/unused-dependency.mjs';
import { readFolderImports } from './imports.mjs';
import { createRepoArchiveClient } from './repo-archive.mjs';
import { createReputationCheck } from './checks/reputation.mjs';
import { createNpmSearchClient } from './npmsearch.mjs';

/** @typedef {import('./score.mjs').Check} Check */
/** @typedef {import('./report.mjs').RepoEntry} RepoEntry */
/** @typedef {import('./report.mjs').ScanReport} ScanReport */

const TOOL_NAME = 'dependency-check';
const LOCKFILE_NAME = 'package-lock.json';
const NO_LOCKFILE = `no ${LOCKFILE_NAME}`;
const NOT_A_FILE = `${LOCKFILE_NAME} is not a file`;
const TOO_LARGE = `lockfile is larger than ${MAX_LOCKFILE_CHARS} bytes`;
const CHANGED = `${LOCKFILE_NAME} changed during the read`;
const PACKAGE_JSON_URL = new URL('../../../package.json', import.meta.url);
const MIN_WARN_THRESHOLD = 1;
const MAX_WARN_THRESHOLD = 100;

/**
 * @typedef {object} ScanOptions
 * @property {string} [token] The GitHub token. A local scan needs none.
 * @property {typeof globalThis.fetch} [fetch]
 * @property {string} [apiBase]
 * @property {string} [path] A folder that holds a package-lock.json. It replaces the GitHub scan.
 * @property {number} [warnThreshold] A whole number from 1 to 100. It defaults to DEFAULT_WARN_THRESHOLD.
 * @property {Check[]} [checks] Replaces the default checks, which include the known-vulnerability, registry-identity, and name-traps checks.
 * @property {string} [osvApiBase]
 * @property {typeof globalThis.fetch} [osvFetch] The fetch for OSV, EPSS, KEV, popular list, and npm registry calls. It defaults to `fetch`.
 * @property {string} [epssApiBase]
 * @property {string} [kevUrl]
 * @property {string} [registryUrl] The npm registry base URL. Registry calls go through `osvFetch`.
 * @property {string} [popularUrl] The popular names list URL. The call goes through `osvFetch`.
 * @property {boolean} [publicLookup] Looks up private-host names on the public registry. True by default (ADR-0016).
 * @property {boolean} [sourceDiff] Compares verified tarballs with their source commit. True by default (ADR-0018).
 * @property {boolean} [capabilityDiff] Compares the code of each recent release with its previous release. True by default (ADR-0021).
 * @property {boolean} [reputation] Weighs the downloads and dependents of each young package. True by default (ADR-0022).
 * @property {readonly string[]} [allowLicences] Licence ids the licence check treats as approved (ADR-0023).
 * @property {readonly string[]} [allowPackages] `NAME` or `NAME@VERSION` entries that decide allow unless a finding blocks (ADR-0024).
 * @property {boolean} [imports] Reads the source imports of each repo. True by default (ADR-0024).
 * @property {string} [depsDevUrl] The deps.dev API base URL. deps.dev calls go through `osvFetch`.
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

/** Open errors that a retry cannot fix. Each one skips the repo (ADR-0014). */
const LASTING_OPEN_ERRORS = new Set(['ELOOP', 'EACCES', 'EPERM', 'ENAMETOOLONG', 'ENOTDIR']);

/**
 * Names the skip reason for a lockfile that fails to open, or returns null for an
 * error that a retry may fix, such as EMFILE. That error stops the scan with exit 2.
 * @param {string | undefined} code
 * @returns {string | null}
 */
export function openFailureReason(code) {
  return code !== undefined && LASTING_OPEN_ERRORS.has(code) ? `${LOCKFILE_NAME} could not be opened (${code})` : null;
}

/**
 * Reads the lockfile in a local folder. It opens the file once without blocking,
 * then checks the type and size on that handle. A FIFO, a directory, or a huge
 * file never reaches a read, even if the path changes after the check.
 * @param {string} dir
 * @returns {Promise<{ text: string | null, reason?: string }>} The text, or null with the skip reason.
 */
async function readLocalLockfile(dir) {
  const file = path.join(dir, LOCKFILE_NAME);
  let handle;
  try {
    handle = await open(file, constants.O_RDONLY | constants.O_NONBLOCK);
  } catch (error) {
    const code = /** @type {NodeJS.ErrnoException} */ (error).code;
    if (code === 'ENOENT') return { text: null };
    if (code === 'EISDIR') return { text: null, reason: NOT_A_FILE };
    const reason = openFailureReason(code);
    if (reason === null) throw error;
    return { text: null, reason };
  }
  try {
    const info = await handle.stat();
    if (!info.isFile()) return { text: null, reason: NOT_A_FILE };
    if (info.size > MAX_LOCKFILE_CHARS) return { text: null, reason: TOO_LARGE };
    // Read one byte past the stat size. A file that grew after the stat then skips.
    const buffer = Buffer.alloc(info.size + 1);
    let length = 0;
    for (;;) {
      const { bytesRead } = await handle.read(buffer, length, buffer.length - length, length);
      if (bytesRead === 0) break;
      length += bytesRead;
      if (length > info.size) return { text: null, reason: CHANGED };
    }
    return { text: buffer.toString('utf8', 0, length) };
  } finally {
    await handle.close();
  }
}

/**
 * @typedef {object} LockfileSource
 * @property {string} fullName
 * @property {boolean} archived
 * @property {string | null} text The lockfile text, or null if the repo has none.
 * @property {string} [reason] Why the lockfile is missing, when the fetch failed.
 * @property {() => Promise<import('./imports.mjs').ImportResult>} [readImports] Reads the source imports of the repo.
 */

/**
 * Checks that the --path value names a folder that exists.
 * An empty value counts as missing.
 * @param {string} dir
 * @returns {Promise<void>}
 * @throws {Error} If the folder is missing or is not a folder.
 */
export async function checkLocalFolder(dir) {
  const missing = new Error(`--path folder not found: ${dir}`);
  if (dir === '') throw missing;
  let info;
  try {
    info = await stat(dir);
  } catch (error) {
    const code = /** @type {NodeJS.ErrnoException} */ (error).code;
    if (code === 'ENOENT' || code === 'ENOTDIR') throw missing;
    throw error;
  }
  if (!info.isDirectory()) throw new Error(`--path is not a folder: ${dir}`);
}

/**
 * Yields the lockfile of a local folder as one source.
 * @param {string} dir
 * @returns {AsyncGenerator<LockfileSource>}
 */
async function* localSources(dir) {
  yield { fullName: `local:${dir}`, archived: false, ...(await readLocalLockfile(dir)), readImports: () => readFolderImports(dir) };
}

/**
 * Yields the lockfile of each repo the token can reach, one fetch at a time.
 * @param {import('./github.mjs').ClientOptions} client
 * @returns {AsyncGenerator<LockfileSource>}
 */
async function* githubSources(client) {
  const archives = createRepoArchiveClient(client);
  for (const repo of await listRepos(client)) {
    const { fullName, archived } = repo;
    const [owner, name] = fullName.split('/');
    const readImports = () => archives.imports(owner ?? '', name ?? '');
    try {
      yield { fullName, archived, text: await fetchLockfile({ ...client, repo }), readImports };
    } catch (error) {
      // One failing repo must not stop the scan. Auth and rate limit errors stop it for every repo.
      if (error instanceof AuthError || error instanceof RateLimitError) throw error;
      yield { fullName, archived, text: null, reason: fetchFailure(error) };
    }
  }
}

/**
 * Names a failed lockfile fetch without its message, which may hold request detail.
 * @param {unknown} error
 * @returns {string}
 */
function fetchFailure(error) {
  if (error instanceof LockfileTooLargeError) return TOO_LARGE;
  if (error instanceof GitHubError) return `GitHub error ${error.status}`;
  const name = error instanceof Error ? error.name : 'unknown error';
  return `lockfile fetch failed: ${name}`;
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
 * Parses one lockfile, prepares the checks once, and scores each package version in it.
 * @param {LockfileSource} source
 * @param {{ checks: Check[], warnThreshold: number, imports: boolean, allow: AllowList }} policy
 * @returns {Promise<RepoEntry>}
 */
async function scanLockfile({ fullName, archived, text, reason, readImports }, { checks, warnThreshold, imports: importsOn, allow }) {
  if (text === null) return skipped(fullName, archived, reason ?? NO_LOCKFILE);

  let lockfile;
  try {
    lockfile = parseLockfile(text);
  } catch (error) {
    if (error instanceof LockfileError) return skipped(fullName, archived, `invalid lockfile: ${error.message}`);
    throw error;
  }

  const imports = importsOn && readImports ? await readImports() : { status: 'skipped', reason: IMPORTS_OFF };
  const importScan = imports.status === 'read' ? { status: imports.status, files: imports.files } : imports;
  const context = { repo: fullName, imports, rootDependencies: new Set(lockfile.rootDependencies) };
  const failed = await prepareChecks(checks, lockfile.packages, context);
  const packages = [];
  for (const pkg of lockfile.packages) {
    const scored = await scorePackage(pkg, { checks, warnThreshold, context, failed });
    const { score, findings } = scored;
    let { decision } = scored;
    // An allowlist entry relaxes a warn, never a block, and leaves the score for the audit (ADR-0024).
    if (allow.matches(pkg) && decision !== 'block') {
      decision = 'allow';
      findings.push({ checkId: ALLOWLIST_ID, severity: 'info', points: 0, reason: ALLOWLIST_REASON });
    }
    const { name, version, direct, dev, depth, license, integrity } = pkg;
    packages.push({ name, version, direct, dev, depth, license, integrity, score, decision, findings });
  }
  return { fullName, archived, status: 'scanned', importScan, packages };
}

/** The reason an import scan records when the run turns imports off. */
export const IMPORTS_OFF = 'imports turned off';
export const ALLOWLIST_ID = 'allowlist';
export const ALLOWLIST_REASON = 'on the allowlist';

/** @typedef {{ matches(pkg: { name: string, version: string }): boolean }} AllowList */

/**
 * Splits an allowlist entry into its name and optional version. A scoped name keeps its first `@`.
 * @param {string} spec
 * @returns {{ name: string, version: string | null }}
 */
export function splitPackageSpec(spec) {
  const at = spec.indexOf('@', 1);
  return at === -1 ? { name: spec, version: null } : { name: spec.slice(0, at), version: spec.slice(at + 1) };
}

/**
 * Builds the allowlist of one run.
 * @param {readonly string[]} specs
 * @returns {AllowList}
 */
function createAllowList(specs) {
  const names = new Set();
  const versions = new Set();
  for (const spec of specs) {
    const { name, version } = splitPackageSpec(spec);
    if (version === null) names.add(name);
    else versions.add(`${name}@${version}`);
  }
  return { matches: (pkg) => names.has(pkg.name) || versions.has(`${pkg.name}@${pkg.version}`) };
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
 * @typedef {object} FeedOptions
 * @property {typeof globalThis.fetch} fetch The fetch for OSV, EPSS, and KEV. It never holds the GitHub token.
 * @property {string} osvApiBase
 * @property {string} epssApiBase
 * @property {string} kevUrl
 * @property {string} registryUrl
 * @property {string} popularUrl
 * @property {boolean} publicLookup
 * @property {() => Date} now
 * @property {{ fetch: typeof globalThis.fetch, apiBase?: string, token?: string }} github
 *   The GitHub fetch, API base, and token, used for source commit trees only.
 * @property {boolean} sourceDiff Whether the source-diff check runs.
 * @property {string} depsDevUrl
 * @property {boolean} capabilityDiff Whether the capability-diff check runs.
 * @property {boolean} reputation Whether the reputation check runs.
 * @property {readonly string[]} allowLicences Licence ids the licence check treats as approved.
 */

/**
 * Builds the default checks with one client per feed, so every cache spans the run.
 * Each registry check has its own registry client. Only the source tree client gets the GitHub token.
 * @param {FeedOptions} feeds
 * @returns {Check[]}
 */
function defaultChecks({ fetch, osvApiBase, epssApiBase, kevUrl, registryUrl, popularUrl, publicLookup, now, github, sourceDiff, depsDevUrl, capabilityDiff, reputation, allowLicences }) {
  const client = createOsvClient({ fetch, apiBase: osvApiBase });
  const epss = createEpssClient({ fetch, apiBase: epssApiBase });
  const kev = createKevClient({ fetch, url: kevUrl });
  const registry = createRegistryClient({ fetch, url: registryUrl });
  const popular = createPopularClient({ fetch, url: popularUrl });
  // Public lookups of private names get their own client, so their failure never stops identity lookups.
  const publicNames = createRegistryClient({ fetch, url: registryUrl });
  const attestations = createAttestationClient({ fetch, url: registryUrl });
  // Source diff and capability diff share one tarball client, so each tarball downloads once per run.
  const tarballs = createTarballClient({ fetch, url: registryUrl });
  return [
    ...DEFAULT_CHECKS,
    createKnownVulnerabilityCheck({ client, epss, kev }),
    createRegistryIdentityCheck({ client: registry, now }),
    createNameTrapsCheck({ popular, registry: publicNames, publicLookup }),
    createBuildProvenanceCheck({ registry, attestations }),
    createSourceDiffCheck({
      registry,
      attestations,
      tarballs,
      sourceTrees: createSourceTreeClient(github),
      enabled: sourceDiff,
    }),
    createMaintenanceHealthCheck({ registry, depsdev: createDepsDevClient({ fetch, url: depsDevUrl }), now }),
    createReleaseBehaviourCheck({ registry, now }),
    createCapabilityDiffCheck({ registry, tarballs, now, enabled: capabilityDiff }),
    createReputationCheck({ registry, search: createNpmSearchClient({ fetch, url: registryUrl }), now, enabled: reputation }),
    createLicenceCheck({ registry, allowLicences }),
    createUnusedDependencyCheck(),
  ];
}

/**
 * Runs the scan on a local folder or on every repo the token can reach.
 * An AuthError, a RateLimitError, or a failed repo list stops the scan and propagates.
 * A RateLimitError after at least one repo carries the partial report on `partialReport`.
 * Any other GitHub error on one repo marks that repo as skipped.
 * @param {ScanOptions} options
 * @returns {Promise<ScanReport>}
 * @throws {RangeError} If warnThreshold is not a whole number from 1 to 100.
 * @throws {Error} If path is set and names no folder.
 */
export async function runScan({
  token,
  fetch = globalThis.fetch,
  apiBase,
  path: localPath,
  warnThreshold = DEFAULT_WARN_THRESHOLD,
  checks,
  osvApiBase = OSV_API_BASE,
  osvFetch = fetch,
  epssApiBase = EPSS_API_BASE,
  kevUrl = KEV_URL,
  registryUrl = REGISTRY_URL,
  popularUrl = POPULAR_URL,
  publicLookup = true,
  sourceDiff = true,
  depsDevUrl = DEPSDEV_URL,
  capabilityDiff = true,
  reputation = true,
  allowLicences = [],
  allowPackages = [],
  imports = true,
  now = () => new Date(),
  log = () => {},
}) {
  if (
    !Number.isInteger(warnThreshold) ||
    warnThreshold < MIN_WARN_THRESHOLD ||
    warnThreshold > MAX_WARN_THRESHOLD
  ) {
    throw new RangeError(`warnThreshold must be a whole number from ${MIN_WARN_THRESHOLD} to ${MAX_WARN_THRESHOLD}`);
  }
  if (localPath !== undefined) await checkLocalFolder(localPath);
  const activeChecks = checks ?? defaultChecks({
      fetch: osvFetch,
      osvApiBase,
      epssApiBase,
      kevUrl,
      registryUrl,
      popularUrl,
      publicLookup,
      now,
      github: { fetch, apiBase, token },
      sourceDiff,
      depsDevUrl,
      capabilityDiff,
      reputation,
      allowLicences,
    });
  const allow = createAllowList(allowPackages);
  const sources =
    localPath === undefined
      ? githubSources({ token: /** @type {string} */ (token), fetch, apiBase })
      : localSources(localPath);

  /** @type {RepoEntry[]} */
  const repos = [];
  const report = async () =>
    buildReport({
      repos,
      warnThreshold,
      generatedAt: now().toISOString(),
      tool: { name: TOOL_NAME, version: await toolVersion() },
    });
  try {
    for await (const source of sources) {
      const entry = await scanLockfile(source, { checks: activeChecks, warnThreshold, imports, allow });
      log(progressLine(entry));
      repos.push(entry);
    }
  } catch (error) {
    // A late rate limit keeps the repos scanned so far, so a block found before it still counts.
    if (error instanceof RateLimitError && repos.length > 0) {
      /** @type {RateLimitError & { partialReport?: ScanReport }} */ (error).partialReport = await report();
    }
    throw error;
  }

  return report();
}
