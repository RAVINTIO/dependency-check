// Parses an npm lockfile (version 2 or 3) into one record per package version.
// Version 1 goes to lockfile-v1.mjs (ADR-0027).
// The parser never logs the raw lockfile text.

import { HIDDEN_CHARS } from './hidden.mjs';
import { cleanLicence } from './licence.mjs';
import { parseLockfileV1 } from './lockfile-v1.mjs';

/** The longest lockfile text the parser accepts, in characters. */
export const MAX_LOCKFILE_CHARS = 50_000_000;

/** The most characters of a lockfile value that an error reason quotes. */
const MAX_QUOTED_CHARS = 80;

export const NODE_MODULES = 'node_modules';

const SUPPORTED_VERSIONS = [1, 2, 3];

// npm allows uppercase in old package names, so the match ignores case.
const PACKAGE_NAME = /^(?:@[a-z0-9._~-]+\/)?[a-z0-9._~-]+$/i;

/** A version as npm writes it: letters, digits, and `.+-_`, at most 256 characters (ADR-0014). */
export const PACKAGE_VERSION = /^[0-9A-Za-z.+_-]{1,256}$/;

// Hidden characters (ADR-0014). Each one shows as ? in a reason.
const CONTROL_CHARS = HIDDEN_CHARS;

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
 * @property {string} path The lockfile key of the copy with the lowest depth.
 * @property {string | null} integrity
 * @property {string | null} license The licence text, printable and 256 characters at most.
 * @property {string | null} resolved
 * @property {boolean} direct True when any copy sits at depth 1, under the root or a workspace folder, and that root or folder declares it.
 * @property {boolean} dev True only when every copy is dev.
 * @property {boolean} inBundle True only when every copy ships inside its parent's tarball.
 * @property {number} depth The lowest count of `node_modules` segments over every copy.
 * @property {true} [copiesDiffer] Set when two copies carry different hashes or tarball URLs.
 */

/**
 * @typedef {object} Lockfile
 * @property {number} lockfileVersion
 * @property {PackageVersion[]} packages One per name and version, in first-seen key order.
 * @property {string[]} rootDependencies The names in the `dependencies` field of the root and of each workspace folder, the runtime direct dependencies.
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
 * @param {{ manifest?: import('./manifest.mjs').Manifest | null }} [options] The companion manifest sets direct flags for version 1.
 * @returns {Lockfile}
 * @throws {LockfileError} If the text is too long, isn't JSON, or isn't a supported lockfile.
 */
export function parseLockfile(text, { manifest = null } = {}) {
  const lockfile = readLockfileJson(text);
  if (!isPlainObject(lockfile)) throw new LockfileError('lockfile is not a JSON object');
  const { lockfileVersion, packages: entries } = lockfile;

  checkLockfileVersion(lockfileVersion);
  if (lockfileVersion === 1) return { lockfileVersion, ...parseLockfileV1(lockfile.dependencies, manifest) };
  if (entries === undefined) throw new LockfileError('lockfile has no packages object');
  if (!isPlainObject(entries)) throw new LockfileError('lockfile packages is not an object');

  const { hoisted, byFolder } = listDirectNames(entries);
  /** @type {Map<string, PackageVersion>} */
  const byNameAndVersion = new Map();
  for (const [path, entry] of Object.entries(entries)) {
    if (!isPlainObject(entry)) {
      throw new LockfileError(`lockfile entry ${quote(path || '(root)')} is not an object`);
    }
    const location = readPackagePath(path);
    // The root, a workspace package, or a key with no valid name: not an installed dependency.
    if (!location || entry.link === true) continue;
    if (entry.version === undefined || entry.version === '') {
      throw new LockfileError(`lockfile entry ${quote(path)} has no version`);
    }
    const record = toPackageVersion(path, entry, location, location.atRoot ? hoisted : byFolder.get(location.folder));
    const key = JSON.stringify([record.name, record.version]);
    const seen = byNameAndVersion.get(key);
    byNameAndVersion.set(key, seen ? mergeCopies(seen, record) : record);
  }
  const rootDependencies = listRuntimeNames(entries);
  return { lockfileVersion, packages: [...byNameAndVersion.values()], rootDependencies };
}

/**
 * True for a JSON object that is not an array.
 * @param {unknown} value
 * @returns {value is Record<string, any>}
 */
export function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Makes a lockfile value safe to quote in a reason: control characters become `?`,
 * and the text stops at MAX_QUOTED_CHARS.
 * @param {string} value
 * @returns {string}
 */
