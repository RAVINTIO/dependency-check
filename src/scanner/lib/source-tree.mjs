// GitHub source tree client: lists the blob paths of a repo at a commit and reads
// package.json names. It keeps a cache for one run. Messages never carry the token (REQ-038).

import { BodyError, discardBody, readJson, readText } from './body.mjs';

export const TIMEOUT_MS = 30000;
/** The largest tree body the client reads, in bytes. */
export const MAX_TREE_BYTES = 50_000_000;

const MAX_PACKAGE_BYTES = 1_000_000;
const DEFAULT_API_BASE = 'https://api.github.com';
const API_VERSION = '2022-11-28';
const JSON_MEDIA_TYPE = 'application/vnd.github+json';
const RAW_MEDIA_TYPE = 'application/vnd.github.raw+json';
const REPO_PATTERN = /^https:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/;
const SHA_PATTERN = /^[0-9a-f]{40}$/;
const SEGMENT_PATTERN = /^[A-Za-z0-9_.@-]+$/;

/**
 * A failed source tree lookup. `kind` says why:
 * `truncated` when GitHub cut the tree short, `status` for a non-2xx answer,
 * `rate-limit` for a marked 403 or a 429, `network` when no answer arrived,
 * and `format` for bad input or an unusable body.
 */
export class SourceTreeError extends Error {
  /**
   * @param {'truncated' | 'status' | 'rate-limit' | 'network' | 'format'} kind
   * @param {string} message The reason, never the token or body text.
   * @param {number | null} status The HTTP status, or null if no answer arrived.
   */
  constructor(kind, message, status) {
    super(message);
    this.name = 'SourceTreeError';
    this.kind = kind;
    /** @type {number | null} */
    this.status = status;
  }
}

/**
 * @typedef {object} SourceTreeClientOptions
 * @property {typeof globalThis.fetch} [fetch]
 * @property {string} [apiBase] The GitHub API base. A trailing slash is stripped.
 * @property {string} [token] Sent as a bearer token to apiBase when it is a non-empty string.
 */

/**
 * @typedef {object} SourceTreeClient
 * @property {(repo: string, sha: string) => Promise<Set<string>>} paths
 * @property {(repo: string, sha: string, folder: string) => Promise<string | null>} packageName
 */

/**
 * Tells whether a response is a rate limit. A 429 always is.
 * A 403 is when the quota is spent or the response asks for a wait. Copied from github.mjs.
 * @param {Response} response
 */
function isRateLimit({ status, headers }) {
  if (status === 429) return true;
  if (status !== 403) return false;
  return headers.get('x-ratelimit-remaining') === '0' || headers.has('retry-after');
}

/**
 * Splits a repo URL into owner and name, or null when it is not a plain GitHub repo URL.
 * @param {unknown} repo
 * @returns {{ owner: string, name: string } | null}
 */
function parseRepo(repo) {
  if (typeof repo !== 'string') return null;
  const match = REPO_PATTERN.exec(repo);
  if (!match) return null;
  const [, owner, name] = match;
  if (isDotSegment(owner) || isDotSegment(name)) return null;
  return { owner, name };
}

/** @param {string} segment */
const isDotSegment = (segment) => segment === '.' || segment === '..';

/**
 * Tells whether a folder is '' or a relative path of safe segments.
 * @param {unknown} folder
 */
function isFolder(folder) {
  if (folder === '') return true;
  if (typeof folder !== 'string') return false;
  return folder.split('/').every((segment) => SEGMENT_PATTERN.test(segment) && !isDotSegment(segment));
}

/** @param {string} what */
const formatError = (what) => new SourceTreeError('format', `source tree ${what} is not valid`, null);

/**
 * Creates a source tree client with a cache for one run.
 * @param {SourceTreeClientOptions} [options]
 * @returns {SourceTreeClient}
 */
