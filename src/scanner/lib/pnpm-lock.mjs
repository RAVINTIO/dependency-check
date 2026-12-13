// Parses a pnpm-lock.yaml in lockfile versions 5.x, 6.x, 9.x, and 13.x into npm package version records.
// ADR-0028 sets the rules. ADR-0029 maps the pnpm 11 form, 13.x, onto the 9.x shape.
// The importers list every workspace, so direct and dev flags come from the lockfile alone.
// The parser never logs or quotes the raw lockfile text.

import path from 'node:path';

import {
  LockfileError,
  MAX_LOCKFILE_CHARS,
  PACKAGE_VERSION,
  isPackageName,
  isPlainObject,
  mergeCopies,
} from './lockfile.mjs';
import { readYaml } from './yaml-subset.mjs';

/** The major lockfile versions the parser reads. */
const SUPPORTED_MAJORS = new Set(['5', '6', '9', '13']);

/** A lockfile version safe to name in a reason. */
const VERSION_TEXT = /^[0-9][0-9.]{0,15}$/;

/** The importer maps whose packages count as runtime roots. */
const RUNTIME_GROUPS = ['dependencies', 'optionalDependencies'];

/** The importer maps whose packages count as dev roots. The last two hold pnpm itself, in an env document. */
const DEV_GROUPS = ['devDependencies', 'configDependencies', 'packageManagerDependencies'];

/** The node edges of a package or snapshot entry. */
const EDGE_GROUPS = ['dependencies', 'optionalDependencies'];

/** The prefix of an importer node id. No package key starts with it. */
const IMPORTER = 'importer:';

/**
 * @typedef {import('./lockfile.mjs').PackageVersion} PackageVersion
 * @typedef {Record<string, unknown>} YamlMap
 */

/**
 * Returns the map at `key`, or an empty map.
 * @param {unknown} value
 * @param {string} key
 * @returns {YamlMap}
 */
function mapAt(value, key) {
  const item = isPlainObject(value) || isNullMap(value) ? /** @type {YamlMap} */ (value)[key] : undefined;
  return isPlainObject(item) || isNullMap(item) ? /** @type {YamlMap} */ (item) : Object.create(null);
}

/**
 * True for a map with no prototype, as the YAML reader builds.
 * @param {unknown} value
 * @returns {boolean}
 */
function isNullMap(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && Object.getPrototypeOf(value) === null;
}

/**
 * Reads the version text of an importer value: a plain string (5.x), or `{specifier, version}` (6.x and 9.x).
 * @param {unknown} value
 * @returns {string | null}
 */
function importerVersion(value) {
  if (typeof value === 'string') return value;
  const version = mapAt({ value }, 'value').version;
  return typeof version === 'string' ? version : null;
}

/**
 * Removes the peer suffix from a version or key: `(peer@1.0.0)` in 6.x and 9.x, `_peer@1.0.0` in 5.x.
 * @param {string} text
 * @param {string} major
 * @returns {string}
 */
function stripPeers(text, major) {
  const paren = text.indexOf('(');
  const cut = paren === -1 ? text : text.slice(0, paren);
  if (major !== '5') return cut;
  const underscore = cut.indexOf('_');
  return underscore === -1 ? cut : cut.slice(0, underscore);
}

/**
 * Splits a package key into its name and version, or null when the key has another form.
 * @param {string} key
 * @param {string} major
 * @returns {{ name: string, version: string } | null}
 */
function splitKey(key, major) {
  if (major === '5') {
    if (!key.startsWith('/')) return null;
    const segments = key.slice(1).split('/');
    const nameLength = segments[0].startsWith('@') ? 2 : 1;
    if (segments.length <= nameLength) return null;
    return { name: segments.slice(0, nameLength).join('/'), version: stripPeers(segments.slice(nameLength).join('/'), major) };
  }
  const bare = stripPeers(major === '6' && key.startsWith('/') ? key.slice(1) : key, major);
  const at = bare.indexOf('@', 1);
  return at === -1 ? null : { name: bare.slice(0, at), version: bare.slice(at + 1) };
}

/**
 * Builds the record of one package entry, or null for a local folder.
 * @param {string} key
 * @param {YamlMap} entry
 * @param {string} major
 * @returns {PackageVersion | null}
 * @throws {LockfileError} If the name or version is not an npm name or a plain version.
 */