export function quote(value) {
  const safe = value.replace(CONTROL_CHARS, '?');
  const chars = Array.from(safe);
  return chars.length > MAX_QUOTED_CHARS ? `${chars.slice(0, MAX_QUOTED_CHARS).join('')}...` : safe;
}

/**
 * Names the JSON type of a value for a reason, without quoting the value.
 * @param {unknown} value
 * @returns {string}
 */
export function describeType(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'an array';
  return typeof value === 'object' ? 'an object' : `a ${typeof value}`;
}

/**
 * Checks that the lockfile version is the integer 2 or 3.
 * @param {unknown} version
 * @returns {asserts version is number}
 */
function checkLockfileVersion(version) {
  if (version === undefined) throw new LockfileError('lockfile has no lockfile version');
  if (typeof version !== 'number') {
    throw new LockfileError(`lockfile version is ${describeType(version)}, not an integer`);
  }
  if (!Number.isInteger(version)) throw new LockfileError('lockfile version is not an integer');
  if (!SUPPORTED_VERSIONS.includes(version)) {
    throw new LockfileError(`lockfile version ${version} is not supported`);
  }
}

/**
 * Strips a leading UTF-8 BOM, checks the size of the text, and parses it as JSON.
 * @param {string} text
 * @returns {unknown}
 */
function readLockfileJson(text) {
  if (text.length > MAX_LOCKFILE_CHARS) {
    throw new LockfileError(
      `lockfile is longer than ${MAX_LOCKFILE_CHARS} characters`,
    );
  }
  try {
    return JSON.parse(text.startsWith('﻿') ? text.slice(1) : text);
  } catch {
    throw new LockfileError('lockfile is not valid JSON');
  }
}

/**
 * Collects every package name that the root entry lists.
 * @param {Record<string, any> | null | undefined} root
 * @returns {Set<string>}
 */
function listRootNames(root) {
  return new Set(
    ROOT_DEPENDENCY_FIELDS.flatMap((field) =>
      isPlainObject(root?.[field]) ? Object.keys(root[field]) : []),
  );
}

/**
 * True for a `packages` key that names a workspace folder inside the repo: not the root, and no `node_modules` or `..` segment.
 * @param {string} path
 * @returns {boolean}
 */
function isWorkspaceFolder(path) {
  if (path === '' || path.startsWith('/')) return false;
  // A `..` segment points outside the repo, such as a `file:` target, so the scan never reads its imports.
  return !path.split('/').some((segment) => segment === NODE_MODULES || segment === '..');
}

/**
 * Lists the declared names that make a copy direct (ADR-0026).
 * A hoisted copy is direct when the root declares it, or a workspace folder declares it and holds no nested copy.
 * A copy under a workspace's own `node_modules` is direct when that workspace declares it.
 * @param {Record<string, unknown>} entries
 * @returns {{ hoisted: Set<string>, byFolder: Map<string, Set<string>> }}
 */
function listDirectNames(entries) {
  const hoisted = listRootNames(isPlainObject(entries['']) ? entries[''] : null);
  /** @type {Map<string, Set<string>>} */
  const byFolder = new Map();
  for (const [path, entry] of Object.entries(entries)) {
    if (!isWorkspaceFolder(path) || !isPlainObject(entry)) continue;
    const names = listRootNames(entry);
    byFolder.set(path, names);
    // The hoisted copy serves the workspace only when the workspace holds no nested copy of its own.
    for (const name of names) if (!Object.hasOwn(entries, `${path}/${NODE_MODULES}/${name}`)) hoisted.add(name);
  }
  return { hoisted, byFolder };
}

/**
 * Lists the runtime direct names: the `dependencies` of the root, then of each workspace folder, once each.
 * @param {Record<string, unknown>} entries
 * @returns {string[]}
 */
function listRuntimeNames(entries) {
  const names = new Set();
  for (const [path, entry] of Object.entries(entries)) {
    if (path !== '' && !isWorkspaceFolder(path)) continue;
    const runtime = isPlainObject(entry) ? entry.dependencies : undefined;
    if (isPlainObject(runtime)) for (const name of Object.keys(runtime)) names.add(name);
  }
  return [...names];
}

/**
 * @typedef {object} PackagePath
 * @property {string} installedName The name after the last `node_modules` segment.
 * @property {number} depth The count of `node_modules` segments.
 * @property {boolean} atRoot True when the path starts with `node_modules/`.
 * @property {string} folder The workspace folder before the first `node_modules` segment, or '' at the root.
 */

