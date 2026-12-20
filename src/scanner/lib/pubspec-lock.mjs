// Reads `pubspec.lock` into Dart package records (ADR-0039).
// The reader handles the YAML form that pub writes: two-space indents and one key per line.
// Errors never quote the input text.

import { LockfileError } from './lockfile.mjs';

/** Sources that name code in the Flutter SDK or the repo, not a package. */
const SKIPPED_SOURCES = new Set(['sdk', 'path']);

/** @param {string} value */
const unquote = (value) => {
  const v = value.trim();
  if (v.length >= 2 && ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")))) return v.slice(1, -1);
  return v;
};

/**
 * Splits one line into its indent, key, and value. Returns null for a line that is not `key: value`.
 * @param {string} line
 */
function splitLine(line) {
  const indent = line.length - line.trimStart().length;
  const body = line.slice(indent);
  const colon = body.startsWith('"') ? body.indexOf('":') + 1 : body.indexOf(':');
  if (colon <= 0 || (body.length > colon + 1 && body[colon + 1] !== ' ')) return null;
  return { indent, key: unquote(body.slice(0, colon)), value: body.slice(colon + 1).trim() };
}

/** @param {string} hex */
const sriOf = (hex) => (/^[0-9a-f]{64}$/i.test(hex) ? `sha256-${Buffer.from(hex, 'hex').toString('base64')}` : null);

/** The hosts that serve pub.dev data (ADR-0066). */
const PUBLIC_PUB_HOSTS = new Set(['pub.dev', 'pub.dartlang.org']);

/**
 * Gives the archive URL of an entry from a private pub host, or null for pub.dev or no URL.
 * @param {string | undefined} url
 * @param {string} name
 * @param {string} version
 * @returns {string | null}
 */
function privateArchive(url, name, version) {
  if (!url) return null;
  let host;
  try {
    host = new URL(url);
  } catch {
    return null;
  }
  if (host.protocol !== 'https:' && host.protocol !== 'http:') return null;
  if (PUBLIC_PUB_HOSTS.has(host.hostname.replace(/\.$/, ''))) return null;
  if ([name, version].some((part) => part === '.' || part === '..')) return null;
  return `${url.replace(/\/+$/, '')}/packages/${encodeURIComponent(name)}/versions/${encodeURIComponent(version)}.tar.gz`;
}

/**
 * Parses a `pubspec.lock` file.
 * @param {string} text
 */
export function parsePubspecLock(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '' && !l.trimStart().startsWith('#'));
  const start = lines.findIndex((l) => /^packages:/.test(l));
  if (start < 0) throw new LockfileError('pubspec.lock holds no packages map');
  const head = splitLine(lines[start]);
  /** @type {Array<{ name: string, fields: Map<string, string>, description: Map<string, string> }>} */
  const blocks = [];
  if (head && head.value !== '' && head.value !== '{}') throw new LockfileError('pubspec.lock holds a packages entry that is not a map');
  if (head && head.value === '') {
    for (let i = start + 1; i < lines.length; i += 1) {
      const entry = splitLine(lines[i]);
      if (!entry || entry.indent === 0) {
        if (entry) break;
        throw new LockfileError('pubspec.lock holds a line that is not a key and value');
      }
      if (entry.indent === 2) {
        if (entry.value !== '') throw new LockfileError('pubspec.lock holds a package that is not a map');
        blocks.push({ name: entry.key, fields: new Map(), description: new Map() });
        continue;
      }
      const block = blocks.at(-1);
      if (!block) throw new LockfileError('pubspec.lock holds a field outside a package');
      if (entry.indent === 4) block.fields.set(entry.key, unquote(entry.value));
      else if (entry.indent === 6) block.description.set(entry.key, unquote(entry.value));
    }
  }

  /** @type {Map<string, any>} */
  const byKey = new Map();
  for (const block of blocks) {
    const source = block.fields.get('source');
    if (source && SKIPPED_SOURCES.has(source)) continue;
    if (source !== 'hosted' && source !== 'git') throw new LockfileError('pubspec.lock holds a package with an unknown source');
    const version = block.fields.get('version');
    if (!version || !block.name) throw new LockfileError('pubspec.lock holds a package with no version');
    const kind = block.fields.get('dependency') ?? 'transitive';
    const direct = kind.startsWith('direct');
    const dev = kind === 'direct dev';
    let integrity = null;
    let resolved = null;
    if (source === 'hosted') {
      integrity = sriOf(block.description.get('sha256') ?? '');
      resolved = privateArchive(block.description.get('url'), block.name, version);
    } else {
      const url = block.description.get('url');
      const ref = block.description.get('resolved-ref');
      if (url && ref) resolved = `git+${url}#${ref}`;
    }
    const key = `${block.name}@${version}`;
    if (!byKey.has(key)) {
      byKey.set(key, { name: block.name, version, path: key, integrity, license: null, resolved, direct, dev, inBundle: false, depth: direct ? 1 : 2 });
    }
  }
  const packages = [...byKey.values()];
  return { packages, rootDependencies: [...new Set(packages.filter((p) => p.direct).map((p) => p.name))] };
}
