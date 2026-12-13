// Reads the entries of a Yarn 2+ yarn.lock, which is YAML with a `__metadata` block (ADR-0028).
// The Yarn 1 graph step in yarn-lock.mjs turns the entries into records and flags.
// The reader never logs or quotes the raw lockfile text.

import { LockfileError, PACKAGE_VERSION, isPackageName, isPlainObject } from './lockfile.mjs';
import { readYaml } from './yaml-subset.mjs';

/** The `__metadata` versions the reader reads: Yarn 2 wrote 4, Yarn 4 writes 8 and later. */
const MIN_VERSION = 4;
const MAX_VERSION = 10;

/** Resolution protocols that point at a local folder or workspace. They give no record. */
const FOLDER_PROTOCOLS = new Set(['workspace', 'link', 'portal', 'file']);

/** A descriptor range that already names its protocol, such as `npm:^1.0.0`. */
const HAS_PROTOCOL = /^[a-z][a-z+]*:/i;

/**
 * @typedef {object} GraphItem One lockfile entry, ready for the graph step.
 * @property {number} line
 * @property {string[]} specifiers The descriptors of the entry key.
 * @property {string[]} edges The descriptors this entry depends on.
 * @property {import('./lockfile.mjs').PackageVersion | null} record Null for an entry that gives no record.
 * @property {string | null} sha1
 * @property {string[]} [wraps] The descriptors a patch entry wraps. A direct patch makes them direct.
 */

/**
 * True for a map, with or without a prototype.
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isMap(value) {
  return isPlainObject(value) || (typeof value === 'object' && value !== null && !Array.isArray(value) && Object.getPrototypeOf(value) === null);
}

/**
 * Lists the line number of each key at indent 0, in order, so errors can name an entry's line.
 * @param {string} text
 * @returns {number[]}
 */
function keyLines(text) {
  const lines = [];
  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    if (raw !== '' && raw[0] !== ' ' && raw[0] !== '#' && raw[0] !== '\t') lines.push(index + 1);
  }
  return lines;
}

/**
 * Turns a dependency range into a descriptor range. A range with no protocol means `npm:`.
 * @param {string} range
 * @returns {string}
 */
function withProtocol(range) {
  return HAS_PROTOCOL.test(range) ? range : `npm:${range}`;
}

/**
 * Lists the inner descriptor of each `patch:` descriptor, such as `a@npm:^1.0.0` from `a@patch:a@npm%3A^1.0.0#...`.
 * @param {string[]} specifiers
 * @returns {string[]}
 */
function patchTargets(specifiers) {
  const targets = [];
  for (const specifier of specifiers) {
    const at = specifier.indexOf('@patch:', 1);
    if (at === -1) continue;
    const inner = specifier.slice(at + '@patch:'.length).split('#')[0];
    try {
      const decoded = decodeURIComponent(inner);
      const split = decoded.indexOf('@', 1);
      // Yarn 2 wrote the inner range with no protocol, such as `foo@1.0.0`.
      targets.push(split === -1 ? decoded : `${decoded.slice(0, split)}@${withProtocol(decoded.slice(split + 1))}`);
    } catch {
      // A target that does not decode names no entry, so it adds no edge.
    }
  }
  return targets;
}

/**
 * Builds the graph item of one entry.
 * @param {string} key
 * @param {Record<string, unknown>} entry
 * @param {number} line
 * @returns {GraphItem}
 */
function toItem(key, entry, line) {
  const specifiers = key.split(',').map((item) => item.trim()).filter((item) => item !== '');
  const edges = Object.entries(isMap(entry.dependencies) ? entry.dependencies : {})
    .filter(([, range]) => typeof range === 'string')
    .map(([name, range]) => `${name}@${withProtocol(/** @type {string} */ (range))}`);
  const { resolution, version } = entry;
  if (typeof resolution !== 'string') throw new LockfileError(`yarn.lock entry at line ${line} has no resolution`);
  const at = resolution.indexOf('@', 1);
  const reference = at === -1 ? '' : resolution.slice(at + 1);
  const protocol = HAS_PROTOCOL.exec(reference)?.[0].slice(0, -1);
  if (!protocol) throw new LockfileError(`yarn.lock entry at line ${line} has a resolution with no protocol`);
  if (FOLDER_PROTOCOLS.has(protocol)) return { line, specifiers, edges, record: null, sha1: null };
  if (protocol === 'patch') {
    const wraps = patchTargets(specifiers);
    return { line, specifiers, edges: [...edges, ...wraps], record: null, sha1: null, wraps };
  }
  const name = resolution.slice(0, at);
  if (!isPackageName(name.split('/'))) throw new LockfileError(`yarn.lock entry at line ${line} has a name that is not an npm package name`);
  if (typeof version !== 'string' || !PACKAGE_VERSION.test(version)) {
    throw new LockfileError(`yarn.lock entry at line ${line} has a version that is not a plain version`);
  }
  const record = {
    name,
    version,
    path: specifiers[0] ?? key,
    integrity: null,
    license: null,
    resolved: resolution,
    direct: false,
    dev: false,
    inBundle: false,
    depth: 2,
  };
  return { line, specifiers, edges, record, sha1: null };
}

/**
 * Reads every entry of a Yarn 2+ lockfile.
 * @param {string} text The lockfile text, with no byte order mark.
 * @returns {GraphItem[]}
 * @throws {LockfileError} If the YAML is outside the subset, the version is unknown, or an entry is malformed.
 */
export function readBerryItems(text) {
  const [document] = readYaml(text);
  if (!isMap(document)) throw new LockfileError('Yarn lockfile version unknown is not supported');
  const metadata = document.__metadata;
  const raw = isMap(metadata) ? metadata.version : undefined;
  const version = typeof raw === 'string' && /^[0-9]{1,3}$/.test(raw) ? Number(raw) : null;
  if (version === null || version < MIN_VERSION || version > MAX_VERSION) {
    throw new LockfileError(`Yarn lockfile version ${version ?? 'unknown'} is not supported`);
  }
  const lines = keyLines(text);
  /** @type {GraphItem[]} */
  const items = [];
  for (const [index, [key, entry]] of Object.entries(document).entries()) {
    if (key === '__metadata') continue;
    const line = lines[index] ?? 0;
    items.push(toItem(key, isMap(entry) ? entry : {}, line));
  }
  return items;
}
