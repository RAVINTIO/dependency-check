// Runs one scan: finds each lockfile, prepares the checks, scores each package version, and builds the report.
// The scan never logs the token and never sends it to OSV, EPSS, or KEV.

import { constants } from 'node:fs';
import { mkdtemp, open, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import {
  listRepos,
  listTree,
  fetchLockfile,
  GitHubError,
  AuthError,
  RateLimitError,
  LockfileTooLargeError,
} from './github.mjs';
import { LockfileError, MAX_LOCKFILE_CHARS } from './lockfile.mjs';
import { ADAPTERS, adapterForPath } from './ecosystems.mjs';
import { ManifestError, parseManifest } from './manifest.mjs';
import { matchWorkspaces, mergeWorkspaces } from './workspaces.mjs';
import { findLockfiles, walkLockfiles } from './lockfile-search.mjs';
import { scorePackage, prepareChecks, DEFAULT_CHECKS, DEFAULT_WARN_THRESHOLD } from './score.mjs';
import { PACKAGE_CONCURRENCY, limitPerHost, mapLimit } from './limit.mjs';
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
import { createSwiftInfoClient } from './swift-info.mjs';
import { createActionsInfoClient } from './actions-info.mjs';
import { createCranInfoClient } from './cran-info.mjs';
import { createHackageInfoClient } from './hackage-info.mjs';
import { identityDataClients, registryDataClients } from './registry-data.mjs';
import { SBT_OFF } from './sbt-classpath.mjs';
import { createPubInfoClient } from './pub-info.mjs';
import { createHexInfoClient } from './hex-info.mjs';
import { createMaintenanceHealthCheck } from './checks/maintenance-health.mjs';
import { createReleaseBehaviourCheck } from './checks/release-behaviour.mjs';
import { createCapabilityDiffCheck } from './checks/capability-diff.mjs';
import { createLicenceCheck } from './checks/licence.mjs';
import { createCppPortsClient } from './cpp-ports.mjs';
import { createPypiInfoClient, createPypiProjectClient } from './pypi-info.mjs';
import { createDepsDevVersionClient } from './depsdev-versions.mjs';
import { createRubyGemsInfoClient } from './rubygems-info.mjs';
import { createPackagistInfoClient } from './packagist-info.mjs';
import { createRemoteReader } from './stackage.mjs';
import { createActionTagReader } from './action-tags.mjs';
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
const TOO_LARGE = `lockfile is larger than ${MAX_LOCKFILE_CHARS} bytes`;

/** The reason a repo with no lockfile records. The gate ignores it (ADR-0026). */
export const NO_LOCKFILE = 'no lockfile';
/** The reason a truncated GitHub tree records for the lockfiles it may hide. */
export const TREE_TRUNCATED = 'file list truncated';
/** The reason an incomplete local walk records for the lockfiles it may hide. */
export const WALK_INCOMPLETE = 'folder walk incomplete';
/** The reason a root `pom.xml` records when the scan runs without `--maven` (ADR-0037). */
export const MAVEN_OFF = 'pom.xml needs the Maven resolver: pass --maven to run it';

/** @param {string} relative */
const isPomPath = (relative) => relative === 'pom.xml' || relative.endsWith('/pom.xml');

/** @param {string} relative */
const isSbtPath = (relative) => relative === 'build.sbt' || relative.endsWith('/build.sbt');
/** The reason each lockfile of a repo records when a rate limit stops the scan before its read. */
export const RATE_LIMITED = 'rate limit reached before the read';
/** The reason each lockfile past the per-repo limit records. */
export const LIMIT_REACHED = 'lockfile limit reached';
/** The reason a lockfile that is a symbolic link records. The scan never follows it out of the root. */
export const SYMLINK = 'is a symbolic link';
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

/** Open errors that a retry cannot fix. Each one skips the repo (ADR-0014). */
const LASTING_OPEN_ERRORS = new Set(['ELOOP', 'EACCES', 'EPERM', 'ENAMETOOLONG', 'ENOTDIR']);

/**
 * Names the skip reason for a lockfile that fails to open, or returns null for an
 * error that a retry may fix, such as EMFILE. That error stops the scan with exit 2.
 * @param {string | undefined} code
 * @returns {string | null}
 */
export function openFailureReason(code, name = LOCKFILE_NAME) {
  return code !== undefined && LASTING_OPEN_ERRORS.has(code) ? `${name} could not be opened (${code})` : null;
}

/**
 * Reads one lockfile in a local folder. It opens the file once without blocking,
 * without following a link, then checks the type and size on that handle. A FIFO, a directory, or a huge
 * file never reaches a read, even if the path changes after the check.
 * @param {string} file The absolute path.
 * @param {string} name The path from the folder root, for the reason.
 * @returns {Promise<LockfileRead>}
 */
export async function readLocalLockfile(file, name) {
  const notAFile = { text: null, reason: `${name} is not a file` };
  let handle;
  try {
    handle = await open(file, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  } catch (error) {
    const code = /** @type {NodeJS.ErrnoException} */ (error).code;
    // O_NOFOLLOW fails with ELOOP on a link, or EMLINK on some BSDs.
    if (code === 'ELOOP' || code === 'EMLINK') return { text: null, reason: `${name} ${SYMLINK}` };
    if (code === 'ENOENT') return { text: null, reason: `${name} could not be opened (ENOENT)`, missing: true };
    if (code === 'EISDIR') return notAFile;
    const reason = openFailureReason(code, name);
    if (reason === null) throw error;
    return { text: null, reason };
  }
  try {
    const info = await handle.stat();
    if (!info.isFile()) return notAFile;
    if (info.size > MAX_LOCKFILE_CHARS) return { text: null, reason: TOO_LARGE };
    // Read one byte past the stat size. A file that grew after the stat then skips.
    const buffer = Buffer.alloc(info.size + 1);
    let length = 0;
    for (;;) {
      const { bytesRead } = await handle.read(buffer, length, buffer.length - length, length);
      if (bytesRead === 0) break;
      length += bytesRead;
      if (length > info.size) return { text: null, reason: `${name} changed during the read` };
    }
    return { text: buffer.toString('utf8', 0, length) };
  } finally {
    await handle.close();
  }
}

/**
 * @typedef {object} LockfileRead
 * @property {string | null} text The lockfile text, or null when the read failed.
 * @property {string} [reason] Why the read failed.
 * @property {true} [missing] Set when the file does not exist, so a companion note can say `not found`.
 */

/**
 * @typedef {object} LockfileItem
 * @property {string} path The path from the repo root.
 * @property {import('./ecosystems.mjs').Adapter} adapter
 * @property {() => Promise<LockfileRead>} read Reads the text on demand, so the scan holds one lockfile at a time.
 * @property {(name: string) => Promise<LockfileRead>} readSibling Reads a file in the lockfile's folder, such as its package.json.
 * @property {() => string[]} [listPaths] Lists the repo's package.json paths, for workspace members (ADR-0048).
 */

/**
 * @typedef {object} UnreadLockfile
 * @property {string} path A path, or a `**` pattern for lockfiles a search could not reach.
 * @property {string} ecosystem
 * @property {string} reason
 */

/**
 * @typedef {object} LockfileSource
 * @property {string} fullName
 * @property {boolean} archived
 * @property {LockfileItem[]} lockfiles The lockfiles to read, shallowest first.
 * @property {UnreadLockfile[]} unread The lockfiles the search found or may hide but the scan won't read.
 * @property {() => Promise<import('./imports.mjs').ImportResult>} [readImports] Reads the source imports of the repo.
 * @property {() => Promise<void>} [cleanup] Removes the repo's scratch folder, if the scan made one (ADR-0052).
 */

/**
 * The unread entries for every lockfile name that a failed or partial search may hide.
 * @param {string} reason
 * @returns {UnreadLockfile[]}
 */
function searchSkips(reason) {
  return ADAPTERS.flatMap((adapter) => [
    ...adapter.lockfileNames.map((name) => ({ path: `**/${name}`, ecosystem: adapter.id, reason })),
    ...(adapter.searchGlob ? [{ path: adapter.searchGlob, ecosystem: adapter.id, reason }] : []),
  ]);
}

/**
 * The unread entries for the lockfiles past the per-repo limit.
 * @param {string[]} overflow
 * @returns {UnreadLockfile[]}
 */
function overflowSkips(overflow) {
  return overflow.map((path) => ({ path, ecosystem: adapterOf(path).id, reason: LIMIT_REACHED }));
}

/**
 * The adapter for a path that the search kept, by its base name.
 * @param {string} relative
 * @returns {import('./ecosystems.mjs').Adapter}
 */
function adapterOf(relative) {
  return /** @type {import('./ecosystems.mjs').Adapter} */ (adapterForPath(relative));
}

/**
 * The path of a file in the same folder as a lockfile.
 * @param {string} lockfilePath
 * @param {string} name
 * @returns {string}
 */
function siblingPath(lockfilePath, name) {
  return `${lockfilePath.slice(0, lockfilePath.lastIndexOf('/') + 1)}${name}`;
}

/**
 * Rewords a lockfile read reason for a companion file, so the note never blames the lockfile.
 * @param {string | undefined} reason
 * @returns {string}
 */
function companionReason(reason) {
  if (reason === TOO_LARGE) return `larger than ${MAX_LOCKFILE_CHARS} bytes`;
  return (reason ?? 'read failed').replace(/^lockfile fetch failed: /, 'fetch failed: ');
}

/**
 * Reads the companion manifest that a lockfile needs (ADR-0027).
 * A missing or unusable manifest gives a note and no manifest, so no package reads direct or dev.
 * @param {LockfileItem} item
 * @param {string} name
 * @returns {Promise<{ manifest: any, note?: string }>}
 */
async function readCompanion(item, name) {
  const { text, reason, missing } = await item.readSibling(name);
  // An optional companion that does not exist leaves the lockfile's own note in place (ADR-0059).
  if (text === null && missing && item.adapter.optionalManifest?.(name)) return { manifest: null, note: undefined };
  if (text === null) return { manifest: null, note: `${name} not read: ${missing ? 'not found' : companionReason(reason)}` };
  try {
    return { manifest: item.adapter.readManifest ? item.adapter.readManifest(name, text) : parseManifest(text) };
  } catch (error) {
    if (!(error instanceof ManifestError) && !(error instanceof LockfileError)) throw error;
    return { manifest: null, note: `${name} not read: ${error.message}` };
  }
}

/**
 * Reads the Yarn workspace member manifests and merges them into the root (ADR-0048).
 * Any unread member keeps the root, so the lockfile keeps its dev-flags-unknown note.
 * @param {LockfileItem} item
 * @param {any} root
 * @returns {Promise<{ manifest: any, note?: string }>}
 */
async function expandWorkspaces(item, root) {
  const base = item.path.slice(0, item.path.lastIndexOf('/') + 1);
  const { paths, overflow } = matchWorkspaces(root.workspaceGlobs, item.listPaths?.() ?? [], base);
  if (overflow || paths.length === 0) return { manifest: root };
  const members = [];
  for (const member of paths) {
    const { text } = await item.readSibling(member.slice(base.length));
    if (text === null) return { manifest: root };
    try {
      members.push(parseManifest(text));
    } catch (error) {
      if (!(error instanceof ManifestError)) throw error;
      return { manifest: root };
    }
  }
  return { manifest: mergeWorkspaces(root, members, true), note: `${members.length} workspace manifests read` };
}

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
 * Yields a local folder as one source, with each lockfile the walk finds.
 * @param {string} dir
 * @param {import('./maven-tree.mjs').MavenResolver | undefined} resolveMaven
 * @param {import('./sbt-classpath.mjs').SbtResolver | undefined} resolveSbt
 * @returns {AsyncGenerator<LockfileSource>}
 */
async function* localSources(dir, resolveMaven, resolveSbt) {
  const walk = await walkLockfiles(dir);
  const lockfiles = walk.lockfiles.map((relative) => ({
    path: relative,
    adapter: adapterOf(relative),
    read: () => {
      const file = path.join(dir, ...relative.split('/'));
      if (isSbtPath(relative)) return resolveSbt ? resolveSbt(path.dirname(file)) : Promise.resolve({ text: null, reason: SBT_OFF });
      if (!isPomPath(relative)) return readLocalLockfile(file, relative);
      // A root pom gives the resolver's tree, and only when the person asked for it (ADR-0037).
      return resolveMaven ? resolveMaven(path.dirname(file)) : Promise.resolve({ text: null, reason: MAVEN_OFF });
    },
    readSibling: (/** @type {string} */ name) => {
      const sibling = siblingPath(relative, name);
      return readLocalLockfile(path.join(dir, ...sibling.split('/')), sibling);
    },
    listPaths: () => walk.manifests,
  }));
  const unread = [...overflowSkips(walk.overflow), ...(walk.complete ? [] : searchSkips(WALK_INCOMPLETE))];
  yield { fullName: `local:${dir}`, archived: false, lockfiles, unread, readImports: () => readFolderImports(dir) };
}

/**
 * Yields each repo the token can reach, with the lockfiles its default branch tree lists.
 * Each lockfile is fetched only when the scan reads it.
 * @param {import('./github.mjs').ClientOptions} client
 * @param {import('./maven-tree.mjs').MavenResolver | undefined} resolveMaven
 * @param {import('./sbt-classpath.mjs').SbtResolver | undefined} resolveSbt
 * @returns {AsyncGenerator<LockfileSource>}
 */
async function* githubSources(client, resolveMaven, resolveSbt) {
  const archives = createRepoArchiveClient(client);
  for (const repo of await listRepos(client)) {
    const { fullName, archived } = repo;
    const [owner, name] = fullName.split('/');
    const readImports = () => archives.imports(owner ?? '', name ?? '');
    // With --maven, the first root pom.xml extracts the repo archive into a scratch folder (ADR-0052).
    /** @type {Promise<{ dir: string, reason?: string }> | null} */
    let checkout = null;
    const scratch = () =>
      (checkout ??= (async () => {
        const dir = await mkdtemp(path.join(tmpdir(), 'dependency-check-repo-'));
        const extracted = await archives.extract(owner ?? '', name ?? '', dir);
        return extracted.ok ? { dir } : { dir, reason: `repo archive not read: ${extracted.reason}` };
      })());
    /** @param {string} relative */
    const resolvePom = async (relative) => {
      if (!resolveMaven) return { text: null, reason: MAVEN_OFF };
      const { dir, reason } = await scratch();
      if (reason) return { text: null, reason };
      return resolveMaven(path.join(dir, ...path.posix.dirname(relative).split('/')));
    };
    /** @param {string} relative */
    const resolveBuild = async (relative) => {
      if (!resolveSbt) return { text: null, reason: SBT_OFF };
      const { dir, reason } = await scratch();
      if (reason) return { text: null, reason };
      return resolveSbt(path.join(dir, ...path.posix.dirname(relative).split('/')));
    };
    const cleanup = async () => {
      if (checkout) await rm((await checkout).dir, { recursive: true, force: true });
    };
    let tree;
    try {
      tree = await listTree({ ...client, repo });
    } catch (error) {
      // One failing repo must not stop the scan. Auth and rate limit errors stop it for every repo.
      if (error instanceof AuthError || error instanceof RateLimitError) throw error;
      yield { fullName, archived, lockfiles: [], unread: searchSkips(fetchFailure(error)) };
      continue;
    }
    const found = findLockfiles(tree.paths);
    const lockfiles = found.lockfiles.map((relative) => ({
      path: relative,
      adapter: adapterOf(relative),
      read: () => (isPomPath(relative) ? resolvePom(relative) : isSbtPath(relative) ? resolveBuild(relative) : fetchRepoLockfile(client, repo, relative)),
      readSibling: (/** @type {string} */ name) => fetchRepoLockfile(client, repo, siblingPath(relative, name)),
      listPaths: () => tree.paths.filter((file) => file === 'package.json' || file.endsWith('/package.json')),
    }));
    const unread = [...overflowSkips(found.overflow), ...(tree.truncated ? searchSkips(TREE_TRUNCATED) : [])];
    yield { fullName, archived, lockfiles, unread, readImports, cleanup };
  }
}

/**
 * Fetches one lockfile of a repo. A failure other than auth or a rate limit becomes a skip reason.
 * @param {import('./github.mjs').ClientOptions} client
 * @param {import('./github.mjs').Repo} repo
 * @param {string} relative
 * @returns {Promise<LockfileRead>}
 */
async function fetchRepoLockfile(client, repo, relative) {
  try {
    const text = await fetchLockfile({ ...client, repo, path: relative });
    return text === null ? { text: null, reason: `${relative} not found on the default branch`, missing: true } : { text };
  } catch (error) {
    if (error instanceof AuthError || error instanceof RateLimitError) throw error;
    return { text: null, reason: fetchFailure(error) };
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
  // The licence and maintenance checks share one port client, so each recipe or port downloads once per run.
  const ports = createCppPortsClient({ fetch });
  // The same holds for the release-data clients: each version reads once per run.
  const depsdev = createDepsDevClient({ fetch, url: depsDevUrl });
  const infos = releaseInfoClients({ fetch, depsDevUrl, depsdev });
  // The identity and reputation checks share the registry-data clients, so each registry read happens once per run.
  const registryData = registryDataClients({ fetch, github });
  return [
    ...DEFAULT_CHECKS,
    createKnownVulnerabilityCheck({ client, epss, kev }),
    createRegistryIdentityCheck({ client: registry, now, hashes: identityDataClients({ fetch, data: registryData }), pypi: createPypiProjectClient({ fetch }), publicLookup }),
    createNameTrapsCheck({ popular, registry: publicNames, publicLookup }),
    createBuildProvenanceCheck({ registry, attestations }),
    createSourceDiffCheck({
      registry,
      attestations,
      tarballs,
      sourceTrees: createSourceTreeClient(github),
      enabled: sourceDiff,
    }),
    createMaintenanceHealthCheck({ registry, depsdev, ports, infos, now }),
    createReleaseBehaviourCheck({ registry, now }),
    createCapabilityDiffCheck({ registry, tarballs, now, enabled: capabilityDiff }),
    createReputationCheck({ registry, search: createNpmSearchClient({ fetch, url: registryUrl }), now, enabled: reputation, stats: registryData }),
    createLicenceCheck({ registry, allowLicences, ports, infos }),
    createUnusedDependencyCheck(),
  ];
}

/**
 * Creates the release-data clients of the licence and maintenance checks, by ecosystem (ADR-0053 to ADR-0062).
 * @param {{ fetch: typeof globalThis.fetch, depsDevUrl?: string, depsdev?: import('./depsdev.mjs').DepsDevClient }} options
 * @returns {Map<string, any>}
 */
export function releaseInfoClients({ fetch, depsDevUrl, depsdev = createDepsDevClient({ fetch, url: depsDevUrl }) }) {
  return new Map([
    ['pypi', createPypiInfoClient({ fetch })],
    ['go', createDepsDevVersionClient({ fetch, url: depsDevUrl, system: 'go' })],
    ['cargo', createDepsDevVersionClient({ fetch, url: depsDevUrl, system: 'cargo' })],
    ['gem', createRubyGemsInfoClient({ fetch })],
    ['composer', createPackagistInfoClient({ fetch })],
    ['nuget', createDepsDevVersionClient({ fetch, url: depsDevUrl, system: 'nuget' })],
    ['maven', createDepsDevVersionClient({ fetch, url: depsDevUrl, system: 'maven' })],
    ['swift', createSwiftInfoClient({ depsdev })],
    ['pub', createPubInfoClient({ fetch })],
    ['hex', createHexInfoClient({ fetch })],
    ['actions', createActionsInfoClient({ depsdev })],
    ['cran', createCranInfoClient({ fetch, owner: 'cran' })],
    ['bioconductor', createCranInfoClient({ fetch, owner: 'bioc' })],
    ['hackage', createHackageInfoClient({ fetch })],
  ]);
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
