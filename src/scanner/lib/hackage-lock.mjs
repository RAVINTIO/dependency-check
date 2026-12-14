// Reads `cabal.project.freeze` and `stack.yaml.lock` into Haskell package records (ADR-0044).
// Neither file pins a package archive hash or marks a direct dependency.
// Errors never quote the input text.

import { LockfileError } from './lockfile.mjs';

/** The note a cabal freeze file carries. */
export const FREEZE_NOTE = 'cabal.project.freeze marks no direct dependency, so no package reads direct';

/** The note a Stack lockfile carries. */
export const STACK_NOTE = 'stack.yaml.lock marks no direct dependency, and snapshot packages stay unread';

const NAME = /^[A-Za-z0-9][A-Za-z0-9-]*$/;
const VERSION = /^[0-9]+(\.[0-9]+)*$/;
const COMMIT = /^[0-9a-f]{7,40}$/i;
const GIT_URL = /^https:\/\/[A-Za-z0-9.-]+\/[A-Za-z0-9._/-]+$/;

/**
 * Builds one package record.
 * @param {string} name @param {string} version @param {string | null} resolved
 */
function record(name, version, resolved) {
  return { name, version, path: `${name}@${version}`, integrity: null, license: null, resolved, direct: false, dev: false, inBundle: false, depth: 2 };
}

/** @param {any[]} list */
function dedupe(list) {
  /** @type {Map<string, any>} */
  const byKey = new Map();
  for (const pkg of list) if (!byKey.has(pkg.path)) byKey.set(pkg.path, pkg);
  return [...byKey.values()];
}

/**
 * Parses a `cabal.project.freeze` file.
 * @param {string} text
 */
export function parseCabalFreeze(text) {
  const lines = String(text).split(/\r?\n/);
  /** @type {string[]} */
  const field = [];
  let inside = false;
  for (const line of lines) {
    if (/^\S/.test(line)) {
      inside = false;
      const match = /^constraints:(.*)$/.exec(line);
      if (match) {
        inside = true;
        field.push(match[1]);
      }
    } else if (inside) {
      field.push(line);
    }
  }
  const packages = [];
  for (const raw of field.join(' ').split(',')) {
    const item = raw.trim().replace(/\s+/g, ' ');
    if (item === '') continue;
    const parts = item.split(' ');
    const name = parts[0].replace(/^any\./, '');
    if (!NAME.test(name)) throw new LockfileError('cabal.project.freeze holds a constraint with an unreadable package name');
    const rest = parts.slice(1);
    if (rest.length > 0 && rest.every((p) => /^[+-][A-Za-z0-9_-]+$/.test(p))) continue;
    if (rest.length === 1 && rest[0] === 'installed') continue;
    const version = rest.length === 1 && rest[0].startsWith('==') ? rest[0].slice(2) : rest.length === 2 && rest[0] === '==' ? rest[1] : '';
    if (!VERSION.test(version)) throw new LockfileError('cabal.project.freeze holds a constraint that is not an exact version pin');
    packages.push(record(name, version, null));
  }
  return { packages: dedupe(packages), rootDependencies: [], note: FREEZE_NOTE };
}

/**
 * Parses a `stack.yaml.lock` file.
 * @param {string} text
 */
export function parseStackLock(text) {
  const lines = String(text).split(/\r?\n/);
  const top = lines.filter((l) => /^[A-Za-z]/.test(l));
  if (!top.some((l) => /^packages:/.test(l))) throw new LockfileError('stack.yaml.lock holds no packages list');
  /** @type {Record<string, string>[]} */
  const items = [];
  let inPackages = false;
  /** @type {Record<string, string> | null} */
  let current = null;
  for (const line of lines) {
    if (/^\S/.test(line) && !line.startsWith('-') && !line.startsWith('#')) {
      inPackages = /^packages:/.test(line);
      current = null;
      continue;
    }
    if (!inPackages) continue;
    if (line.startsWith('- ')) {
      current = null;
      if (/^- completed:\s*$/.test(line)) {
        current = {};
        items.push(current);
      }
      continue;
    }
    if (/^  \S/.test(line)) {
      current = line.startsWith('  completed:') ? current : null;
      continue;
    }
    const match = /^    ([a-z-]+):\s*(.*)$/.exec(line);
    if (current && match) current[match[1]] = match[2].trim();
  }
  const packages = [];
  for (const item of items) {
    if (item.hackage !== undefined) {
      const ref = /^([A-Za-z0-9][A-Za-z0-9-]*)-([0-9]+(?:\.[0-9]+)*)(@.*)?$/.exec(item.hackage);
      if (!ref) throw new LockfileError('stack.yaml.lock holds a Hackage entry in an unreadable form');
      packages.push(record(ref[1], ref[2], null));
    } else if (item.git !== undefined && item.commit !== undefined) {
      if (!NAME.test(item.name ?? '') || !VERSION.test(item.version ?? '')) throw new LockfileError('stack.yaml.lock holds a git entry with no readable name or version');
      const resolved = GIT_URL.test(item.git) && COMMIT.test(item.commit) ? `git+${item.git}#${item.commit.toLowerCase()}` : null;
      packages.push(record(item.name, item.version, resolved));
    }
  }
  return { packages: dedupe(packages), rootDependencies: [], note: STACK_NOTE };
}
