// Reads `conan.lock`, `conanfile.txt`, and `vcpkg.json` into C++ package records (ADR-0045).
// No file pins a package archive hash or marks a direct dependency.
// Errors never quote the input text.

import { LockfileError } from './lockfile.mjs';

/** The note a Conan lockfile carries. */
export const CONAN_NOTE = 'conan.lock marks no direct dependency, so no package reads direct';

/** The note a vcpkg manifest carries. */
export const VCPKG_NOTE = 'vcpkg.json marks no direct dependency. A port with no override or minimum reads its baseline label';

/** A Conan or vcpkg package name. */
export const CPP_NAME = /^[a-z0-9][a-z0-9._+-]*$/;

const CONAN_REF = /^([a-z0-9][a-z0-9._+-]*)\/([A-Za-z0-9][A-Za-z0-9._+-]*)(?:@[A-Za-z0-9._+-]+(?:\/[A-Za-z0-9._+-]+)?)?(?:#[0-9a-f]+(?:%[0-9.]+)?)?$/;
const CONAN_RANGE = /^[a-z0-9][a-z0-9._+-]*\/\[[^\]]*\]/;
const BASELINE = /^[0-9a-f]{40}$/;

/** The vcpkg baseline file at a commit (ADR-0050). */
export const VCPKG_BASELINE_URL = (/** @type {string} */ commit) => `https://raw.githubusercontent.com/microsoft/vcpkg/${commit}/versions/baseline.json`;
const VERSION = /^[A-Za-z0-9][A-Za-z0-9._+-]*$/;

/** @param {unknown} value @returns {value is Record<string, any>} */
const isMap = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Builds one package record.
 * @param {string} name @param {string} version @param {boolean} dev
 */
function record(name, version, dev) {
  return { name, version, path: `${name}@${version}`, integrity: null, license: null, resolved: null, direct: false, dev, inBundle: false, depth: 2 };
}

/**
 * Keeps the first record per name and version, and clears dev when any copy is runtime.
 * @param {ReturnType<typeof record>[]} list
 */
function dedupe(list) {
  /** @type {Map<string, ReturnType<typeof record>>} */
  const byKey = new Map();
  for (const pkg of list) {
    const seen = byKey.get(pkg.path);
    if (!seen) byKey.set(pkg.path, pkg);
    else if (!pkg.dev) seen.dev = false;
  }
  return [...byKey.values()];
}

/**
 * Reads one Conan ref.
 * @param {unknown} ref @param {string} file @param {boolean} dev
 */
function conanRecord(ref, file, dev) {
  const match = typeof ref === 'string' ? CONAN_REF.exec(ref.trim()) : null;
  if (!match) throw new LockfileError(`${file} holds a ref in an unreadable form`);
  return record(match[1], match[2], dev);
}

/**
 * Parses a Conan 2 or Conan 1 `conan.lock` file.
 * @param {string} text
 */
export function parseConanLock(text) {
  let doc;
  try {
    doc = JSON.parse(text);
  } catch {
    throw new LockfileError('conan.lock is not valid JSON');
  }
  if (!isMap(doc)) throw new LockfileError('conan.lock holds no lockfile object');
  const packages = [];
  if (isMap(doc.graph_lock)) {
    const nodes = isMap(doc.graph_lock.nodes) ? doc.graph_lock.nodes : {};
    for (const node of Object.values(nodes)) {
      if (isMap(node) && node.ref !== undefined) packages.push(conanRecord(node.ref, 'conan.lock', false));
    }
  } else {
    for (const [key, dev] of [['requires', false], ['build_requires', true], ['python_requires', true]]) {
      const list = doc[/** @type {string} */ (key)];
      if (list === undefined) continue;
      if (!Array.isArray(list)) throw new LockfileError('conan.lock holds a requires field that is not a list');
      for (const ref of list) packages.push(conanRecord(ref, 'conan.lock', /** @type {boolean} */ (dev)));
    }
  }
  return { packages: dedupe(packages), rootDependencies: [], note: CONAN_NOTE };
}

/**
 * Parses a `conanfile.txt` file.
 * @param {string} text
 */
export function parseConanfileTxt(text) {
  const packages = [];
  let ranges = 0;
  /** @type {boolean | null} */
  let dev = null;
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    if (line === '') continue;
    const section = /^\[([a-z_]+)\]$/.exec(line);
    if (section) {
      dev = section[1] === 'requires' ? false : section[1] === 'tool_requires' || section[1] === 'build_requires' ? true : null;
      continue;
    }
    if (dev === null) continue;
    if (CONAN_RANGE.test(line)) {
      ranges += 1;
      continue;
    }
    packages.push(conanRecord(line, 'conanfile.txt', dev));
  }
  const note = ranges === 0 ? CONAN_NOTE.replace('conan.lock', 'conanfile.txt') : `conanfile.txt marks no direct dependency. ${ranges} range ref${ranges === 1 ? '' : 's'} gave no record`;
  return { packages: dedupe(packages), rootDependencies: [], note };
}

