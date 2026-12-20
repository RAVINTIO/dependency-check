// Runs one scan: finds each lockfile, prepares the checks, scores each package version, and builds the report.
// The scan never logs the token and never sends it to OSV, EPSS, or KEV.

import { readFile } from 'node:fs/promises';

import { RateLimitError } from './github.mjs';
import { LockfileError } from './lockfile.mjs';
import { scorePackage, prepareChecks, DEFAULT_WARN_THRESHOLD } from './score.mjs';
import { PACKAGE_CONCURRENCY, limitPerHost, mapLimit } from './limit.mjs';
import { buildReport } from './report.mjs';
import { OSV_API_BASE } from './osv.mjs';
import { EPSS_API_BASE } from './epss.mjs';
import { KEV_URL } from './kev.mjs';
import { REGISTRY_URL } from './registry.mjs';
import { POPULAR_URL } from './popular.mjs';
import { DEPSDEV_URL } from './depsdev.mjs';
import { createRemoteReader } from './stackage.mjs';
import { createActionTagReader } from './action-tags.mjs';
import { NO_LOCKFILE, RATE_LIMITED, checkLocalFolder, expandWorkspaces, readCompanion } from './scan/local.mjs';
import { githubSources, localSources } from './scan/sources.mjs';
import { ALLOWLIST_ID, ALLOWLIST_REASON, createAllowList } from './scan/allowlist.mjs';
import { defaultChecks } from './scan/checks.mjs';

export { NO_LOCKFILE, TREE_TRUNCATED, WALK_INCOMPLETE, MAVEN_OFF, RATE_LIMITED, LIMIT_REACHED, SYMLINK } from './scan/local.mjs';
export { openFailureReason, readLocalLockfile, checkLocalFolder } from './scan/local.mjs';
export { ALLOWLIST_ID, ALLOWLIST_REASON, splitPackageSpec } from './scan/allowlist.mjs';
export { releaseInfoClients } from './scan/checks.mjs';

/** @typedef {import('./score.mjs').Check} Check */
/** @typedef {import('./report.mjs').RepoEntry} RepoEntry */
/** @typedef {import('./report.mjs').ScanReport} ScanReport */

const TOOL_NAME = 'dependency-check';
/** @typedef {import('./scan/local.mjs').LockfileItem} LockfileItem */
/** @typedef {import('./scan/local.mjs').LockfileSource} LockfileSource */
/** @typedef {import('./scan/allowlist.mjs').AllowList} AllowList */

const PACKAGE_JSON_URL = new URL('../../../package.json', import.meta.url);
const MIN_WARN_THRESHOLD = 1;
const MAX_WARN_THRESHOLD = 100;

/**
 * @typedef {object} ScanOptions
 * @property {string} [token] The GitHub token. A local scan needs none.
 * @property {typeof globalThis.fetch} [fetch]
 * @property {string} [apiBase]
 * @property {string} [path] A local folder to search for lockfiles. It replaces the GitHub scan.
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
 * @property {import('./maven-tree.mjs').MavenResolver} [resolveMaven] Resolves a local root `pom.xml` folder. Without it, each root `pom.xml` skips (ADR-0037).
 * @property {import('./sbt-classpath.mjs').SbtResolver} [resolveSbt] Resolves a local root `build.sbt` folder. Without it, each root `build.sbt` skips (ADR-0063).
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

/**
 * Scans each lockfile of one repo. Each lockfile gets its own check context and direct set.
 * The import read runs once, when the first lockfile parses (ADR-0026).
 * @param {LockfileSource} source
 * @param {{ checks: Check[], warnThreshold: number, imports: boolean, allow: AllowList, readRemote: ReturnType<typeof createRemoteReader>, readTags: ReturnType<typeof createActionTagReader> }} policy
 * @returns {Promise<RepoEntry>}
 */
