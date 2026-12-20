// GitHub archive client: reads the imports of a repo's default branch (ADR-0024), or extracts it for the Maven resolver (ADR-0052).
// The token goes to the API host only. The client follows the archive redirect by hand, with no Authorization header.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { discardBody } from './body.mjs';
import { createImportCollector } from './imports.mjs';
import { MAX_TARBALL_BYTES, MAX_UNPACKED_BYTES, TarballError, gunzip, readBytes, walkTar } from './tarball.mjs';

export const TIMEOUT_MS = 60000;
export const REQUEST_FAILED = 'archive request failed';
export const TOO_LARGE = 'archive too large';
export const UNREADABLE = 'archive unreadable';
export const OUTSIDE = 'archive holds a path outside its folder';

const DEFAULT_API_BASE = 'https://api.github.com';
const API_VERSION = '2022-11-28';
const SEGMENT = /^[A-Za-z0-9_.-]+$/;

/**
 * Tells whether a string is a safe owner or repo path part: no slash, query, fragment or dot segment.
 * @param {string} part
 */
function validPart(part) {
  return typeof part === 'string' && SEGMENT.test(part) && part !== '.' && part !== '..';
}

/** @typedef {import('./imports.mjs').ImportResult} ImportResult */

/**
 * @param {string} reason
 * @returns {ImportResult}
 */
const skipped = (reason) => ({ status: 'skipped', reason });

/**
 * Creates the archive client.
 * @param {{ fetch?: typeof globalThis.fetch, apiBase?: string, token?: string, maxBytes?: number, maxUnpackedBytes?: number, timeoutMs?: number }} [options]
 */
export function createRepoArchiveClient({
  fetch = globalThis.fetch,
  apiBase = DEFAULT_API_BASE,
  token,
  maxBytes = MAX_TARBALL_BYTES,
  maxUnpackedBytes = MAX_UNPACKED_BYTES,
  timeoutMs = TIMEOUT_MS,
} = {}) {
  /**
   * Requests the archive, and follows one redirect to an HTTPS host without the token.
   * @param {string} owner
   * @param {string} repo
   * @returns {Promise<Response | null>} The archive answer, or null on any failure.
   */
  async function request(owner, repo) {
    if (![owner, repo].every(validPart)) return null;
    const url = `${apiBase.replace(/\/+$/, '')}/repos/${owner}/${repo}/tarball`;
    /** @type {Record<string, string>} */
    const headers = { accept: 'application/vnd.github+json', 'x-github-api-version': API_VERSION };
    if (token) headers.authorization = `Bearer ${token}`;
    const first = await fetch(url, { headers, redirect: 'manual', signal: AbortSignal.timeout(timeoutMs) });
    if (first.status >= 200 && first.status < 300) return first;
    const location = first.status >= 300 && first.status < 400 ? first.headers.get('location') : null;
    await discardBody(first);
    if (!location) return null;
    let target;
    try {
      target = new URL(location, url);
    } catch {
      return null;
    }
    if (target.protocol !== 'https:') return null;
    const second = await fetch(target.href, { redirect: 'error', signal: AbortSignal.timeout(timeoutMs) });
    if (second.status >= 200 && second.status < 300) return second;
    await discardBody(second);
    return null;
  }

  /**
   * Fetches and unpacks a repo archive in memory.
   * @param {string} owner
   * @param {string} repo
   * @returns {Promise<{ tar: Uint8Array } | { reason: string }>}
   */
  async function unpack(owner, repo) {
    if (![owner, repo].every(validPart)) return { reason: REQUEST_FAILED };
    let bytes;
    try {
      const response = await request(owner, repo);
      if (response === null) return { reason: REQUEST_FAILED };
      bytes = await readBytes(response, maxBytes);
    } catch (error) {
      if (error instanceof TarballError && error.kind === 'size') return { reason: TOO_LARGE };
      return { reason: REQUEST_FAILED };
    }
    try {
      return { tar: bytes[0] === 0x1f && bytes[1] === 0x8b ? gunzip(bytes, maxUnpackedBytes) : bytes };
    } catch (error) {
      if (error instanceof TarballError && error.kind === 'size') return { reason: TOO_LARGE };
      return { reason: UNREADABLE };
    }
  }

  return {
    /**
     * Writes the regular files of a repo's default branch under `dir`. Links and other entries never write.
     * A path that would leave `dir` fails the whole extract before any write (ADR-0052).
     * @param {string} owner
     * @param {string} repo
     * @param {string} dir
     * @returns {Promise<{ ok: true } | { ok: false, reason: string }>} Never throws on archive faults.
     */
    async extract(owner, repo, dir) {
      const unpacked = await unpack(owner, repo);
      if ('reason' in unpacked) return { ok: false, reason: unpacked.reason };
      const root = path.resolve(dir);
      /** @type {Array<[string, Uint8Array]>} */
      const files = [];
      let outside = false;
      try {
        walkTar(unpacked.tar, (relative, body) => {
          const target = path.resolve(root, ...relative.split('/'));
          if (relative.includes('\\') || relative.split('/').includes('..') || !target.startsWith(`${root}${path.sep}`)) outside = true;
          else files.push([target, body]);
        });
      } catch {
        return { ok: false, reason: UNREADABLE };
      }
      if (outside) return { ok: false, reason: OUTSIDE };
      for (const [target, body] of files) {
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, body, { mode: 0o644 });
      }
      return { ok: true };
    },

    /**
     * Reads the imports of a repo's default branch.
     * @param {string} owner
     * @param {string} repo
     * @returns {Promise<ImportResult>} Never throws. A failure gives a skip with a constant reason.
     */
    async imports(owner, repo) {
      const unpacked = await unpack(owner, repo);
      if ('reason' in unpacked) return skipped(unpacked.reason);
      const collector = createImportCollector();
      try {
        walkTar(unpacked.tar, (relative, body) => collector.add(relative, body));
      } catch {
        return skipped(UNREADABLE);
      }
      return collector.result();
    },
  };
}
