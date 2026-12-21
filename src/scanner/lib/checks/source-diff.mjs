// The source-diff check: flags tarball files that the signed source commit lacks.
// See ADR-0018 for each rule.
import { mapLimit } from '../limit.mjs';
import { verifyBundle } from '../sigstore.mjs';
import { TRUST_ROOT } from '../trust-root.mjs';
import { sha512Hex, subjectMatches } from './build-provenance.mjs';
import { skipReason } from './registry-identity.mjs';
import { NPM_ONLY } from '../ecosystems.mjs';

/** @typedef {import('../score.mjs').PackageVersion} PackageVersion */
/** @typedef {import('../score.mjs').Finding} Finding */
/** @typedef {import('../score.mjs').Check} Check */
/** @typedef {import('./registry-identity.mjs').RegistryClient} RegistryClient */
/** @typedef {import('./build-provenance.mjs').AttestationClient} AttestationClient */
/** @typedef {{ files(name: string, version: string, sha512Hex: string): Promise<string[]> }} TarballClient */
/** @typedef {{ paths(repo: string, sha: string): Promise<Set<string>>, packageName(repo: string, sha: string, folder: string): Promise<string | null> }} SourceTreeClient */
/** @typedef {{ status: string, statement: any, repo: string | null, commit?: string | null }} Verdict */

export const CHECK_ID = 'source-diff';

/** The most tarballs in flight at once. */
export const SOURCE_DIFF_CONCURRENCY = 4;

export const INJECTED_POINTS = 40;

export const TARBALL_REASON = 'source diff skipped: the tarball could not be read';
export const TREE_REASON = 'source diff skipped: the source commit tree could not be read';
export const FOLDER_REASON = 'source diff skipped: the package folder is not in the source commit';

/** The extensions of a file that can run code. An npm doc file with one of these never counts as a doc. */
const SCRIPT_EXTENSIONS = [
  '.js', '.cjs', '.mjs', '.jsx', '.ts', '.mts', '.cts', '.tsx',
  '.sh', '.node', '.wasm', '.py', '.exe', '.bat', '.ps1',
];
const IGNORED_SUFFIXES = ['.d.ts', '.d.mts', '.d.cts', '.map', '.tsbuildinfo'];
/** The root files that npm adds or that only document the package, such as `LICENSE` or `README.md`. */
const NPM_FILES = /^(licen[cs]e|readme|changelog|history|notice|authors|contributors)([-.][a-z0-9]+)*$/i;
const COMPILED = /\.(js|mjs|cjs)$/;
const TYPESCRIPT_EXTENSIONS = ['.ts', '.mts', '.cts', '.tsx'];
const COMMIT = /^[0-9a-f]{40}$/;
/** The most package.json names that the check asks for one version. */
export const MAX_NAME_LOOKUPS = 20;

/**
 * @param {Finding['severity']} severity
 * @param {number} points
 * @param {string} reason
 * @returns {Finding}
 */
function finding(severity, points, reason) {
  return { checkId: CHECK_ID, severity, points, reason };
}

/** @param {string} path */
const baseName = (path) => path.slice(path.lastIndexOf('/') + 1);

/** @param {string} path */
const dirName = (path) => (path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '');

/**
 * Returns the lower-case extension of a path, such as `.js`, or '' when the name has none.
 * @param {string} path
 */
function extension(path) {
  const base = baseName(path).toLowerCase();
  const dot = base.lastIndexOf('.');
  return dot === -1 ? '' : base.slice(dot);
}

/**
 * Tells whether a path, relative to the package folder, is one that a build or npm adds.
 * The source never needs to hold it. Only the root package.json counts, and an npm doc file never counts as a script.
 * @param {string} path
 */
function isIgnored(path) {
  const base = baseName(path);
  const lower = base.toLowerCase();
  if (IGNORED_SUFFIXES.some((suffix) => lower.endsWith(suffix))) return true;
  if (base === 'package.json') return !path.includes('/');
  return NPM_FILES.test(base) && !SCRIPT_EXTENSIONS.includes(extension(base));
}

/**
 * Tells whether the source holds the TypeScript that a compiled script comes from.
 * The TypeScript sits beside the script, or at the same path under the package's `src/` folder.
 * @param {string} file The script path, relative to the package folder.
 * @param {string} prefix The package folder with a trailing slash, or ''.
 * @param {Set<string>} paths
 */
function compiledFromTypeScript(file, prefix, paths) {
  if (!COMPILED.test(file)) return false;
  const stem = file.replace(COMPILED, '');
  const stems = [stem, `src/${stem}`];
  // A build folder such as `lib/` or `esm/` mirrors `src/`.
  if (stem.includes('/')) stems.push(`src/${stem.slice(stem.indexOf('/') + 1)}`);
  return stems.some((candidate) => TYPESCRIPT_EXTENSIONS.some((extension) => paths.has(prefix + candidate + extension)));
}

