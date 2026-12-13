// Parses the nested `dependencies` tree of an npm 6 lockfile, lockfileVersion 1 (ADR-0027).
// npm 6 writes no root entry, so direct flags come from the companion package.json.

import {
  LockfileError,
  NODE_MODULES,
  PACKAGE_VERSION,
  describeType,
  isPackageName,
  isPlainObject,
  mergeCopies,
  quote,
} from './lockfile.mjs';

/** An npm alias version: `npm:{real name}@{version}`. */
const ALIAS_PREFIX = 'npm:';

/**
 * Splits an alias version into the real name and version.
 * @param {string} path
 * @param {string} version
 * @returns {{ name: string | null, version: string }}
 */
function readAlias(path, version) {
  if (!version.startsWith(ALIAS_PREFIX)) return { name: null, version };
  const spec = version.slice(ALIAS_PREFIX.length);
  const at = spec.lastIndexOf('@');
  const name = at > 0 ? spec.slice(0, at) : '';
  if (!isPackageName(name.split('/'))) {
    throw new LockfileError(`lockfile entry ${quote(path)} has an alias that is not an npm package`);
  }
  return { name, version: spec.slice(at + 1) };
}

/**
 * Walks the tree breadth first, so each name keeps its shallowest copy first.
 * A queue in place of recursion keeps a deep tree from overflowing the stack.
 * @param {unknown} dependencies The top-level `dependencies` field.
 * @param {import('./manifest.mjs').Manifest | null} manifest
 * @returns {{ packages: import('./lockfile.mjs').PackageVersion[], rootDependencies: string[] }}
 */
export function parseLockfileV1(dependencies, manifest) {
  if (dependencies === undefined) return { packages: [], rootDependencies: manifest ? [...manifest.runtime] : [] };
  if (!isPlainObject(dependencies)) throw new LockfileError('lockfile dependencies is not an object');
  const declared = new Set(manifest ? [...manifest.runtime, ...manifest.dev, ...manifest.optional, ...manifest.peer] : []);
  /** @type {Map<string, import('./lockfile.mjs').PackageVersion>} */
  const byNameAndVersion = new Map();
  /** @type {{ map: Record<string, unknown>, prefix: string, depth: number }[]} */
  const queue = [{ map: dependencies, prefix: '', depth: 1 }];
  for (let head = 0; head < queue.length; head += 1) {
    const { map, prefix, depth } = queue[head];
    for (const [installedName, entry] of Object.entries(map)) {
      const path = `${prefix}${NODE_MODULES}/${installedName}`;
      if (!isPlainObject(entry)) throw new LockfileError(`lockfile entry ${quote(path)} is not an object`);
      if (!isPackageName(installedName.split('/'))) {
        throw new LockfileError(`lockfile entry ${quote(path)} has a name that is not an npm package name`);
      }
      if (entry.version === undefined || entry.version === '') throw new LockfileError(`lockfile entry ${quote(path)} has no version`);
      if (typeof entry.version !== 'string') {
        throw new LockfileError(`lockfile entry ${quote(path)} has a version that is not a string (${describeType(entry.version)})`);
      }
      // A `file:` entry holds no plain version, so it gives no record. npm still installs the packages nested under it.
      const local = entry.version.startsWith('file:');
      if (!local) addRecord(byNameAndVersion, path, entry, depth, declared, installedName);
      if (entry.dependencies === undefined) continue;
      if (!isPlainObject(entry.dependencies)) throw new LockfileError(`lockfile dependencies of ${quote(path)} is not an object`);
      queue.push({ map: entry.dependencies, prefix: `${path}/`, depth: depth + 1 });
    }
  }
  return { packages: [...byNameAndVersion.values()], rootDependencies: manifest ? [...manifest.runtime] : [] };
}

/**
 * Adds the record of one registry or git entry, merging copies of one name and version.
 * @param {Map<string, import('./lockfile.mjs').PackageVersion>} byNameAndVersion
 * @param {string} path
 * @param {Record<string, any>} entry
 * @param {number} depth
 * @param {Set<string>} declared
 * @param {string} installedName
 */
function addRecord(byNameAndVersion, path, entry, depth, declared, installedName) {
  const alias = readAlias(path, entry.version);
  if (!PACKAGE_VERSION.test(alias.version)) {
    throw new LockfileError(`lockfile entry ${quote(path)} has a version that is not a plain version`);
  }
  const record = {
    name: alias.name ?? installedName,
    version: alias.version,
    path,
    integrity: typeof entry.integrity === 'string' ? entry.integrity : null,
    license: null,
    resolved: typeof entry.resolved === 'string' ? entry.resolved : null,
    direct: depth === 1 && declared.has(installedName),
    dev: entry.dev === true,
    inBundle: entry.bundled === true,
    depth,
  };
  const key = JSON.stringify([record.name, record.version]);
  const seen = byNameAndVersion.get(key);
  byNameAndVersion.set(key, seen ? mergeCopies(seen, record) : record);
}
