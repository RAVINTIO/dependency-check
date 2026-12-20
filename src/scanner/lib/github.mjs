// GitHub REST client for repo discovery and lockfile fetch.
// Error messages never carry the token.

import { MAX_LOCKFILE_CHARS } from './lockfile.mjs';
import { BodyError, discardBody, readJson, readText } from './body.mjs';

export const TIMEOUT_MS = 30000;

const DEFAULT_API_BASE = 'https://api.github.com';
const API_VERSION = '2022-11-28';
const PAGE_SIZE = 100;
const MAX_PAGES = 1000;
const AFFILIATION = 'owner,collaborator,organization_member';
const JSON_MEDIA_TYPE = 'application/vnd.github+json';
const RAW_MEDIA_TYPE = 'application/vnd.github.raw+json';

/**
 * A non-2xx answer from the GitHub API.
 */
export class GitHubError extends Error {
  /**
   * @param {string} message
   * @param {number} status
   */
  constructor(message, status) {
    super(message);
    this.name = new.target.name;
    /** @type {number} */
    this.status = status;
  }
}

/**
 * The API rejected the token with a 401.
 */
export class AuthError extends GitHubError {}

/**
 * The API refused the call because the token has no quota left.
 */
export class RateLimitError extends GitHubError {
  /**
   * @param {string} message
   * @param {number} status
   * @param {string | null} resetAt ISO time when the quota resets, or null if unknown.
   */
  constructor(message, status, resetAt) {
    super(message, status);
    /** @type {string | null} */
    this.resetAt = resetAt;
  }
}

/**
 * The lockfile body is larger than MAX_LOCKFILE_CHARS bytes. The fetch stopped before it held the whole body.
 */
export class LockfileTooLargeError extends GitHubError {
  /** @param {number} status */
  constructor(status) {
    super(`lockfile is larger than ${MAX_LOCKFILE_CHARS} bytes`, status);
  }
}

/**
 * @typedef {object} Repo
 * @property {string} fullName
 * @property {string} owner
 * @property {string} name
 * @property {string | null} defaultBranch Null when the API gave no string. The fetch then uses the default branch.
 * @property {boolean} archived
 * @property {boolean} private
 */

/**
 * @typedef {object} ClientOptions
 * @property {string} token
 * @property {typeof globalThis.fetch} [fetch]
 * @property {string} [apiBase]
 */

/**
 * Turns a time in epoch milliseconds into an ISO string, or null if Date cannot hold it.
 * @param {number} ms
 * @returns {string | null}
 */
