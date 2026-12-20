// Parses a yarn.lock into npm package version records: classic Yarn 1 (ADR-0027) or Yarn 2+ (ADR-0028).
// The file holds no tree and no dev flag, so direct and dev flags come from the companion package.json.
// The parser never logs the raw lockfile text.

import {
  LockfileError,
  MAX_LOCKFILE_CHARS,
  PACKAGE_VERSION,
  isPackageName,
  mergeCopies,
} from './lockfile.mjs';
import { readBerryItems } from './yarn-berry.mjs';

/** The lockfile note for a workspace root, whose workspace manifests the scan does not read. */
export const WORKSPACE_NOTE = 'workspace manifests not read: dev flags unknown';

/** Ranges that point at a local folder or workspace. npm 2+ writes these as links, which the scan skips. */
const FOLDER_RANGE = /^(link|portal|file|workspace):/;

/** An npm alias range: `npm:{real name}@{range}`. */
const ALIAS_PREFIX = 'npm:';

/** A sha1 hex digest, as Yarn 1 writes in the fragment of a tarball URL. */
const SHA1_HEX = /^[0-9a-f]{40}$/;

/** The dependency blocks whose lines add graph edges. */
const EDGE_BLOCKS = new Set(['dependencies', 'optionalDependencies']);

/**
 * @typedef {object} YarnEntry
 * @property {number} line The line number of the entry key.
 * @property {string[]} specifiers
 * @property {Record<string, string>} fields
 * @property {string[]} edges The specifiers this entry depends on.
 */

/**
 * Reads one token at the start of the text: a double-quoted string or a bare run up to a space.
 * @param {string} text
 * @param {number} line
 * @returns {{ value: string, rest: string }}
 */
