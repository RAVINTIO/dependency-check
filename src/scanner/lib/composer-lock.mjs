// Reads `composer.lock` into PHP package records (ADR-0034).
// `packages-dev` entries read dev. The `composer.json` companion names the direct packages.
// Errors never quote the input text.

import { LockfileError } from './lockfile.mjs';

/** A Composer package name: `vendor/name`. Platform entries such as `php` and `ext-ctype` hold no slash. */
const PACKAGE_NAME = /^[a-z0-9]([_.-]?[a-z0-9]+)*\/[a-z0-9](([_.]|-{1,2})?[a-z0-9]+)*$/;

/**
 * @typedef {object} ComposerManifest
 * @property {Set<string>} runtime The `require` package names.
 * @property {Set<string>} dev The `require-dev` package names.
 */

/** @param {unknown} value @returns {value is Record<string, any>} */
const isMap = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Parses JSON text into an object, or throws a lockfile error that quotes no input.
 * @param {string} text
 * @param {string} file
 * @returns {Record<string, any>}
 */
function readObject(text, file) {
  let doc;
  try {
    doc = JSON.parse(text);
  } catch {
    throw new LockfileError(`${file} is not valid JSON`);
  }
  if (!isMap(doc)) throw new LockfileError(`${file} is not a JSON object`);
  return doc;
}

/**
 * Names the packages of a `require` map, without platform entries.
 * @param {unknown} map
 */
const packageNames = (map) => Object.keys(isMap(map) ? map : {}).map((name) => name.toLowerCase()).filter((name) => PACKAGE_NAME.test(name));

/**
 * Reads `composer.json` into its direct package names.
 * @param {string} _name
 * @param {string} text
 * @returns {ComposerManifest}
 */
export function readComposerJson(_name, text) {
  const doc = readObject(text, 'composer.json');
  return { runtime: new Set(packageNames(doc.require)), dev: new Set(packageNames(doc['require-dev'])) };
}

/**
 * Joins a Composer `license` value into one SPDX expression, or null.
 * @param {unknown} license
 */
function licenceOf(license) {
  const names = (Array.isArray(license) ? license : [license]).filter((n) => typeof n === 'string' && n.trim());
  return names.length ? names.join(' OR ') : null;
}

/**
 * Names the host of the entry's `notification-url`, which marks the repo it came from, or null (ADR-0071).
 * @param {Record<string, any>} entry
 * @returns {string | null}
 */
function registryOf(entry) {
  const url = entry['notification-url'];
  if (typeof url !== 'string') return null;
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}

/**
 * Names where a package came from: the dist URL, a git source, or null.
 * @param {Record<string, any>} entry
 */
function resolvedOf(entry) {
  const dist = isMap(entry.dist) ? entry.dist : {};
  if (typeof dist.url === 'string' && dist.url) return dist.url;
  const source = isMap(entry.source) ? entry.source : {};
  if (source.type === 'git' && typeof source.url === 'string') {
    return `git+${source.url}${typeof source.reference === 'string' && source.reference ? `#${source.reference}` : ''}`;
  }
  return null;
}

/**
 * Parses a `composer.lock` file, with direct names from `composer.json`.
 * @param {string} text
 * @param {ComposerManifest | null} manifest
 */
export function parseComposerLock(text, manifest) {
  const doc = readObject(text, 'composer.lock');
  /** @type {Map<string, { name: string, version: string, dev: boolean, resolved: string | null, registry: string | null, license: string | null, deps: string[] }>} */
  const byKey = new Map();
  for (const [section, dev] of /** @type {const} */ ([['packages', false], ['packages-dev', true]])) {
    const list = doc[section] ?? [];
    if (!Array.isArray(list)) throw new LockfileError(`composer.lock ${section} is not a list`);
    for (const entry of list) {
      if (!isMap(entry) || typeof entry.name !== 'string' || !entry.name || typeof entry.version !== 'string' || !entry.version) {
        throw new LockfileError(`composer.lock ${section} holds an entry with no name or version`);
      }
      const name = entry.name.toLowerCase();
      const key = `${name}@${entry.version}`;
      if (byKey.has(key)) continue;
      byKey.set(key, { name, version: entry.version, dev, resolved: resolvedOf(entry), registry: registryOf(entry), license: licenceOf(entry.license), deps: packageNames(entry.require) });
    }
  }

  const direct = new Set([...(manifest?.runtime ?? []), ...(manifest?.dev ?? [])]);
  /** @type {Map<string, (typeof byKey extends Map<string, infer V> ? V : never)[]>} */
  const byName = new Map();
  for (const pkg of byKey.values()) byName.set(pkg.name, [...(byName.get(pkg.name) ?? []), pkg]);
  /** @type {Map<object, number>} */
  const depth = new Map();
  let level = [...direct].flatMap((name) => byName.get(name) ?? []);
  for (let d = 1; level.length; d += 1) {
    const next = [];
    for (const pkg of level) {
      if (depth.has(pkg)) continue;
      depth.set(pkg, d);
      for (const dep of pkg.deps) next.push(...(byName.get(dep) ?? []));
    }
    level = next;
  }

  const packages = [...byKey.values()].map((pkg) => {
    const isDirect = direct.has(pkg.name);
    return {
      name: pkg.name,
      version: pkg.version,
      path: `${pkg.name}@${pkg.version}`,
      integrity: null,
      license: pkg.license,
      resolved: pkg.resolved,
      ...(pkg.registry ? { registry: pkg.registry } : {}),
      direct: isDirect,
      dev: pkg.dev,
      inBundle: false,
      depth: isDirect ? 1 : (depth.get(pkg) ?? 2),
    };
  });
  const rootDependencies = [...new Set(packages.filter((p) => p.direct && !p.dev).map((p) => p.name))];
  return manifest ? { packages, rootDependencies } : { packages, rootDependencies, note: 'no composer.json, so no package reads direct' };
}