function isoOrNull(ms) {
  const date = new Date(ms);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/**
 * Reads the quota reset time from the response headers.
 * A `retry-after` of whole seconds counts from now. Otherwise `x-ratelimit-reset` gives epoch seconds.
 * An empty, non-numeric, or out of range value gives null.
 * @param {Headers} headers
 * @returns {string | null}
 */
function resetTime(headers) {
  const retryAfter = headers.get('retry-after')?.trim();
  if (retryAfter && /^\d+$/.test(retryAfter)) return isoOrNull(Date.now() + Number(retryAfter) * 1000);
  const reset = headers.get('x-ratelimit-reset')?.trim();
  if (!reset || !/^\d+$/.test(reset)) return null;
  return isoOrNull(Number(reset) * 1000);
}

/**
 * Tells whether a response is a primary or secondary rate limit.
 * A 429 always is. A 403 is when the quota is spent or the response asks for a wait.
 * @param {Response} response
 * @returns {boolean}
 */
function isRateLimit({ status, headers }) {
  if (status === 429) return true;
  if (status !== 403) return false;
  return headers.get('x-ratelimit-remaining') === '0' || headers.has('retry-after');
}

/**
 * Turns a non-2xx response into the matching error, and cancels its body.
 * The message names the method, path, and status. It never names the token.
 * @param {Response} response
 * @param {string} label
 * @returns {Promise<GitHubError>}
 */
async function responseError(response, label) {
  await discardBody(response);
  const { status, headers } = response;
  const message = `GitHub API ${label} failed with status ${status}`;
  if (status === 401) return new AuthError(message, status);
  if (isRateLimit(response)) return new RateLimitError(message, status, resetTime(headers));
  return new GitHubError(message, status);
}

/**
 * Names the JSON shape of a value for an error message.
 * @param {unknown} value
 * @returns {string}
 */
function shapeOf(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'an array';
  const type = typeof value;
  return /^[aeiou]/.test(type) ? `an ${type}` : `a ${type}`;
}

/**
 * Sends one GET with the shared headers and timeout.
 * @param {typeof globalThis.fetch} fetch
 * @param {string} url
 * @param {string} token
 * @param {string} accept
 */
function get(fetch, url, token, accept) {
  return fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: accept,
      'X-GitHub-Api-Version': API_VERSION,
    },
    // A redirect could carry the token to another host, so the read refuses it.
    redirect: 'error',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

/**
 * Maps one API repo record to a Repo, or null when the record has no string `full_name`.
 * Owner and name fall back to the parts of `full_name`. Flags are true only when the record holds `true`.
 * @param {unknown} record
 * @returns {Repo | null}
 */
function toRepo(record) {
  if (record === null || typeof record !== 'object' || Array.isArray(record)) return null;
  const r = /** @type {Record<string, any>} */ (record);
  if (typeof r.full_name !== 'string') return null;
  const slash = r.full_name.indexOf('/');
  const login = r.owner !== null && typeof r.owner === 'object' ? r.owner.login : undefined;
  return {
    fullName: r.full_name,
    owner: typeof login === 'string' ? login : r.full_name.slice(0, Math.max(slash, 0)),
    name: typeof r.name === 'string' ? r.name : r.full_name.slice(slash + 1),
    defaultBranch: typeof r.default_branch === 'string' ? r.default_branch : null,
    archived: r.archived === true,
    private: r.private === true,
  };
}

/**
 * Reads one repo list page. A body that is not a JSON array raises GitHubError.
 * @param {Response} response
 * @param {string} label
 * @returns {Promise<unknown[]>}
 */
async function readPage(response, label) {
  let body;
  try {
    body = await readJson(response);
  } catch (error) {
    if (!(error instanceof BodyError)) throw error;
    throw new GitHubError(`GitHub API ${label} gave an unusable body: ${error.message}`, response.status);
  }
  if (!Array.isArray(body)) {
    throw new GitHubError(`GitHub API ${label} gave ${shapeOf(body)}, not an array`, response.status);
  }
  return body;
}

/**
 * Lists every repo the token can reach, across all its organisations.
 * It requests pages of 100 until a page holds fewer than 100 entries or adds no new repo.
 * It keeps one entry per full name, and leaves out records without a string full name.
 * It raises GitHubError if page 1000 still holds 100 new entries.
 * @param {ClientOptions} options
 * @returns {Promise<Repo[]>}
 */
export async function listRepos({ token, fetch = globalThis.fetch, apiBase = DEFAULT_API_BASE }) {
  const label = 'GET /user/repos';
  /** @type {Map<string, Repo>} */
  const repos = new Map();
  for (let page = 1; ; page += 1) {
    const url = new URL(`${apiBase}/user/repos`);
    url.searchParams.set('affiliation', AFFILIATION);
    url.searchParams.set('per_page', String(PAGE_SIZE));
    url.searchParams.set('page', String(page));

    const response = await get(fetch, url.toString(), token, JSON_MEDIA_TYPE);
    if (!response.ok) throw await responseError(response, label);

    const records = await readPage(response, label);
    const before = repos.size;
    for (const record of records) {
      const repo = toRepo(record);
      if (repo && !repos.has(repo.fullName)) repos.set(repo.fullName, repo);
    }
    if (records.length < PAGE_SIZE || repos.size === before) break;
    if (page >= MAX_PAGES) {
      throw new GitHubError(`GitHub API ${label} still had more repos after ${MAX_PAGES} pages`, response.status);
    }
  }
  return [...repos.values()];
}

/**
 * Encodes a repo-relative path for a contents URL, one segment at a time.
 * @param {string} relative
 * @returns {string}
 * @throws {TypeError} On an empty, `.`, or `..` segment, so no path leaves the repo.
 */
function encodeRepoPath(relative) {
  const segments = relative.split('/');
  if (segments.some((segment) => segment === '' || segment === '.' || segment === '..')) {
    throw new TypeError('lockfile path has an empty or dot segment');
  }
  return segments.map(encodeURIComponent).join('/');
}

/**
 * The branch query of a repo, or '' when the repo record names no default branch.
 * @param {Pick<Repo, 'defaultBranch'>} repo
 * @returns {string}
 */
function refQuery(repo) {
  const branch = repo.defaultBranch;
  return typeof branch === 'string' && branch !== '' ? `?ref=${encodeURIComponent(branch)}` : '';
}

/**
 * Lists every blob path on the default branch with one recursive tree call (ADR-0026).
 * A 409 gives an empty tree, as GitHub answers for an empty repo. A 404 raises GitHubError.
 * @param {ClientOptions & { repo: Pick<Repo, 'owner' | 'name' | 'defaultBranch'> }} options
 * @returns {Promise<{ paths: string[], truncated: boolean }>}
 */
export async function listTree({ token, fetch = globalThis.fetch, apiBase = DEFAULT_API_BASE, repo }) {
  const branch = repo.defaultBranch;
  const ref = typeof branch === 'string' && branch !== '' ? branch : 'HEAD';
  const route = `/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.name)}/git/trees`;
  // A branch such as `release/1.0` keeps its slashes, as the tree route reads the ref as a path.
  const url = `${apiBase}${route}/${ref.split('/').map(encodeURIComponent).join('/')}?recursive=1`;
  const label = `GET ${route}`;

  const response = await get(fetch, url, token, JSON_MEDIA_TYPE);
  // GitHub answers 409 for an empty repo. A 404 raises, so a missing branch never reads as no lockfile.
  if (response.status === 409) {
    await discardBody(response);
    return { paths: [], truncated: false };
  }
  if (!response.ok) throw await responseError(response, label);
  let body;
  try {
    body = await readJson(response);
  } catch (error) {
    if (!(error instanceof BodyError)) throw error;
    throw new GitHubError(`GitHub API ${label} gave an unusable body: ${error.message}`, response.status);
  }
  const tree = body !== null && typeof body === 'object' ? /** @type {Record<string, unknown>} */ (body).tree : undefined;
  if (!Array.isArray(tree)) throw new GitHubError(`GitHub API ${label} gave ${shapeOf(body)} with no tree list`, response.status);
  const paths = tree.flatMap((item) =>
    item !== null && typeof item === 'object' && item.type === 'blob' && typeof item.path === 'string' ? [item.path] : []);
  return { paths, truncated: /** @type {Record<string, unknown>} */ (body).truncated === true };
}

/**
 * Fetches one raw lockfile from the default branch of a repo.
 * @param {ClientOptions & { repo: Pick<Repo, 'owner' | 'name' | 'defaultBranch'>, path?: string }} options
 * The path defaults to the root `package-lock.json`.
 * A body over MAX_LOCKFILE_CHARS bytes raises LockfileTooLargeError, and the fetch never holds it whole.
 * @returns {Promise<string | null>} The lockfile text, or null if the repo has no file at the path.
 * @throws {TypeError} On a path with an empty or dot segment, before any call.
 */
export async function fetchLockfile({
  token,
  fetch = globalThis.fetch,
  apiBase = DEFAULT_API_BASE,
  repo,
  path = 'package-lock.json',
}) {
  const route = `/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.name)}/contents/${encodeRepoPath(path)}`;
  const url = `${apiBase}${route}${refQuery(repo)}`;

  const response = await get(fetch, url, token, RAW_MEDIA_TYPE);
  if (response.status === 404) {
    await discardBody(response);
    return null;
  }
  if (!response.ok) throw await responseError(response, `GET ${route}`);
  try {
    return await readText(response, { maxBytes: MAX_LOCKFILE_CHARS });
  } catch (error) {
    if (error instanceof BodyError && error.kind === 'too-large') throw new LockfileTooLargeError(response.status);
    throw error;
  }
}