function toRecord(key, entry, major) {
  const resolution = mapAt(entry, 'resolution');
  if (typeof resolution.directory === 'string' || resolution.type === 'directory') return null;
  const split = splitKey(key, major);
  const name = typeof entry.name === 'string' ? entry.name : split?.name;
  const version = typeof entry.version === 'string' ? entry.version : split?.version;
  if (typeof name !== 'string' || !isPackageName(name.split('/'))) {
    throw new LockfileError('pnpm-lock.yaml has a package with a name that is not an npm package name');
  }
  if (typeof version !== 'string' || !PACKAGE_VERSION.test(version)) {
    throw new LockfileError('pnpm-lock.yaml has a package with a version that is not a plain version');
  }
  let resolved = null;
  if (typeof resolution.tarball === 'string') resolved = resolution.tarball;
  else if (typeof resolution.repo === 'string' && typeof resolution.commit === 'string') resolved = `git+${resolution.repo}#${resolution.commit}`;
  return {
    name,
    version,
    path: key,
    integrity: typeof resolution.integrity === 'string' ? resolution.integrity : null,
    license: null,
    resolved,
    direct: false,
    dev: false,
    inBundle: false,
    depth: 2,
  };
}

/**
 * Lists every node id that the starts reach, breadth first.
 * @param {string[]} starts
 * @param {Map<string, string[]>} edges
 * @returns {Set<string>}
 */