/**
 * Strips `./` and outer slashes from a repository directory, or gives null when it is not a plain relative path.
 * @param {unknown} directory
 * @returns {string | null}
 */
function normaliseDirectory(directory) {
  if (typeof directory !== 'string') return null;
  const parts = directory.split('/').filter((part) => part !== '' && part !== '.');
  if (parts.some((part) => part === '..')) return null;
  return parts.join('/');
}

/**
 * Finds the source folder that holds the package.
 * The order:
 * 1. The repository directory, when it holds most tarball files or its package.json name matches.
 * 2. The one folder holding most tarball files, when it holds at least half of them.
 * 3. The folder whose package.json name matches: the best-matching folders first, then the nearest.
 * The check asks at most MAX_NAME_LOOKUPS names.
 * @param {string[]} files Tarball paths, relative to the package root.
 * @param {Set<string>} paths Blob paths of the source commit.
 * @param {{ directory?: unknown, name: string, nameOf?: (folder: string) => Promise<string | null> }} options
 * @returns {Promise<string | null>} The folder, '' for the repo root, or null.
 */
export async function packageFolder(files, paths, { directory, name, nameOf }) {
  const candidates = [...paths]
    .filter((path) => baseName(path) === 'package.json')
    .map(dirName)
    .sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b));
  const counted = files.filter((file) => !isIgnored(file));
  const scores = candidates.map((folder) => {
    const prefix = folder === '' ? '' : `${folder}/`;
    return counted.filter((file) => paths.has(prefix + file)).length;
  });
  const best = Math.max(0, ...scores);
  const nameMatches = async (/** @type {string} */ folder) => (nameOf ? (await nameOf(folder)) === name : false);

  // The publisher writes the directory field, so the check trusts it only with a second sign.
  const declared = normaliseDirectory(directory);
  const index = declared === null ? -1 : candidates.indexOf(declared);
  if (index !== -1 && ((best > 0 && scores[index] === best) || (await nameMatches(candidates[index])))) {
    return candidates[index];
  }

  const tied = best > 0 ? candidates.filter((_, i) => scores[i] === best) : [];
  // A folder that holds few of the files, such as one shared bin script, needs its name to match.
  if (tied.length === 1 && best * 2 >= counted.length) return tied[0];
  const order = [...new Set([...tied, ...candidates])].filter((folder) => folder !== declared);
  for (const folder of order.slice(0, MAX_NAME_LOOKUPS)) {
    if (await nameMatches(folder)) return folder;
  }
  return null;
}

/**
 * Returns the tarball files that the source lacks, where the same source folder holds a file of the same extension.
 * A build writes its output to folders, or with extensions, that the source folder lacks.
 * The result keeps the tarball order.
 * @param {string[]} files Tarball paths, relative to the package root.
 * @param {Set<string>} paths Blob paths of the source commit.
 * @param {string} folder The package folder, '' for the repo root.
 * @returns {string[]}
 */
export function injectedFiles(files, paths, folder) {
  const prefix = folder === '' ? '' : `${folder}/`;
  /** The extensions of the source files in each folder, relative to the package folder. */
  /** @type {Map<string, Set<string>>} */
  const sourceExtensions = new Map();
  for (const path of paths) {
    if (!path.startsWith(prefix)) continue;
    const relative = path.slice(prefix.length);
    if (isIgnored(relative)) continue;
    const dir = dirName(relative);
    if (!sourceExtensions.has(dir)) sourceExtensions.set(dir, new Set());
    sourceExtensions.get(dir)?.add(extension(relative));
  }
  return files.filter((file) => {
    if (isIgnored(file) || paths.has(prefix + file) || compiledFromTypeScript(file, prefix, paths)) return false;
    return sourceExtensions.get(dirName(file))?.has(extension(file)) === true;
  });
}

/**
 * Builds a gate that lets at most `limit` calls run at once.
 * @param {number} limit
 */
function gate(limit) {
  let active = 0;
  /** @type {(() => void)[]} */
  const waiting = [];
  /**
   * @template T
   * @param {() => Promise<T>} fn
   * @returns {Promise<T>}
   */
  return async function run(fn) {
    // A freed slot passes straight to the next waiter, so no new caller can take it first.
    if (active >= limit) await new Promise((resolve) => waiting.push(() => resolve(undefined)));
    else active += 1;
    try {
      return await fn();
    } finally {
      const next = waiting.shift();
      if (next) next();
      else active -= 1;
    }
  };
}