export function createSourceTreeClient({ fetch = globalThis.fetch, apiBase = DEFAULT_API_BASE, token } = {}) {
  const base = apiBase.replace(/\/$/, '');
  /** @type {Record<string, string>} */
  const auth = typeof token === 'string' && token !== '' ? { Authorization: `Bearer ${token}` } : {};
  /**
   * The promise for each key asked so far.
   * @type {Map<string, Promise<any>>}
   */
  const cache = new Map();
  /**
   * The first run-wide failure. Once set, each key not in the cache rejects with it and sends no request.
   * @type {SourceTreeError | null}
   */
  let failure = null;

  /**
   * Fails the run with this error, or with an earlier one, and throws it.
   * @param {SourceTreeError} error
   * @returns {never}
   */
  function failRun(error) {
    failure ??= error;
    throw failure;
  }

  /**
   * Sends one GET to apiBase. A network error or abort fails the run.
   * @param {string} path
   * @param {string} accept
   * @returns {Promise<Response>}
   */
  async function get(path, accept) {
    try {
      return await fetch(`${base}${path}`, {
        method: 'GET',
        headers: { ...auth, Accept: accept, 'X-GitHub-Api-Version': API_VERSION },
        // A redirect could carry the token to another host, so the read refuses it.
        redirect: 'error',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      const errorName = error instanceof Error ? error.name : 'Error';
      return failRun(new SourceTreeError('network', `GitHub source tree request failed: ${errorName}`, null));
    }
  }

  /**
   * Turns a non-2xx response into an error. A rate limit or a 5xx fails the run.
   * @param {Response} response
   * @returns {Promise<never>}
   */
  async function rejectStatus(response) {
    await discardBody(response);
    const { status } = response;
    const message = `GitHub source tree request failed with status ${status}`;
    if (isRateLimit(response)) failRun(new SourceTreeError('rate-limit', message, status));
    if (status >= 500 && status <= 599) failRun(new SourceTreeError('status', message, status));
    throw new SourceTreeError('status', message, status);
  }

  /**
   * Maps a body read failure to an error. A broken stream fails the run.
   * @param {unknown} error
   * @param {number} status
   * @returns {never}
   */
  function rejectBody(error, status) {
    if (!(error instanceof BodyError)) throw error;
    if (error.kind === 'read') {
      failRun(new SourceTreeError('network', `GitHub source tree ${error.message}`, status));
    }
    throw new SourceTreeError('format', `GitHub source tree ${error.message}`, status);
  }

  /**
   * @param {string} owner
   * @param {string} name
   * @param {string} sha
   * @returns {Promise<Set<string>>}
   */
  async function fetchPaths(owner, name, sha) {
    const response = await get(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/git/trees/${sha}?recursive=1`,
      JSON_MEDIA_TYPE,
    );
    if (!response.ok) return rejectStatus(response);
    const { status } = response;
    let body;
    try {
      body = await readJson(response, { maxBytes: MAX_TREE_BYTES });
    } catch (error) {
      rejectBody(error, status);
    }
    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
      throw new SourceTreeError('format', 'GitHub source tree body is not an object', status);
    }
    const tree = /** @type {Record<string, unknown>} */ (body);
    if (tree.truncated === true) throw new SourceTreeError('truncated', 'GitHub source tree is truncated', status);
    if (!Array.isArray(tree.tree)) throw new SourceTreeError('format', 'GitHub source tree has no tree array', status);
    /** @type {Set<string>} */
    const paths = new Set();
    for (const entry of tree.tree) {
      if (entry && entry.type === 'blob' && typeof entry.path === 'string') paths.add(entry.path);
    }
    return paths;
  }

  /**
   * @param {string} owner
   * @param {string} name
   * @param {string} sha
   * @param {string} folder
   * @returns {Promise<string | null>}
   */
  async function fetchName(owner, name, sha, folder) {
    const segments = folder === '' ? [] : folder.split('/');
    const file = [...segments, 'package.json'].map(encodeURIComponent).join('/');
    const response = await get(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/contents/${file}?ref=${sha}`,
      RAW_MEDIA_TYPE,
    );
    if (response.status === 404) {
      await discardBody(response);
      return null;
    }
    if (!response.ok) return rejectStatus(response);
    let text;
    try {
      text = await readText(response, { maxBytes: MAX_PACKAGE_BYTES });
    } catch (error) {
      rejectBody(error, response.status);
    }
    let manifest;
    try {
      manifest = JSON.parse(text);
    } catch {
      return null;
    }
    const value = manifest !== null && typeof manifest === 'object' ? manifest.name : undefined;
    return typeof value === 'string' ? value : null;
  }

  /**
   * Returns the cached promise for a key, or starts one unless the run has failed.
   * @template T
   * @param {string} key
   * @param {() => Promise<T>} start
   * @returns {Promise<T>}
   */
  function cached(key, start) {
    const hit = cache.get(key);
    if (hit !== undefined) return hit;
    if (failure !== null) return Promise.reject(failure);
    const pending = start();
    cache.set(key, pending);
    return pending;
  }

  /**
   * Lists the blob paths of a repo at a commit. Calls for the same repo and commit share one request.
   * @param {string} repo `https://github.com/{owner}/{name}`.
   * @param {string} sha A 40-character lowercase commit SHA.
   * @returns {Promise<Set<string>>}
   */
  function paths(repo, sha) {
    const parsed = parseRepo(repo);
    if (!parsed) return Promise.reject(formatError('repo'));
    if (typeof sha !== 'string' || !SHA_PATTERN.test(sha)) return Promise.reject(formatError('sha'));
    return cached(`paths:${repo}@${sha}`, () => fetchPaths(parsed.owner, parsed.name, sha));
  }

  /**
   * Reads the `name` of the package.json in a folder at a commit.
   * It resolves to null when the file is absent, is not JSON, or has no string name.
   * @param {string} repo `https://github.com/{owner}/{name}`.
   * @param {string} sha A 40-character lowercase commit SHA.
   * @param {string} folder '' for the root, or a relative path without `.` or `..` segments.
   * @returns {Promise<string | null>}
   */
  function packageName(repo, sha, folder) {
    const parsed = parseRepo(repo);
    if (!parsed) return Promise.reject(formatError('repo'));
    if (typeof sha !== 'string' || !SHA_PATTERN.test(sha)) return Promise.reject(formatError('sha'));
    if (!isFolder(folder)) return Promise.reject(formatError('folder'));
    return cached(`name:${repo}@${sha}:${folder}`, () => fetchName(parsed.owner, parsed.name, sha, folder));
  }

  return { paths, packageName };
}
