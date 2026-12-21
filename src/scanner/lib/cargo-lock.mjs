// Reads `Cargo.lock` into crate records (ADR-0032).
// A package with no `source` is a workspace member: it gives no record, and the crates it names read direct.
// The lockfile holds no dev flag, so every crate reads runtime.

import { LockfileError } from './lockfile.mjs';
import { sriOf } from './python-lock.mjs';
import { readToml } from './toml-subset.mjs';

/** The Cargo lockfile versions this parser reads. Version 1 files carry no `version` key. */
const VERSIONS = new Set(['1', '2', '3', '4']);

/** A crate name. */
const CRATE_NAME = /^[A-Za-z0-9_-]+$/;

/** A crate version. */
const CRATE_VERSION = /^[0-9][0-9A-Za-z.+-]*$/;

/** @param {unknown} value @returns {value is import('./toml-subset.mjs').TomlMap} */
const isMap = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Parses a `Cargo.lock` file.
 * @param {string} text
 */
export function parseCargoLock(text) {
  const doc = readToml(text);
  const version = doc.version === undefined ? '1' : String(doc.version);
  if (!VERSIONS.has(version)) throw new LockfileError(`Cargo.lock version ${version} is not supported`);
  const metadata = isMap(doc.metadata) ? doc.metadata : /** @type {import('./toml-subset.mjs').TomlMap} */ ({});

  /** @type {{ name: string, version: string, source: string | null, deps: string[], checksum: unknown }[]} */
  const entries = [];
  for (const pkg of Array.isArray(doc.package) ? doc.package : []) {
    if (!isMap(pkg)) throw new LockfileError('Cargo.lock holds a package that is not a table');
    if (typeof pkg.name !== 'string' || !CRATE_NAME.test(pkg.name)) throw new LockfileError('Cargo.lock holds a package with no valid name');
    if (typeof pkg.version !== 'string' || !CRATE_VERSION.test(pkg.version)) {
      throw new LockfileError('Cargo.lock holds a package with no valid version');
    }
    const source = typeof pkg.source === 'string' ? pkg.source : null;
    const old = source ? metadata[`checksum ${pkg.name} ${pkg.version} (${source})`] : undefined;
    entries.push({
      name: pkg.name,
      version: pkg.version,
      source,
      deps: (Array.isArray(pkg.dependencies) ? pkg.dependencies : []).filter((d) => typeof d === 'string'),
      checksum: pkg.checksum ?? old,
    });
  }

  /** @type {Map<string, typeof entries>} */
  const byName = new Map();
  for (const entry of entries) byName.set(entry.name, [...(byName.get(entry.name) ?? []), entry]);
  /** Resolves `name`, `name version`, or `name version (source)` to its packages. @param {string} dep */
  const resolve = (dep) => {
    const [name, ver] = dep.split(' ');
    const named = byName.get(name) ?? [];
    return ver ? named.filter((e) => e.version === ver) : named;
  };

  /** @type {Map<object, number>} */
  const depth = new Map();
  let level = entries.filter((e) => e.source === null).flatMap((m) => m.deps.flatMap(resolve)).filter((e) => e.source !== null);
  const direct = new Set(level);
  for (let d = 1; level.length; d += 1) {
    const next = [];
    for (const entry of level) {
      if (depth.has(entry) || entry.source === null) continue;
      depth.set(entry, d);
      next.push(...entry.deps.flatMap(resolve));
    }
    level = next;
  }

  /** @type {Map<string, any>} */
  const records = new Map();
  for (const entry of entries) {
    if (entry.source === null) continue;
    const key = `${entry.name}@${entry.version}`;
    if (records.has(key)) continue;
    const isDirect = direct.has(entry);
    records.set(key, {
      name: entry.name,
      version: entry.version,
      path: key,
      integrity: typeof entry.checksum === 'string' ? sriOf([`sha256:${entry.checksum}`]) : null,
      license: null,
      resolved: entry.source,
      direct: isDirect,
      dev: false,
      inBundle: false,
      depth: isDirect ? 1 : (depth.get(entry) ?? 2),
    });
  }
  const packages = [...records.values()];
  return { packages, rootDependencies: [...new Set(packages.filter((p) => p.direct).map((p) => p.name))] };
}