/**
 * Names the baseline file of a manifest with a 40-hex `builtin-baseline`, or null (ADR-0050).
 * @param {string} text
 * @returns {{ url: string, sha256: null, size: null } | null}
 */
export function vcpkgBaseline(text) {
  let doc;
  try {
    doc = JSON.parse(text);
  } catch {
    return null;
  }
  const commit = isMap(doc) ? doc['builtin-baseline'] : undefined;
  return typeof commit === 'string' && BASELINE.test(commit) ? { url: VCPKG_BASELINE_URL(commit), sha256: null, size: null } : null;
}

/**
 * Reads the port versions of a baseline file, or a reason it gives none.
 * @param {{ text: string | null, reason?: string }} remote
 * @returns {{ versions: Map<string, string> | null, reason?: string }}
 */
function baselineVersions(remote) {
  if (remote.text === null) return { versions: null, reason: remote.reason ?? 'not read' };
  let doc;
  try {
    doc = JSON.parse(remote.text);
  } catch {
    return { versions: null, reason: 'not valid JSON' };
  }
  if (!isMap(doc) || !isMap(doc.default)) return { versions: null, reason: 'no default map' };
  /** @type {Map<string, string>} */
  const versions = new Map();
  for (const [name, entry] of Object.entries(doc.default)) {
    if (!isMap(entry) || typeof entry.baseline !== 'string' || !VERSION.test(entry.baseline)) continue;
    const portVersion = Number.isInteger(entry['port-version']) && entry['port-version'] > 0 ? `#${entry['port-version']}` : '';
    versions.set(name, `${entry.baseline}${portVersion}`);
  }
  return { versions };
}

/**
 * Parses a `vcpkg.json` manifest. A baseline file, when given, sets each unpinned port's version (ADR-0050).
 * @param {string} text
 * @param {{ remote?: { text: string | null, reason?: string } | null }} [options]
 */
export function parseVcpkgJson(text, { remote = null } = {}) {
  let doc;
  try {
    doc = JSON.parse(text);
  } catch {
    throw new LockfileError('vcpkg.json is not valid JSON');
  }
  if (!isMap(doc)) throw new LockfileError('vcpkg.json holds no manifest object');
  /** @type {Map<string, string>} */
  const overrides = new Map();
  for (const entry of Array.isArray(doc.overrides) ? doc.overrides : []) {
    const version = isMap(entry) ? entry.version ?? entry['version-string'] ?? entry['version-semver'] ?? entry['version-date'] : undefined;
    if (isMap(entry) && typeof entry.name === 'string' && typeof version === 'string' && VERSION.test(version)) overrides.set(entry.name, version);
  }
  const baseline = typeof doc['builtin-baseline'] === 'string' && BASELINE.test(doc['builtin-baseline']) ? `baseline-${doc['builtin-baseline'].slice(0, 12)}` : 'unpinned';
  if (doc.dependencies !== undefined && !Array.isArray(doc.dependencies)) throw new LockfileError('vcpkg.json holds a dependencies field that is not a list');
  const fromBaseline = remote ? baselineVersions(remote) : null;
  let missing = 0;
  const packages = [];
  for (const dep of doc.dependencies ?? []) {
    const name = typeof dep === 'string' ? dep : isMap(dep) ? dep.name : undefined;
    if (typeof name !== 'string' || !CPP_NAME.test(name)) throw new LockfileError('vcpkg.json holds a dependency in an unreadable form');
    const minimum = isMap(dep) && typeof dep['version>='] === 'string' && VERSION.test(dep['version>=']) ? dep['version>='] : null;
    let version = overrides.get(name) ?? minimum ?? null;
    if (version === null && fromBaseline?.versions) {
      version = fromBaseline.versions.get(name) ?? null;
      if (version === null) missing += 1;
    }
    packages.push(record(name, version ?? baseline, isMap(dep) && dep.host === true));
  }
  let note = VCPKG_NOTE;
  if (fromBaseline && !fromBaseline.versions) note = `${VCPKG_NOTE}. Baseline not read: ${fromBaseline.reason}.`;
  else if (fromBaseline) {
    note = 'vcpkg.json marks no direct dependency. A port with no override or minimum reads its baseline version.';
    if (missing > 0) note += ` ${missing} port${missing === 1 ? '' : 's'} missing from the baseline kept ${missing === 1 ? 'its label' : 'their labels'}.`;
  }
  return { packages: dedupe(packages), rootDependencies: [], note };
}