/**
 * Reads a lockfile key as an optional workspace prefix and then one or more
 * `node_modules/{name}` groups, where a name is one segment or two for a scope.
 * @param {string} path
 * @returns {PackagePath | null} Null when the key is not a valid package path.
 */
function readPackagePath(path) {
  const segments = path.split('/');
  let index = segments.indexOf(NODE_MODULES);
  if (index === -1 || segments.slice(0, index).some((segment) => segment === '')) return null;
  const atRoot = index === 0;
  const folder = segments.slice(0, index).join('/');
  let depth = 0;
  let installedName = '';
  while (index < segments.length) {
    if (segments[index] !== NODE_MODULES) return null;
    const scoped = segments[index + 1]?.startsWith('@');
    const nameSegments = segments.slice(index + 1, index + (scoped ? 3 : 2));
    installedName = nameSegments.join('/');
    if (nameSegments.length !== (scoped ? 2 : 1) || !isPackageName(nameSegments)) return null;
    depth += 1;
    index += 1 + nameSegments.length;
  }
  return { installedName, depth, atRoot, folder };
}

/**
 * True when the segments form a valid npm package name.
 * @param {string[]} nameSegments
 * @returns {boolean}
 */
export function isPackageName(nameSegments) {
  const bare = nameSegments.map((segment) => segment.replace(/^@/, ''));
  if (bare.some((segment) => segment === '.' || segment === '..')) return false;
  return PACKAGE_NAME.test(nameSegments.join('/'));
}

/**
 * Builds one package version record from a lockfile entry.
 * @param {string} path
 * @param {Record<string, any>} entry
 * @param {PackagePath} location
 * @param {Set<string> | undefined} directNames The names declared by the root, or by the copy's workspace folder.
 * @returns {PackageVersion}
 */
function toPackageVersion(path, entry, location, directNames) {
  if (typeof entry.version !== 'string') {
    throw new LockfileError(
      `lockfile entry ${quote(path)} has a version that is not a string (${describeType(entry.version)})`,
    );
  }
  if (entry.name !== undefined && typeof entry.name !== 'string') {
    throw new LockfileError(
      `lockfile entry ${quote(path)} has a name that is not a string (${describeType(entry.name)})`,
    );
  }
  if (!PACKAGE_VERSION.test(entry.version)) {
    throw new LockfileError(`lockfile entry ${quote(path)} has a version that is not a plain version`);
  }
  const { installedName, depth } = location;
  // An npm alias stores the real name in the entry. The root lists the alias from the path.
  const name = entry.name ?? installedName;
  if (!isPackageName(name.split('/'))) {
    throw new LockfileError(`lockfile entry ${quote(path)} has a name that is not an npm package name`);
  }
  return {
    name,
    version: entry.version,
    path,
    integrity: entry.integrity ?? null,
    license: cleanLicence(entry.license),
    resolved: entry.resolved ?? null,
    direct: depth === 1 && (directNames?.has(installedName) ?? false),
    dev: entry.dev === true,
    inBundle: entry.inBundle === true,
    depth,
  };
}

/**
 * Merges two copies of one name and version. The lower-depth copy supplies the
 * path, integrity, and resolved fields. The first-seen copy wins a tie. If that
 * copy has no integrity, the other copy supplies integrity and resolved.
 * Copies with different hashes or tarball URLs set `copiesDiffer`, so no forged copy hides.
 * @param {PackageVersion} seen
 * @param {PackageVersion} copy
 * @returns {PackageVersion}
 */
export function mergeCopies(seen, copy) {
  const base = copy.depth < seen.depth ? copy : seen;
  const other = base === copy ? seen : copy;
  const hashed = !base.integrity && other.integrity ? other : base;
  const differs = (/** @type {'integrity' | 'resolved'} */ field) =>
    Boolean(seen[field]) && Boolean(copy[field]) && seen[field] !== copy[field];
  return {
    ...base,
    ...(seen.copiesDiffer || copy.copiesDiffer || differs('integrity') || differs('resolved')
      ? { copiesDiffer: /** @type {true} */ (true) }
      : {}),
    integrity: hashed.integrity,
    resolved: hashed.resolved,
    direct: seen.direct || copy.direct,
    dev: seen.dev && copy.dev,
    inBundle: seen.inBundle && copy.inBundle,
  };
}
