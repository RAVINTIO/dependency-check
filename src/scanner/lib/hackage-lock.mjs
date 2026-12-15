// Reads `cabal.project.freeze` and `stack.yaml.lock` into Haskell package records (ADR-0044).
// Neither file pins a package archive hash or marks a direct dependency.
// Errors never quote the input text.

import { LockfileError } from './lockfile.mjs';
import { parseSnapshotVersions } from './stackage.mjs';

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
 * Names the snapshot a `stack.yaml.lock` pins, with its size and SHA-256, or null (ADR-0047).
 * @param {string} text
 * @returns {import('./stackage.mjs').RemoteSpec | null}
 */
export function stackSnapshot(text) {
  let inSnapshots = false;
  /** @type {Record<string, string>} */
  const fields = {};
  for (const line of String(text).split(/\r?\n/)) {
    if (/^\S/.test(line) && !line.startsWith('-')) {
      if (inSnapshots && fields.url) break;
      inSnapshots = /^snapshots:/.test(line);
      continue;
    }
    if (!inSnapshots) continue;
    if (line.startsWith('- ') && fields.url) break;
    const match = /^    (url|sha256|size):\s*(\S+)\s*$/.exec(line);
    if (match) fields[match[1]] = match[2];
  }
  if (!fields.url || !/^[0-9a-f]{64}$/.test(fields.sha256 ?? '') || !/^[0-9]+$/.test(fields.size ?? '')) return null;
  return { url: fields.url, sha256: fields.sha256, size: Number(fields.size) };
}

/**
 * Parses a `stack.yaml.lock` file. With a `package.yaml` read, each direct name gets its
 * extra-dep version or its snapshot version (ADR-0047).
 * @param {string} text
 * @param {{ manifest?: { name: string | null, runtime: Set<string>, dev: Set<string> } | null, remote?: { text: string | null, reason?: string } | null }} [options]
 */
export function parseStackLock(text, { manifest = null, remote = null } = {}) {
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
  const extras = dedupe(packages);
  if (!manifest) return { packages: extras, rootDependencies: [], note: STACK_NOTE };
  const snapshot = remote?.text ? parseSnapshotVersions(remote.text) : new Map();
  /** @type {Map<string, any>} */
  const byName = new Map(extras.map((pkg) => [pkg.name, pkg]));
  const roots = [];
  let unmatched = 0;
  for (const name of [...manifest.runtime, ...manifest.dev]) {
    if (name === manifest.name) continue;
    const isDev = !manifest.runtime.has(name);
    let pkg = byName.get(name);
    if (!pkg && snapshot.has(name)) {
      pkg = record(name, /** @type {string} */ (snapshot.get(name)), null);
      byName.set(name, pkg);
    }
    if (!pkg) {
      unmatched += 1;
      continue;
    }
    Object.assign(pkg, { direct: true, dev: isDev, depth: 1 });
    if (!isDev) roots.push(name);
  }
  const parts = ['Direct names come from package.yaml. Transitive snapshot packages stay unread.'];
  if (remote && remote.text === null) parts.push(`Snapshot not read: ${remote.reason ?? 'unknown cause'}.`);
  else if (unmatched > 0) parts.push(`${unmatched} direct name${unmatched === 1 ? '' : 's'} outside the snapshot gave no record.`);
  return { packages: [...byName.values()], rootDependencies: roots, note: parts.join(' ') };
}