function reach(starts, edges) {
  const seen = new Set(starts);
  const queue = [...starts];
  for (let head = 0; head < queue.length; head += 1) {
    for (const next of edges.get(queue[head]) ?? []) {
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return seen;
}

/**
 * Reads the version of one document, and refuses a version the parser does not read.
 * @param {YamlMap} document
 * @returns {string} The major version.
 */
function readMajor(document) {
  const raw = document.lockfileVersion;
  const text = typeof raw === 'string' && VERSION_TEXT.test(raw) ? raw : null;
  const major = text?.split('.')[0] ?? '';
  if (!text || !SUPPORTED_MAJORS.has(major)) throw new LockfileError(`pnpm lockfile version ${text ?? 'unknown'} is not supported`);
  return major;
}

/** pnpm 11 project values that name no registry package. */
const LOCAL_VALUE = /^(?:workspace|link|runtime|file|portal):/;

/**
 * Turns one pnpm 11 project value into a 9.x version text, or null when it names no registry package.
 * @param {string} name
 * @param {unknown} value
 * @param {YamlMap} catalogs
 * @returns {string | null}
 */
function projectVersion(name, value, catalogs) {
  if (typeof value !== 'string') return importerVersion(value);
  if (value.startsWith('catalog:')) {
    const catalog = mapAt(catalogs, value.slice('catalog:'.length) || 'default');
    return Object.hasOwn(catalog, name) ? importerVersion(catalog[name]) : null;
  }
  if (value.startsWith('npm:')) return value.slice('npm:'.length);
  return LOCAL_VALUE.test(value) ? null : value;
}

/**
 * Maps a pnpm 11 document onto the 9.x shape: projects become importers, and packages also serve as snapshots.
 * @param {YamlMap} document
 * @returns {YamlMap}
 */
function fromVersion13(document) {
  const catalogs = mapAt(mapAt(document, 'settings'), 'catalogs');
  /** @type {YamlMap} */
  const importers = Object.create(null);
  for (const [folder, project] of Object.entries(mapAt(document, 'projects'))) {
    /** @type {YamlMap} */
    const importer = Object.create(null);
    // Only the groups the project holds, as an empty `packageManagerDependencies` would mark an env document.
    for (const group of [...RUNTIME_GROUPS, ...DEV_GROUPS].filter((name) => Object.hasOwn(mapAt({ project }, 'project'), name))) {
      /** @type {YamlMap} */
      const deps = Object.create(null);
      for (const [name, value] of Object.entries(mapAt(project, group))) {
        const version = projectVersion(name, value, catalogs);
        if (version !== null) deps[name] = version;
      }
      importer[group] = deps;
    }
    importers[folder] = importer;
  }
  /** @type {YamlMap} */
  const packages = Object.create(null);
  for (const [key, entry] of Object.entries(mapAt(document, 'packages'))) {
    if (key.indexOf('@runtime:', 1) !== -1) continue;
    const item = mapAt({ entry }, 'entry');
    const resolution = Object.assign(Object.create(null), mapAt(item, 'resolution'));
    if (typeof item.integrity === 'string' && typeof resolution.integrity !== 'string') resolution.integrity = item.integrity;
    packages[key] = Object.assign(Object.create(null), item, { resolution });
  }
  return Object.assign(Object.create(null), { lockfileVersion: '9.0', importers, packages, snapshots: packages });
}

/**
 * Parses one document into records keyed by name and version, with their flags set.
 * @param {YamlMap} source
 * @returns {{ records: Map<string, PackageVersion>, rootDependencies: string[] }}
 */
function parseDocument(source) {
  const sourceMajor = readMajor(source);
  const document = sourceMajor === '13' ? fromVersion13(source) : source;
  const major = sourceMajor === '13' ? '9' : sourceMajor;
  const importers = isPlainObject(document.importers) || isNullMap(document.importers)
    ? /** @type {YamlMap} */ (document.importers)
    : { '.': document };
  const packages = mapAt(document, 'packages');
  // 9.x keeps edges in `snapshots`, keyed with peers. Older versions keep them on the package entry.
  const nodes = major === '9' ? mapAt(document, 'snapshots') : packages;
  const isEnv = Object.hasOwn(mapAt(importers, '.'), 'packageManagerDependencies');

  /** @type {Map<string, PackageVersion | null>} The record of each package key, or null for a folder. */
  const byPackageKey = new Map();
  for (const [key, entry] of Object.entries(packages)) {
    byPackageKey.set(key, toRecord(key, isNullMap(entry) || isPlainObject(entry) ? /** @type {YamlMap} */ (entry) : Object.create(null), major));
  }
  /** @param {string} node @returns {string} */
  const packageKeyOf = (node) => (major === '9' ? stripPeers(node, major) : node);

  /**
   * Finds the node a dependency points at, or null when the lockfile holds none.
   * @param {string} name
   * @param {string} version
   * @param {string} from The importer folder, for a `link:` version.
   * @returns {string | null}
   */
  const resolve = (name, version, from) => {
    if (version.startsWith('link:')) return `${IMPORTER}${path.posix.join(from, version.slice('link:'.length))}`;
    const prefix = { 5: `/${name}/`, 6: `/${name}@`, 9: `${name}@` }[major];
    for (const candidate of [`${prefix}${version}`, version]) {
      if (Object.hasOwn(nodes, candidate)) return candidate;
    }
    return null;
  };

  /** @type {Map<string, string[]>} */
  const edges = new Map();
  for (const [node, entry] of Object.entries(nodes)) {
    const targets = [];
    for (const group of EDGE_GROUPS) {
      for (const [name, version] of Object.entries(mapAt(entry, group))) {
        const target = typeof version === 'string' ? resolve(name, version, '.') : null;
        if (target) targets.push(target);
      }
    }
    edges.set(node, targets);
  }

  /** @type {string[]} */
  const runtimeRoots = [];
  /** @type {string[]} */
  const devRoots = [];
  for (const [folder, importer] of Object.entries(importers)) {
    for (const [groups, roots] of /** @type {const} */ ([[RUNTIME_GROUPS, runtimeRoots], [DEV_GROUPS, devRoots]])) {
      for (const group of groups) {
        for (const [name, value] of Object.entries(mapAt(importer, group))) {
          const version = importerVersion(value);
          const target = version === null ? null : resolve(name, version, folder);
          if (target && !target.startsWith(IMPORTER)) roots.push(target);
        }
      }
    }
  }

  const direct = new Set([...runtimeRoots, ...devRoots].map(packageKeyOf));
  const runtime = new Set([...reach(runtimeRoots, edges)].map(packageKeyOf));
  const dev = new Set([...reach(devRoots, edges)].map(packageKeyOf));
  /** @type {Map<string, PackageVersion>} */
  const records = new Map();
  for (const [key, record] of byPackageKey) {
    if (!record) continue;
    record.direct = direct.has(key);
    record.depth = record.direct ? 1 : 2;
    record.dev = isEnv || (dev.has(key) && !runtime.has(key));
    const id = JSON.stringify([record.name, record.version]);
    const seen = records.get(id);
    records.set(id, seen ? mergeCopies(seen, record) : record);
  }
  const rootDependencies = isEnv ? [] : Object.keys(mapAt(mapAt(importers, '.'), 'dependencies'));
  return { records, rootDependencies };
}

/**
 * Parses pnpm-lock.yaml text. Every document scans. A pnpm 9 env document marks its packages dev.
 * @param {string} text
 * @returns {{ packages: PackageVersion[], rootDependencies: string[] }}
 * @throws {LockfileError} If the text is too long, holds YAML outside the subset, or has an unknown version.
 */
export function parsePnpmLock(text) {
  if (text.length > MAX_LOCKFILE_CHARS) throw new LockfileError(`lockfile is longer than ${MAX_LOCKFILE_CHARS} characters`);
  const documents = readYaml(text);
  if (documents.length === 0) throw new LockfileError('pnpm-lock.yaml holds no document');
  /** @type {Map<string, PackageVersion>} */
  const all = new Map();
  /** @type {string[]} */
  let rootDependencies = [];
  for (const document of documents) {
    if (!isNullMap(document)) throw new LockfileError('pnpm-lock.yaml holds a document that is not a map');
    const parsed = parseDocument(/** @type {YamlMap} */ (document));
    for (const [id, record] of parsed.records) {
      const seen = all.get(id);
      all.set(id, seen ? mergeCopies(seen, record) : record);
    }
    if (parsed.rootDependencies.length > 0) rootDependencies = parsed.rootDependencies;
  }
  return { packages: [...all.values()], rootDependencies };
}