function readToken(text, line) {
  if (!text.startsWith('"')) {
    const space = text.indexOf(' ');
    return space === -1 ? { value: text, rest: '' } : { value: text.slice(0, space), rest: text.slice(space + 1).trimStart() };
  }
  let end = 1;
  while (end < text.length && text[end] !== '"') end += text[end] === '\\' ? 2 : 1;
  if (end >= text.length) throw new LockfileError(`yarn.lock line ${line}: an unclosed quote`);
  const value = text.slice(1, end).replace(/\\(["\\])/g, '$1');
  return { value, rest: text.slice(end + 1).trimStart() };
}

/**
 * Splits an entry key line, without its colon, into specifiers.
 * @param {string} key
 * @param {number} line
 * @returns {string[]}
 */
function readSpecifiers(key, line) {
  const specifiers = [];
  let rest = key;
  while (rest !== '') {
    const token = readToken(rest, line);
    const value = token.value.endsWith(',') && !rest.startsWith('"') ? token.value.slice(0, -1) : token.value;
    specifiers.push(value);
    rest = token.rest.startsWith(',') ? token.rest.slice(1).trimStart() : token.rest;
  }
  return specifiers;
}

/**
 * Splits the lockfile into entries. Each line is a comment, a blank, a key at indent 0,
 * a field at indent 2, or a dependency at indent 4.
 * @param {string} text
 * @returns {YarnEntry[]}
 */
export function readEntries(text) {
  /** @type {YarnEntry[]} */
  const entries = [];
  /** @type {YarnEntry | null} */
  let entry = null;
  /** @type {string | null} */
  let block = null;
  const lines = text.split(/\r?\n/);
  for (const [index, raw] of lines.entries()) {
    const line = index + 1;
    const content = raw.trimStart();
    if (content === '' || content.startsWith('#')) continue;
    const indent = raw.length - content.length;
    const body = content.trimEnd();
    if (indent === 0) {
      if (!body.endsWith(':')) throw new LockfileError(`yarn.lock line ${line}: an entry key must end with a colon`);
      entry = { line, specifiers: readSpecifiers(body.slice(0, -1), line), fields: Object.create(null), edges: [] };
      entries.push(entry);
      block = null;
    } else if (indent === 2) {
      if (!entry) throw new LockfileError(`yarn.lock line ${line}: a field outside an entry`);
      if (body.endsWith(':') && !body.includes(' ')) {
        // A quoted block name, such as `"dependencies":`, names the same block.
        block = readToken(body.slice(0, -1), line).value;
        continue;
      }
      block = null;
      const { value: name, rest } = readToken(body, line);
      entry.fields[name] = readToken(rest, line).value;
    } else if (indent === 4 && entry && block !== null) {
      const { value: name, rest } = readToken(body, line);
      if (rest === '') throw new LockfileError(`yarn.lock line ${line}: a dependency needs a name and a range`);
      if (EDGE_BLOCKS.has(block)) entry.edges.push(`${name}@${readToken(rest, line).value}`);
    } else {
      throw new LockfileError(`yarn.lock line ${line}: unexpected indent`);
    }
  }
  return entries;
}

/**
 * Splits a specifier at its first `@` after the first character.
 * @param {string} specifier
 * @returns {{ name: string, range: string }}
 */
function splitSpecifier(specifier) {
  const at = specifier.indexOf('@', 1);
  return at === -1 ? { name: specifier, range: '' } : { name: specifier.slice(0, at), range: specifier.slice(at + 1) };
}

/**
 * Turns `resolved` into a URL with no hash fragment, and a sha1 SRI token when the fragment holds one.
 * Only an HTTP tarball URL loses its fragment. A git URL keeps its commit pin.
 * @param {string | undefined} resolved
 * @returns {{ resolved: string | null, sha1: string | null }}
 */
function readResolved(resolved) {
  if (resolved === undefined) return { resolved: null, sha1: null };
  const hash = resolved.indexOf('#');
  const url = hash === -1 ? resolved : resolved.slice(0, hash);
  if (hash === -1 || !/^https?:\/\//i.test(url) || !url.endsWith('.tgz')) return { resolved, sha1: null };
  const fragment = resolved.slice(hash + 1);
  return { resolved: url, sha1: SHA1_HEX.test(fragment) ? `sha1-${Buffer.from(fragment, 'hex').toString('base64')}` : null };
}

/**
 * True when every specifier of the entry points at a local folder. Yarn never mixes a folder with other ranges in one key.
 * @param {YarnEntry} entry
 * @returns {boolean}
 * @throws {LockfileError} If the key mixes a folder range with another range, which could hide a registry package.
 */
function isFolderEntry(entry) {
  const folders = entry.specifiers.filter((specifier) => FOLDER_RANGE.test(splitSpecifier(specifier).range)).length;
  if (folders > 0 && folders < entry.specifiers.length) {
    throw new LockfileError(`yarn.lock entry at line ${entry.line} mixes a local folder with other ranges`);
  }
  return folders > 0;
}

/**
 * Builds the record of one registry or git entry, and the sha1 that its tarball fragment holds.
 * @param {YarnEntry} entry
 * @returns {{ record: import('./lockfile.mjs').PackageVersion, sha1: string | null }}
 */
function toRecord(entry) {
  const first = splitSpecifier(entry.specifiers[0] ?? '');
  let { name } = first;
  if (first.range.startsWith(ALIAS_PREFIX)) name = splitSpecifier(first.range.slice(ALIAS_PREFIX.length)).name;
  if (!isPackageName(name.split('/'))) {
    throw new LockfileError(`yarn.lock entry at line ${entry.line} has a name that is not an npm package name`);
  }
  const { version, integrity } = entry.fields;
  if (version === undefined || version === '') throw new LockfileError(`yarn.lock entry at line ${entry.line} has no version`);
  if (!PACKAGE_VERSION.test(version)) {
    throw new LockfileError(`yarn.lock entry at line ${entry.line} has a version that is not a plain version`);
  }
  const { resolved, sha1 } = readResolved(entry.fields.resolved);
  const record = {
    name,
    version,
    path: entry.specifiers[0],
    integrity: integrity ?? null,
    license: null,
    resolved,
    direct: false,
    dev: false,
    inBundle: false,
    depth: 2,
  };
  return { record, sha1 };
}

/**
 * Lists every record key that the specifiers reach, breadth first through the edges.
 * @param {string[]} starts Record keys.
 * @param {Map<string, string[]>} edgesByKey
 * @returns {Set<string>}
 */
function reach(starts, edgesByKey) {
  const seen = new Set(starts);
  const queue = [...starts];
  for (let head = 0; head < queue.length; head += 1) {
    for (const next of edgesByKey.get(queue[head]) ?? []) {
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return seen;
}

/** A `__metadata:` key at indent 0 marks a Yarn 2+ lockfile. */
const BERRY_METADATA = /^__metadata:[ \t]*$/m;

/**
 * Turns one classic entry into a graph item. A folder entry gives no record.
 * @param {YarnEntry} entry
 * @returns {import('./yarn-berry.mjs').GraphItem}
 */
function classicItem(entry) {
  if (isFolderEntry(entry)) return { line: entry.line, specifiers: entry.specifiers, edges: entry.edges, record: null, sha1: null };
  const { record, sha1 } = toRecord(entry);
  return { line: entry.line, specifiers: entry.specifiers, edges: entry.edges, record, sha1 };
}

/**
 * Parses yarn.lock text, classic or Yarn 2+.
 * @param {string} text
 * @param {import('./manifest.mjs').Manifest | null} manifest
 * @returns {{ packages: import('./lockfile.mjs').PackageVersion[], rootDependencies: string[], note?: string }}
 * @throws {LockfileError} If the text is too long, or a line or entry fits no rule.
 */
export function parseYarnLock(text, manifest) {
  if (text.length > MAX_LOCKFILE_CHARS) throw new LockfileError(`lockfile is longer than ${MAX_LOCKFILE_CHARS} characters`);
  const body = text.startsWith('\uFEFF') ? text.slice(1) : text;
  const items = BERRY_METADATA.test(body) ? readBerryItems(body) : readEntries(body).map(classicItem);
  return buildGraph(items, manifest);
}

/**
 * Turns graph items into records, and sets direct and dev flags from the manifest.
 * @param {import('./yarn-berry.mjs').GraphItem[]} items
 * @param {import('./manifest.mjs').Manifest | null} manifest
 * @returns {{ packages: import('./lockfile.mjs').PackageVersion[], rootDependencies: string[], note?: string }}
 */
function buildGraph(items, manifest) {
  /** @type {Map<string, import('./lockfile.mjs').PackageVersion>} */
  const byKey = new Map();
  /** @type {Map<string, string>} The record key of each specifier. */
  const keyOf = new Map();
  /** @type {Map<string, string[]>} The specifiers each record depends on. */
  const specEdges = new Map();
  /** @type {Map<string, string>} A sha1 from a tarball fragment, used only when no copy has an integrity line. */
  const sha1ByKey = new Map();
  /** @type {Map<string, string[]>} The descriptors each patch node wraps. */
  const wrapsByKey = new Map();
  for (const item of items) {
    // An item with no record stays a node, so the reach passes through it.
    let key = `folder line ${item.line}`;
    if (item.record) {
      const { record, sha1 } = item;
      key = JSON.stringify([record.name, record.version]);
      const seen = byKey.get(key);
      byKey.set(key, seen ? mergeCopies(seen, record) : record);
      if (sha1 && !sha1ByKey.has(key)) sha1ByKey.set(key, sha1);
    }
    for (const specifier of item.specifiers) keyOf.set(specifier, key);
    specEdges.set(key, [...(specEdges.get(key) ?? []), ...item.edges]);
    if (item.wraps) wrapsByKey.set(key, item.wraps);
  }
  for (const [key, record] of byKey) record.integrity ??= sha1ByKey.get(key) ?? null;
  const packages = [...byKey.values()];
  if (!manifest) return { packages, rootDependencies: [] };

  /** @type {Map<string, string[]>} */
  const edgesByKey = new Map();
  for (const [key, specifiers] of specEdges) {
    edgesByKey.set(key, specifiers.flatMap((specifier) => keyOf.get(specifier) ?? []));
  }
  /** @type {Map<string, string[]>} The record keys of each installed name, for a root whose range matches no specifier. */
  const keysByName = new Map();
  for (const [specifier, key] of keyOf) {
    const { name } = splitSpecifier(specifier);
    const keys = keysByName.get(name) ?? [];
    if (!keys.includes(key)) keys.push(key);
    keysByName.set(name, keys);
  }
  // A root whose range matches no specifier, as in a stale lockfile, takes every key of its name.
  // A dev root takes a key only when one exists, so a doubt never widens the dev set.
  const rootKeys = (/** @type {string[]} */ names, /** @type {boolean} */ wide) => names.flatMap((name) => {
    const range = manifest.ranges[name] ?? '';
    // A Yarn 2+ key names the protocol, so a bare range also matches its `npm:` form.
    const exact = keyOf.get(`${name}@${range}`) ?? keyOf.get(`${name}@npm:${range}`);
    if (exact) return [exact];
    const keys = keysByName.get(name) ?? [];
    return wide || keys.length === 1 ? keys : [];
  });

  // A direct patch range makes the package it wraps direct.
  const direct = new Set(rootKeys([...manifest.runtime, ...manifest.dev, ...manifest.optional, ...manifest.peer], true)
    .flatMap((key) => [key, ...(wrapsByKey.get(key) ?? []).flatMap((specifier) => keyOf.get(specifier) ?? [])]));
  const runtime = reach(rootKeys([...manifest.runtime, ...manifest.optional, ...manifest.peer], true), edgesByKey);
  const devOnly = manifest.workspaces ? new Set() : reach(rootKeys(manifest.dev, false), edgesByKey);
  for (const [key, record] of byKey) {
    record.direct = direct.has(key);
    record.depth = record.direct ? 1 : 2;
    record.dev = devOnly.has(key) && !runtime.has(key);
  }
  const result = { packages, rootDependencies: [...manifest.runtime] };
  return manifest.workspaces ? { ...result, note: WORKSPACE_NOTE } : result;
}
