// Parses an npm lockfile (version 2 or 3) into one record per package version.
// The parser never logs the raw lockfile text.

/** The longest lockfile text the parser accepts, in characters. */
export const MAX_LOCKFILE_CHARS = 50_000_000;

const NODE_MODULES = 'node_modules/';

const ROOT_DEPENDENCY_FIELDS = [
  'dependencies',
  'devDependencies',
  'optionalDependencies',
  'peerDependencies',
];

/**
 * @typedef {object} PackageVersion
 * @property {string} name
 * @property {string} version
 * @property {string} path The key of the entry in the lockfile `packages` map.
 * @property {string | null} integrity
 * @property {string | null} resolved
 * @property {boolean} direct True at depth 1 when the root entry lists the installed name.
 * @property {boolean} dev
 * @property {number} depth The count of `node_modules/` segments in the path.
 */

/**
 * @typedef {object} Lockfile
 * @property {number} lockfileVersion
 * @property {PackageVersion[]} packages In lockfile key order.
 */

/** Raised when the scanner can't read a lockfile. The message states the reason. */
export class LockfileError extends Error {
  /** @param {string} message */
  constructor(message) {
    super(message);
    this.name = 'LockfileError';
  }
}

/**
 * Parses lockfile text into its package versions.
 * @param {string} text
 * @returns {Lockfile}
 * @throws {LockfileError} If the text is too long, isn't JSON, or isn't a supported lockfile.
 */
export function parseLockfile(text) {
  const lockfile = readLockfileJson(text);
  if (!isObject(lockfile)) throw new LockfileError('lockfile is not a JSON object');
  const { lockfileVersion, packages: entries } = lockfile;

  if (typeof lockfileVersion !== 'number' || lockfileVersion < 2) {
    throw new LockfileError(`lockfile version ${lockfileVersion} is not supported`);
  }
  if (!isObject(entries)) {
    throw new LockfileError('lockfile has no packages object');
  }

  const badPath = Object.keys(entries).find((path) => !isObject(entries[path]));
  if (badPath !== undefined) {
    throw new LockfileError(`lockfile entry ${badPath || '(root)'} is not an object`);
  }

  const rootNames = listRootNames(entries['']);
  const packages = [];
  for (const [path, entry] of Object.entries(entries)) {
    // A path with no node_modules/ segment is the root or a workspace package, not a dependency.
    if (!path.includes(NODE_MODULES) || entry.link === true || !entry.version) continue;
    packages.push(toPackageVersion(path, entry, rootNames));
  }
  return { lockfileVersion, packages };
}

/**
 * True for a plain JSON object or array, false for null and primitives.
 * @param {unknown} value
 * @returns {value is Record<string, any>}
 */
function isObject(value) {
  return typeof value === 'object' && value !== null;
}

/**
 * Checks the size of the text and parses it as JSON.
 * @param {string} text
 * @returns {Record<string, any>}
 */
function readLockfileJson(text) {
  if (text.length > MAX_LOCKFILE_CHARS) {
    throw new LockfileError(
      `lockfile is longer than ${MAX_LOCKFILE_CHARS} characters`,
    );
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new LockfileError('lockfile is not valid JSON');
  }
}

/**
 * Collects every package name that the root entry lists.
 * @param {Record<string, any> | undefined} root
 * @returns {Set<string>}
 */
function listRootNames(root = {}) {
  return new Set(
    ROOT_DEPENDENCY_FIELDS.flatMap((field) => Object.keys(root[field] ?? {})),
  );
}

/**
 * Builds one package version record from a lockfile entry.
 * @param {string} path
 * @param {Record<string, any>} entry
 * @param {Set<string>} rootNames
 * @returns {PackageVersion}
 */
function toPackageVersion(path, entry, rootNames) {
  const segments = path.split(NODE_MODULES);
  const depth = segments.length - 1;
  // An npm alias stores the real name in the entry. The root lists the alias from the path.
  const installedName = segments.at(-1);
  const name = entry.name ?? installedName;
  return {
    name,
    version: entry.version,
    path,
    integrity: entry.integrity ?? null,
    resolved: entry.resolved ?? null,
    direct: depth === 1 && rootNames.has(installedName),
    dev: entry.dev === true,
    depth,
  };
}

