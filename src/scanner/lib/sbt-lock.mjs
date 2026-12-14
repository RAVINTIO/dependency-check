// Reads `build.sbt.lock` from the sbt-dependency-lock plugin into Maven package records (ADR-0042).
// A dependency whose every configuration starts with `test` reads dev. The file marks no direct dependency.
// Errors never quote the input text.

import { LockfileError } from './lockfile.mjs';

/** The note each sbt lockfile entry carries. */
export const SBT_NOTE = 'build.sbt.lock marks no direct dependency, so no package reads direct';

const SHA1 = /^sha1:([0-9a-f]{40})$/i;

/** @param {unknown} value @returns {value is Record<string, any>} */
const isMap = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/** @param {unknown} value @returns {value is string} */
const isText = (value) => typeof value === 'string' && value !== '';

/**
 * Parses a `build.sbt.lock` file with `lockVersion` 1.
 * @param {string} text
 */
export function parseSbtLock(text) {
  let doc;
  try {
    doc = JSON.parse(text);
  } catch {
    throw new LockfileError('build.sbt.lock is not valid JSON');
  }
  if (!isMap(doc)) throw new LockfileError('build.sbt.lock is not a JSON object');
  if (doc.lockVersion !== 1) throw new LockfileError(`build.sbt.lock lockVersion ${Number(doc.lockVersion)} is not supported`);
  if (!Array.isArray(doc.dependencies)) throw new LockfileError('build.sbt.lock holds no dependencies list');

  /** @type {Map<string, any>} */
  const byKey = new Map();
  for (const dep of doc.dependencies) {
    if (!isMap(dep) || !isText(dep.org) || !isText(dep.name) || !isText(dep.version)) {
      throw new LockfileError('build.sbt.lock holds a dependency with no org, name, or version');
    }
    const name = `${dep.org}:${dep.name}`;
    const configurations = Array.isArray(dep.configurations) ? dep.configurations.filter(isText) : [];
    const dev = configurations.length > 0 && configurations.every((c) => c.startsWith('test'));
    const artifacts = Array.isArray(dep.artifacts) ? dep.artifacts : [];
    const hash = artifacts.map((a) => (isMap(a) && typeof a.hash === 'string' ? SHA1.exec(a.hash) : null)).find(Boolean);
    const integrity = hash ? `sha1-${Buffer.from(hash[1], 'hex').toString('base64')}` : null;
    const key = `${name}@${dep.version}`;
    if (!byKey.has(key)) {
      byKey.set(key, { name, version: dep.version, path: key, integrity, license: null, resolved: null, direct: false, dev, inBundle: false, depth: 2 });
    }
  }
  return { packages: [...byKey.values()], rootDependencies: [], note: SBT_NOTE };
}
