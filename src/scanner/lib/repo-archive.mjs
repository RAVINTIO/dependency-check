// GitHub archive client: reads the imports of a repo's default branch (ADR-0024).
// The token goes to the API host only. The client follows the archive redirect by hand, with no Authorization header.
import { discardBody } from './body.mjs';
import { createImportCollector } from './imports.mjs';
import { MAX_TARBALL_BYTES, MAX_UNPACKED_BYTES, TarballError, gunzip, readBytes, walkTar } from './tarball.mjs';

export const TIMEOUT_MS = 60000;
export const REQUEST_FAILED = 'archive request failed';
export const TOO_LARGE = 'archive too large';
export const UNREADABLE = 'archive unreadable';

const DEFAULT_API_BASE = 'https://api.github.com';
const API_VERSION = '2022-11-28';
const SEGMENT = /^[A-Za-z0-9_.-]+$/;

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

  return {
    /**
     * Reads the imports of a repo's default branch.
     * @param {string} owner
     * @param {string} repo
     * @returns {Promise<ImportResult>} Never throws. A failure gives a skip with a constant reason.
     */
    async imports(owner, repo) {
      if (![owner, repo].every((part) => SEGMENT.test(part) && part !== '.' && part !== '..')) return skipped(REQUEST_FAILED);
      let bytes;
      try {
        const response = await request(owner, repo);
        if (response === null) return skipped(REQUEST_FAILED);
        bytes = await readBytes(response, maxBytes);
      } catch (error) {
        if (error instanceof TarballError && error.kind === 'size') return skipped(TOO_LARGE);
        return skipped(REQUEST_FAILED);
      }
      const collector = createImportCollector();
      try {
        const tar = bytes[0] === 0x1f && bytes[1] === 0x8b ? gunzip(bytes, maxUnpackedBytes) : bytes;
        walkTar(tar, (relative, body) => collector.add(relative, body));
      } catch (error) {
        if (error instanceof TarballError && error.kind === 'size') return skipped(TOO_LARGE);
        return skipped(UNREADABLE);
      }
      return collector.result();
    },
  };
}
