// Reads `packages.lock.json` into .NET package records (ADR-0035).
// A name and version gives one record across every target framework. NuGet names merge without case.
// Errors never quote the input text.

import { LockfileError } from './lockfile.mjs';

/** A base64 SHA-512 digest: 64 bytes. */
const SHA512_BASE64 = /^[A-Za-z0-9+/]{86}==$/;

/** @param {unknown} value @returns {value is Record<string, any>} */
const isMap = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Parses a `packages.lock.json` file.
 * @param {string} text
 */
export function parseNugetLock(text) {
  let doc;
  try {
    doc = JSON.parse(text);
  } catch {
    throw new LockfileError('packages.lock.json is not valid JSON');
  }
  if (!isMap(doc)) throw new LockfileError('packages.lock.json is not a JSON object');
  if (doc.version !== 1 && doc.version !== 2) throw new LockfileError(`packages.lock.json version ${Number(doc.version)} is not supported`);
  if (!isMap(doc.dependencies)) throw new LockfileError('packages.lock.json holds no dependencies map');

  /** @type {Map<string, { name: string, version: string, direct: boolean, integrity: string | null, deps: Set<string> }>} */
  const byKey = new Map();
  for (const framework of Object.values(doc.dependencies)) {
    if (!isMap(framework)) throw new LockfileError('packages.lock.json holds a framework that is not a map');
    for (const [name, entry] of Object.entries(framework)) {
      if (!isMap(entry)) throw new LockfileError('packages.lock.json holds a package that is not a map');
      if (entry.type === 'Project') continue;
      if (typeof entry.resolved !== 'string' || !entry.resolved) throw new LockfileError('packages.lock.json holds a package with no resolved version');
      const key = `${name.toLowerCase()}@${entry.resolved.toLowerCase()}`;
      let pkg = byKey.get(key);
      if (!pkg) {
        pkg = { name, version: entry.resolved, direct: false, integrity: null, deps: new Set() };
        byKey.set(key, pkg);
      }
      if (entry.type === 'Direct') pkg.direct = true;
      if (!pkg.integrity && typeof entry.contentHash === 'string' && SHA512_BASE64.test(entry.contentHash)) pkg.integrity = `sha512-${entry.contentHash}`;
      for (const dep of Object.keys(isMap(entry.dependencies) ? entry.dependencies : {})) pkg.deps.add(dep.toLowerCase());
    }
  }

  /** @type {Map<string, (typeof byKey extends Map<string, infer V> ? V : never)[]>} */
  const byName = new Map();
  for (const pkg of byKey.values()) byName.set(pkg.name.toLowerCase(), [...(byName.get(pkg.name.toLowerCase()) ?? []), pkg]);
  /** @type {Map<object, number>} */
  const depth = new Map();
  let level = [...byKey.values()].filter((pkg) => pkg.direct);
  for (let d = 1; level.length; d += 1) {
    const next = [];
    for (const pkg of level) {
      if (depth.has(pkg)) continue;
      depth.set(pkg, d);
      for (const dep of pkg.deps) next.push(...(byName.get(dep) ?? []));
    }
    level = next;
  }

  const packages = [...byKey.values()].map((pkg) => ({
    name: pkg.name,
    version: pkg.version,
    path: `${pkg.name}@${pkg.version}`,
    integrity: pkg.integrity,
    license: null,
    resolved: null,
    direct: pkg.direct,
    dev: false,
    inBundle: false,
    depth: pkg.direct ? 1 : (depth.get(pkg) ?? 2),
  }));
  return { packages, rootDependencies: [...new Set(packages.filter((p) => p.direct).map((p) => p.name))] };
}