/** @param {unknown} error */
const kindOf = (error) => {
  const kind = /** @type {any} */ (error)?.kind;
  return typeof kind === 'string' && /^[a-z-]+$/.test(kind) ? kind : 'error';
};

/**
 * Creates the source-diff check.
 * @param {{ registry: RegistryClient, attestations: AttestationClient, tarballs: TarballClient,
 *   sourceTrees: SourceTreeClient, root?: unknown, verify?: (bundle: unknown, options: { root: unknown }) => Verdict,
 *   enabled?: boolean }} options
 * @returns {Check}
 */
export function createSourceDiffCheck({
  registry,
  attestations,
  tarballs,
  sourceTrees,
  root = TRUST_ROOT,
  verify = /** @type {(bundle: unknown, options: { root: unknown }) => Verdict} */ (verifyBundle),
  enabled = true,
}) {
  const limit = gate(SOURCE_DIFF_CONCURRENCY);
  /** @type {Map<string, Promise<Finding[]>>} */
  const results = new Map();

  /**
   * Returns the verified source of one entry, or null when it has none.
   * @param {PackageVersion} pkg
   */
  async function source(pkg) {
    try {
      const packument = await registry.packument(pkg.name);
      const versions = packument?.found ? packument.versions : undefined;
      if (!versions || typeof versions !== 'object' || !Object.hasOwn(versions, pkg.version)) return null;
      const manifest = versions[pkg.version];
      if (manifest?.provenance !== true) return null;
      const result = await attestations.provenance(pkg.name, pkg.version);
      if (!result?.found) return null;
      const verdict = verify(result.bundle, { root });
      if (verdict?.status !== 'ok' || typeof verdict.repo !== 'string') return null;
      if (typeof verdict.commit !== 'string' || !COMMIT.test(verdict.commit)) return null;
      if (subjectMatches(verdict.statement, pkg, manifest) !== true) return null;
      const lockfile = sha512Hex(pkg.integrity);
      const digest = lockfile.length > 0 ? lockfile[0] : sha512Hex(manifest.dist?.integrity)[0];
      if (!digest) return null;
      return { manifest, repo: verdict.repo, commit: verdict.commit, digest };
    } catch {
      // The registry identity and build provenance checks report these failures.
      return null;
    }
  }

  /**
   * @param {PackageVersion} pkg
   * @returns {Promise<Finding[]>}
   */
  async function assess(pkg) {
    const origin = await source(pkg);
    if (origin === null) return [];
    const { manifest, repo, commit, digest } = origin;
    let files;
    try {
      files = await limit(() => tarballs.files(pkg.name, pkg.version, digest));
    } catch (error) {
      const kind = kindOf(error);
      return kind === 'hash' ? [] : [finding('info', 0, `${TARBALL_REASON} (${kind})`)];
    }
    let paths;
    try {
      paths = await sourceTrees.paths(repo, commit);
    } catch (error) {
      return [finding('info', 0, `${TREE_REASON} (${kindOf(error)})`)];
    }
    const folder = await packageFolder(files, paths, {
      directory: manifest.directory,
      name: pkg.name,
      nameOf: (path) => sourceTrees.packageName(repo, commit, path).catch(() => null),
    });
    if (folder === null) return [finding('info', 0, FOLDER_REASON)];
    const count = injectedFiles(files, paths, folder).length;
    if (count === 0) return [];
    const noun = count === 1 ? 'file' : 'files';
    return [finding('warn', INJECTED_POINTS, `${count} tarball ${noun} absent from the source commit, beside its source files`)];
  }

  /**
   * Returns the cached findings promise of one entry.
   * @param {PackageVersion} pkg
   */
  function findings(pkg) {
    const key = `${pkg.name}@${pkg.version}#${pkg.integrity ?? ''}`;
    let result = results.get(key);
    if (!result) {
      result = assess(pkg);
      results.set(key, result);
    }
    return result;
  }

  return {
    ecosystems: NPM_ONLY,
    id: CHECK_ID,

    /**
     * Reads the tarball and tree of each attested version ahead of the run step. It never throws.
     * @param {PackageVersion[]} packages
     */
    async prepare(packages) {
      if (!enabled) return;
      const checked = packages.filter((pkg) => skipReason(pkg) === null);
      await mapLimit(checked, SOURCE_DIFF_CONCURRENCY, (pkg) => findings(pkg).catch(() => [])).catch(() => {});
    },

    /**
     * Returns the source-diff findings for one entry.
     * @param {PackageVersion} pkg
     * @returns {Promise<Finding[]>}
     */
    async run(pkg) {
      if (!enabled || skipReason(pkg) !== null) return [];
      return findings(pkg);
    },
  };
}
