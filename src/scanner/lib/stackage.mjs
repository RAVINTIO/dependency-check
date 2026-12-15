// Reads the direct dependencies of an hpack `package.yaml`, the versions of a Stackage snapshot,
// and fetches a snapshot only when it matches the size and SHA-256 its lockfile pins (ADR-0047).
// Nothing here quotes input text in an error or a note.

import { createHash } from 'node:crypto';
import { readText } from './body.mjs';

/** The only place the scan fetches a snapshot from. */
export const SNAPSHOT_PREFIX = 'https://raw.githubusercontent.com/commercialhaskell/stackage-snapshots/';
/** The largest snapshot body the reader reads, in bytes. */
export const MAX_SNAPSHOT_BYTES = 5_000_000;
export const TIMEOUT_MS = 30000;

const NAME = /^[A-Za-z][A-Za-z0-9-]*/;
const DEV_SECTIONS = new Set(['tests', 'benchmarks', 'custom-setup']);

/** @param {string} line */
const indentOf = (line) => line.length - line.trimStart().length;

/**
 * Takes the package name at the start of one dependency item.
 * @param {string} item
 */
function nameOf(item) {
  return NAME.exec(item.trim().replace(/^["']/, ''))?.[0] ?? null;
}

/**
 * Reads every `dependencies` name in an hpack `package.yaml`. Block scalars are skipped.
 * @param {string} text
 * @returns {{ name: string | null, runtime: Set<string>, dev: Set<string> }}
 */
export function readHpackDependencies(text) {
  const lines = String(text)
    .split(/\r?\n/)
    .map((line) => (/^\s*#/.test(line) ? '' : line.replace(/\s+#.*$/, '')));
  /** @type {string | null} */
  let own = null;
  let top = '';
  const runtime = new Set();
  const dev = new Set();
  const add = (/** @type {string | null} */ name, /** @type {boolean} */ isDev) => {
    if (name !== null) (isDev ? dev : runtime).add(name);
  };
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.trim() === '') continue;
    const indent = indentOf(line);
    if (/:\s*[|>][-+0-9]*\s*$/.test(line)) {
      while (i + 1 < lines.length && (lines[i + 1].trim() === '' || indentOf(lines[i + 1]) > indent)) i += 1;
      continue;
    }
    if (indent === 0) {
      const key = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
      if (key) {
        top = key[1];
        if (key[1] === 'name') own = nameOf(key[2]);
      }
    }
    const deps = /^(\s*)(- )?dependencies:\s*(.*)$/.exec(line);
    if (!deps) continue;
    const isDev = DEV_SECTIONS.has(top);
    const keyIndent = deps[1].length + (deps[2] ? 2 : 0);
    const inline = deps[3].trim();
    if (inline !== '') {
      for (const item of inline.replace(/^\[|\]$/g, '').split(',')) add(nameOf(item), isDev);
      continue;
    }
    /** @type {number | null} */
    let itemIndent = null;
    while (i + 1 < lines.length) {
      const next = lines[i + 1];
      if (next.trim() === '') {
        i += 1;
        continue;
      }
      const at = indentOf(next);
      const listItem = /^\s*- (.*)$/.exec(next);
      if (at < keyIndent || (at === keyIndent && !listItem)) break;
      i += 1;
      itemIndent ??= at;
      if (at !== itemIndent) continue;
      if (listItem) add(nameOf(listItem[1]), isDev);
      else add(/^\s*([A-Za-z][A-Za-z0-9-]*)\s*:/.exec(next)?.[1] ?? null, isDev);
    }
  }
  for (const name of runtime) dev.delete(name);
  return { name: own, runtime, dev };
}

/**
 * Reads the package versions a Stackage snapshot lists.
 * @param {string} text
 * @returns {Map<string, string>}
 */
export function parseSnapshotVersions(text) {
  const versions = new Map();
  for (const line of String(text).split(/\r?\n/)) {
    const match = /^- hackage: ([A-Za-z0-9][A-Za-z0-9-]*)-([0-9]+(?:\.[0-9]+)*)(?:@\S*)?\s*$/.exec(line);
    if (match && !versions.has(match[1])) versions.set(match[1], match[2]);
  }
  return versions;
}

/**
 * @typedef {object} RemoteSpec
 * @property {string} url
 * @property {string | null} sha256 Lowercase hex, or null for a vcpkg baseline at a commit (ADR-0050).
 * @property {number | null} size In bytes, or null for a vcpkg baseline at a commit.
 */

/** A vcpkg baseline file at a 40-hex commit. The commit pins its content (ADR-0050). */
const VCPKG_BASELINE = /^https:\/\/raw\.githubusercontent\.com\/microsoft\/vcpkg\/[0-9a-f]{40}\/versions\/baseline\.json$/;

/**
 * Creates a reader that fetches each pinned snapshot or vcpkg baseline once, with no credentials.
 * @param {{ fetch?: typeof globalThis.fetch }} [options]
 * @returns {(spec: RemoteSpec) => Promise<{ text: string | null, reason?: string }>}
 */
export function createRemoteReader({ fetch = globalThis.fetch } = {}) {
  /** @type {Map<string, Promise<{ text: string | null, reason?: string }>>} */
  const cache = new Map();

  /** @param {RemoteSpec} spec */
  async function fetchOne(spec) {
    const pinnedByCommit = spec.sha256 === null && spec.size === null;
    const kind = pinnedByCommit ? 'baseline' : 'snapshot';
    if (pinnedByCommit ? !VCPKG_BASELINE.test(spec.url) : !spec.url.startsWith(SNAPSHOT_PREFIX)) return { text: null, reason: `${kind} host not allowed` };
    if (spec.size !== null && spec.size > MAX_SNAPSHOT_BYTES) return { text: null, reason: `${kind} too large` };
    let text;
    try {
      const response = await fetch(spec.url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!response.ok) return { text: null, reason: `${kind} fetch failed: HTTP ${response.status}` };
      text = await readText(response, { maxBytes: MAX_SNAPSHOT_BYTES });
    } catch {
      return { text: null, reason: `${kind} fetch failed` };
    }
    if (pinnedByCommit) return { text };
    if (Buffer.byteLength(text) !== spec.size) return { text: null, reason: 'snapshot size differs from the lockfile' };
    if (createHash('sha256').update(text).digest('hex') !== spec.sha256) return { text: null, reason: 'snapshot SHA-256 differs from the lockfile' };
    return { text };
  }

  return (spec) => {
    const key = `${spec.url} ${spec.sha256} ${spec.size}`;
    let pending = cache.get(key);
    if (!pending) {
      pending = fetchOne(spec);
      cache.set(key, pending);
    }
    return pending;
  };
}
