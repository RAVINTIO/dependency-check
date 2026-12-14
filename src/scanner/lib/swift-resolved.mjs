// Reads `Package.resolved` into Swift package records (ADR-0038).
// Each remote pin is named by its repo URL in lowercase, as OSV names SwiftURL packages.
// Errors never quote the input text.

import { LockfileError } from './lockfile.mjs';

/** The note each SwiftPM lockfile entry carries. */
export const SWIFT_NOTE = 'Package.resolved marks no direct dependency, so no package reads direct';

/** Pin kinds that name code in the repo or on disk, not a package. */
const LOCAL_KINDS = new Set(['localSourceControl', 'fileSystem']);

/** @param {unknown} value @returns {value is Record<string, any>} */
const isMap = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Turns a repo URL into its SwiftURL name: host and path, lowercase, with no scheme, user, or `.git`.
 * `git@github.com:o/r.git` and `https://github.com/O/r` both give `github.com/o/r`.
 * @param {string} location
 * @returns {string | null}
 */
export function swiftUrlName(location) {
  let rest = location.trim();
  const scp = /^[A-Za-z0-9._-]+@([^:/]+):(.+)$/.exec(rest);
  if (scp) rest = `${scp[1]}/${scp[2]}`;
  else {
    const scheme = /^[A-Za-z][A-Za-z0-9+.-]*:\/\/(?:[^@/]+@)?(.+)$/.exec(rest);
    if (!scheme) return null;
    rest = scheme[1];
  }
  rest = rest.replace(/\/+$/, '').replace(/\.git$/i, '').toLowerCase();
  return /^[a-z0-9.-]+(:\d+)?(\/[a-z0-9._~-]+)+$/.test(rest) ? rest : null;
}

/**
 * Parses a `Package.resolved` file, version 1, 2, or 3.
 * @param {string} text
 */
export function parseSwiftResolved(text) {
  let doc;
  try {
    doc = JSON.parse(text);
  } catch {
    throw new LockfileError('Package.resolved is not valid JSON');
  }
  if (!isMap(doc)) throw new LockfileError('Package.resolved is not a JSON object');
  if (![1, 2, 3].includes(doc.version)) throw new LockfileError(`Package.resolved version ${Number(doc.version)} is not supported`);
  const pins = doc.version === 1 ? (isMap(doc.object) ? doc.object.pins : undefined) : doc.pins;
  if (!Array.isArray(pins)) throw new LockfileError('Package.resolved holds no pins list');

  /** @type {Map<string, { name: string, version: string, resolved: string | null }>} */
  const byKey = new Map();
  for (const pin of pins) {
    if (!isMap(pin)) throw new LockfileError('Package.resolved holds a pin that is not an object');
    if (LOCAL_KINDS.has(pin.kind)) continue;
    const state = isMap(pin.state) ? pin.state : {};
    const tagged = typeof state.version === 'string' && state.version ? state.version : null;
    const revision = typeof state.revision === 'string' && state.revision ? state.revision : null;
    let name;
    let resolved = null;
    if (pin.kind === 'registry') {
      name = typeof pin.identity === 'string' && pin.identity ? pin.identity.toLowerCase() : null;
    } else {
      const location = doc.version === 1 ? pin.repositoryURL : pin.location;
      name = typeof location === 'string' ? swiftUrlName(location) : null;
      if (name && revision) resolved = `git+${location}#${revision}`;
    }
    const version = tagged ?? revision;
    if (!name || !version) throw new LockfileError('Package.resolved holds a pin with no usable URL or version');
    const key = `${name}@${version}`;
    if (!byKey.has(key)) byKey.set(key, { name, version, resolved });
  }
  const packages = [...byKey.values()].map((pkg) => ({
    name: pkg.name,
    version: pkg.version,
    path: `${pkg.name}@${pkg.version}`,
    integrity: null,
    license: null,
    resolved: pkg.resolved,
    direct: false,
    dev: false,
    inBundle: false,
    depth: 2,
  }));
  return { packages, rootDependencies: [], note: SWIFT_NOTE };
}
