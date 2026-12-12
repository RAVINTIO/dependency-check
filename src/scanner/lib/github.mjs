// GitHub REST client for repo discovery and lockfile fetch.
// Error messages never carry the token.

export const TIMEOUT_MS = 30000;

const DEFAULT_API_BASE = 'https://api.github.com';
const API_VERSION = '2022-11-28';
const PAGE_SIZE = 100;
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
    this.name = 'GitHubError';
    /** @type {number} */
    this.status = status;
  }
}

/**
 * The API rejected the token with a 401.
 */
export class AuthError extends GitHubError {
  /**
   * @param {string} message
   * @param {number} status
   */
  constructor(message, status) {
    super(message, status);
    this.name = 'AuthError';
  }
}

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
    this.name = 'RateLimitError';
    /** @type {string | null} */
    this.resetAt = resetAt;
  }
}

/**
 * @typedef {object} Repo
 * @property {string} fullName
 * @property {string} owner
 * @property {string} name
 * @property {string} defaultBranch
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
 * Builds the headers that every call sends.
 * @param {string} token
 * @param {string} accept
 */
function requestHeaders(token, accept) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: accept,
    'X-GitHub-Api-Version': API_VERSION,
  };
}

/**
 * Reads the quota reset time from the response headers.
 * @param {Headers} headers
 * @returns {string | null}
 */
function resetTime(headers) {
  const reset = headers.get('x-ratelimit-reset');
  if (reset === null) return null;
  const seconds = Number(reset);
  if (!Number.isFinite(seconds)) return null;
  return new Date(seconds * 1000).toISOString();
}

/**
 * Turns a non-2xx response into the matching error.
 * The message names the method, path, and status. It never names the token.
 * @param {Response} response
 * @param {string} label
 * @returns {GitHubError}
 */
function responseError(response, label) {
  const { status, headers } = response;
  const message = `GitHub API ${label} failed with status ${status}`;
  if (status === 401) return new AuthError(message, status);
  if ((status === 403 || status === 429) && headers.get('x-ratelimit-remaining') === '0') {
    return new RateLimitError(message, status, resetTime(headers));
  }
  return new GitHubError(message, status);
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
    headers: requestHeaders(token, accept),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

/**
 * Maps one API repo record to a Repo.
 * @param {any} record
 * @returns {Repo}
 */
function toRepo(record) {
  return {
    fullName: record.full_name,
    owner: record.owner.login,
    name: record.name,
    defaultBranch: record.default_branch,
    archived: record.archived,
    private: record.private,
  };
}

/**
 * Lists every repo the token can reach, across all its organisations.
 * It requests pages of 100 until a page holds fewer than 100 entries.
 * It keeps one entry per full name.
 * @param {ClientOptions} options
 * @returns {Promise<Repo[]>}
 */
export async function listRepos({ token, fetch = globalThis.fetch, apiBase = DEFAULT_API_BASE }) {
  /** @type {Map<string, Repo>} */
  const repos = new Map();
  for (let page = 1; ; page += 1) {
    const url = new URL(`${apiBase}/user/repos`);
    url.searchParams.set('affiliation', AFFILIATION);
    url.searchParams.set('per_page', String(PAGE_SIZE));
    url.searchParams.set('page', String(page));

    const response = await get(fetch, url.toString(), token, JSON_MEDIA_TYPE);
    if (!response.ok) throw responseError(response, 'GET /user/repos');

    /** @type {any[]} */
    const records = await response.json();
    for (const record of records) {
      if (!repos.has(record.full_name)) repos.set(record.full_name, toRepo(record));
    }
    if (records.length < PAGE_SIZE) break;
  }
  return [...repos.values()];
}

/**
 * Fetches the raw package-lock.json from the default branch of a repo.
 * @param {ClientOptions & { repo: Pick<Repo, 'owner' | 'name' | 'defaultBranch'> }} options
 * @returns {Promise<string | null>} The lockfile text, or null if the repo has no lockfile.
 */
export async function fetchLockfile({
  token,
  fetch = globalThis.fetch,
  apiBase = DEFAULT_API_BASE,
  repo,
}) {
  const path = `/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.name)}/contents/package-lock.json`;
  const url = `${apiBase}${path}?ref=${encodeURIComponent(repo.defaultBranch)}`;

  const response = await get(fetch, url, token, RAW_MEDIA_TYPE);
  if (response.status === 404) return null;
  if (!response.ok) throw responseError(response, `GET ${path}`);
  return response.text();
}
