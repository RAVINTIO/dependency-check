// Reads `gradle.lockfile` into Java package records (ADR-0036).
// A line whose configurations all start with `test` reads dev. The file marks no direct dependency.
// Errors name the line only, and never quote the input text.

import { LockfileError } from './lockfile.mjs';

/** A dependency line: `group:artifact:version=configuration,...`. */
const ENTRY = /^([A-Za-z0-9_.-]+):([A-Za-z0-9_.-]+):([A-Za-z0-9_.+-]+)=([A-Za-z0-9_]+(?:,[A-Za-z0-9_]+)*)$/;

/** The note each Gradle lockfile entry carries. */
export const GRADLE_NOTE = 'gradle.lockfile marks no direct dependency, so no package reads direct';

/**
 * Parses a `gradle.lockfile` file.
 * @param {string} text
 */
export function parseGradleLock(text) {
  /** @type {Map<string, { name: string, version: string, dev: boolean }>} */
  const byKey = new Map();
  text.split(/\r?\n/).forEach((raw, index) => {
    const body = raw.trim();
    if (!body || body.startsWith('#') || body.startsWith('empty=')) return;
    const match = ENTRY.exec(body);
    if (!match) throw new LockfileError(`gradle.lockfile line ${index + 1}: dependency line is not valid`);
    const name = `${match[1]}:${match[2]}`;
    const dev = match[4].split(',').every((configuration) => configuration.startsWith('test'));
    const key = `${name}@${match[3]}`;
    const known = byKey.get(key);
    if (known) known.dev = known.dev && dev;
    else byKey.set(key, { name, version: match[3], dev });
  });
  const packages = [...byKey.values()].map((pkg) => ({
    name: pkg.name,
    version: pkg.version,
    path: `${pkg.name}@${pkg.version}`,
    integrity: null,
    license: null,
    resolved: null,
    direct: false,
    dev: pkg.dev,
    inBundle: false,
    depth: 2,
  }));
  return { packages, rootDependencies: [], note: GRADLE_NOTE };
}