async function scanRepo({ fullName, archived, lockfiles, unread, readImports }, { checks, warnThreshold, imports: importsOn, allow, readRemote, readTags }) {
  /** @type {import('./report.mjs').LockfileEntry[]} */
  const entries = [];
  /** @type {import('./report.mjs').PackageEntry[]} */
  const packages = [];
  /** @type {import('./imports.mjs').ImportResult | null} */
  let imports = null;
  const skip = (/** @type {LockfileItem} */ item, /** @type {string} */ reason) =>
    entries.push({ path: item.path, ecosystem: item.adapter.id, status: 'skipped', reason });

  // A rate limit keeps the lockfiles this repo scanned so far for the partial report (ADR-0014).
  const withPartial = async (/** @type {number} */ index, /** @type {() => Promise<any>} */ step) => {
    try {
      return await step();
    } catch (error) {
      if (error instanceof RateLimitError) {
        for (const rest of lockfiles.slice(index)) skip(rest, RATE_LIMITED);
        const partial = repoEntry(fullName, archived, entries, packages, imports);
        /** @type {RateLimitError & { partialRepo?: RepoEntry }} */ (error).partialRepo = partial;
      }
      throw error;
    }
  };

  for (const [index, item] of lockfiles.entries()) {
    const { text, reason } = await withPartial(index, () => item.read());
    if (text === null) {
      skip(item, reason ?? NO_LOCKFILE);
      continue;
    }
    const name = /** @type {string} */ (item.path.split('/').at(-1));
    const companion = item.adapter.manifestFor(name, text);
    let { manifest, note: readNote } = companion ? await withPartial(index, () => readCompanion(item, companion)) : { manifest: null, note: undefined };
    if (name === 'yarn.lock' && manifest?.workspaces && item.listPaths) ({ manifest, note: readNote } = await withPartial(index, () => expandWorkspaces(item, manifest)));
    // A pinned remote file, such as a Stackage snapshot, comes from the feed fetch with no token (ADR-0047).
    const spec = item.adapter.remoteFor?.(name, text) ?? null;
    const remote = spec ? await readRemote(spec) : null;
    let parsed;
    try {
      parsed = item.adapter.parse(text, { name, manifest, remote });
    } catch (error) {
      if (!(error instanceof LockfileError)) throw error;
      skip(item, `invalid lockfile: ${error.message}`);
      continue;
    }
    // A commit-pinned action reads its tags through the feed fetch, with no token (ADR-0051).
    if (item.adapter.resolvePins) {
      const pinned = await item.adapter.resolvePins(parsed.packages, readTags);
      parsed = { ...parsed, packages: pinned.packages, note: pinned.note ?? parsed.note };
    }
    const note = readNote ?? parsed.note;
    imports ??= importsOn && readImports ? await readImports() : { status: 'skipped', reason: IMPORTS_OFF };
    const context = { repo: fullName, lockfile: item.path, imports, rootDependencies: new Set(parsed.rootDependencies) };
    const failed = await prepareChecks(checks, parsed.packages, context);
    // Up to PACKAGE_CONCURRENCY packages score at once. mapLimit keeps the lockfile order (ADR-0083).
    const results = await mapLimit(parsed.packages, PACKAGE_CONCURRENCY, (pkg) => scorePackage(pkg, { checks, warnThreshold, context, failed }));
    for (const [index, pkg] of parsed.packages.entries()) {
      const scored = results[index];
      const { score, findings } = scored;
      let { decision } = scored;
      // An allowlist entry relaxes a warn, never a block, and leaves the score for the audit (ADR-0024).
      if (allow.matches(pkg) && decision !== 'block') {
        decision = 'allow';
        findings.push({ checkId: ALLOWLIST_ID, severity: 'info', points: 0, reason: ALLOWLIST_REASON });
      }
      const { name, version, ecosystem, direct, dev, depth, license, integrity } = pkg;
      packages.push({ name, version, ecosystem, lockfile: item.path, direct, dev, depth, license, integrity, score, decision, findings });
    }
    entries.push({ path: item.path, ecosystem: item.adapter.id, status: 'scanned', ...(note ? { note } : {}) });
  }
  for (const { path: unreadPath, ecosystem, reason } of unread) {
    entries.push({ path: unreadPath, ecosystem, status: 'skipped', reason });
  }
  return repoEntry(fullName, archived, entries, packages, imports);
}

/**
 * Builds a repo entry. A repo with no parsed lockfile reads skipped, with the first skip reason.
 * @param {string} fullName
 * @param {boolean} archived
 * @param {import('./report.mjs').LockfileEntry[]} entries
 * @param {import('./report.mjs').PackageEntry[]} packages
 * @param {import('./imports.mjs').ImportResult | null} imports Null when no lockfile parsed.
 * @returns {RepoEntry}
 */
function repoEntry(fullName, archived, entries, packages, imports) {
  if (imports === null) {
    const first = entries.find((entry) => entry.status === 'skipped');
    return { fullName, archived, status: 'skipped', reason: first?.reason ?? NO_LOCKFILE, lockfiles: entries, packages: [] };
  }
  const importScan = imports.status === 'read' ? { status: imports.status, files: imports.files } : imports;
  return { fullName, archived, status: 'scanned', importScan, lockfiles: entries, packages };
}

/** The reason an import scan records when the run turns imports off. */
export const IMPORTS_OFF = 'imports turned off';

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
  resolveMaven,
  resolveSbt,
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
  // Each fetch keeps at most HOST_CONCURRENCY requests in flight per host (ADR-0083).
  const sameFetch = osvFetch === fetch;
  fetch = limitPerHost(fetch);
  osvFetch = sameFetch ? fetch : limitPerHost(osvFetch);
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
  const readRemote = createRemoteReader({ fetch: osvFetch });
  const readTags = createActionTagReader({ fetch: osvFetch });
  const sources =
    localPath === undefined
      ? githubSources({ token: /** @type {string} */ (token), fetch, apiBase }, resolveMaven, resolveSbt)
      : localSources(localPath, resolveMaven, resolveSbt);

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
      let entry;
      try {
        entry = await scanRepo(source, { checks: activeChecks, warnThreshold, imports, allow, readRemote, readTags });
      } finally {
        await source.cleanup?.();
      }
      log(progressLine(entry));
      repos.push(entry);
    }
  } catch (error) {
    // A late rate limit keeps the repos scanned so far, so a block found before it still counts.
    // A repo cut short keeps the lockfiles it scanned before the limit.
    const partialRepo = /** @type {{ partialRepo?: RepoEntry }} */ (error).partialRepo;
    if (error instanceof RateLimitError && partialRepo?.status === 'scanned') repos.push(partialRepo);
    if (error instanceof RateLimitError && repos.length > 0) {
      /** @type {RateLimitError & { partialReport?: ScanReport }} */ (error).partialReport = await report();
    }
    throw error;
  }

  return report();
}