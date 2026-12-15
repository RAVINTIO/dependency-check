// deps.dev client that reads the OpenSSF Scorecard of one GitHub repo per owner and repo.
// It keeps a cache for one run and sends no credentials (REQ-041).

import { BodyError, discardBody, readJson } from './body.mjs';

export const DEPSDEV_URL = 'https://api.deps.dev';
export const TIMEOUT_MS = 30000;
/** The largest deps.dev body the client reads, in bytes. */
export const MAX_DEPSDEV_BYTES = 2_000_000;

const JSON_MEDIA_TYPE = 'application/json';
const NAME_PATTERN = /^[a-z0-9_.-]+$/;
const ARCHIVED_PREFIX = 'project is archived';

/**
 * A failed deps.dev lookup. `kind` says why: `status` for an HTTP status,
 * `network` when no full answer arrived, `format` for a bad name or body, `size` past the cap.
 */
export class DepsDevError extends Error {
  /**
   * @param {'status' | 'network' | 'format' | 'size'} kind
   * @param {string} message The reason, never the URL or response text.
   * @param {number | null} status The HTTP status, or null if no answer arrived.
   */
  constructor(kind, message, status) {
    super(message);
    this.name = 'DepsDevError';
    this.kind = kind;
    /** @type {number | null} */
    this.status = status;
  }
}

/**
 * @typedef {object} Scorecard
 * @property {string | null} date
 * @property {number | null} overall
 * @property {number | null} maintainedScore
 * @property {boolean} archived
 */

/**
 * @typedef {{ found: true, scorecard: Scorecard | null, license?: string } | { found: false }} Project
 */

/**
 * @typedef {object} DepsDevClientOptions
 * @property {typeof globalThis.fetch} [fetch]
 * @property {string} [url] The deps.dev base. A trailing slash is stripped.
 */

/**
 * @typedef {object} DepsDevClient
 * @property {(owner: string, repo: string) => Promise<Project>} project
 */

/** @param {unknown} value */
const isPlainObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/** @param {unknown} value */
const finiteOrNull = (value) => (typeof value === 'number' && Number.isFinite(value) ? value : null);

/**
 * A 429 or a 5xx means deps.dev is unwell, so the whole run stops.
 * @param {number} status
 */
const isRunWideStatus = (status) => status === 429 || (status >= 500 && status <= 599);

/**
 * Lower-cases a name and checks it, or returns null.
 * @param {unknown} value
 */
function normalizeName(value) {
  if (typeof value !== 'string') return null;
  const name = value.toLowerCase();
  if (!NAME_PATTERN.test(name) || name === '.' || name === '..') return null;
  return name;
}

/**
 * Reads the Scorecard fields the scanner weighs from a deps.dev project answer.
 * @param {Record<string, unknown>} body
 * @returns {Scorecard | null}
 */
function pickScorecard(body) {
  const { scorecard } = body;
  if (!isPlainObject(scorecard)) return null;
  const { date, overallScore, checks } = /** @type {Record<string, unknown>} */ (scorecard);
  const validDate = typeof date === 'string' && !Number.isNaN(new Date(date).getTime()) ? date : null;
  let maintainedScore = null;
  let archived = false;
  if (Array.isArray(checks)) {
    const maintained = checks.find((check) => isPlainObject(check) && check.name === 'Maintained');
    if (maintained) {
      maintainedScore = finiteOrNull(maintained.score);
      const { reason } = maintained;
      archived = typeof reason === 'string' && reason.trim().toLowerCase().startsWith(ARCHIVED_PREFIX);
    }
  }
  return { date: validDate, overall: finiteOrNull(overallScore), maintainedScore, archived };
}

/**
 * Creates a deps.dev client with a cache for one run.
 * @param {DepsDevClientOptions} [options]
 * @returns {DepsDevClient}
 */
export function createDepsDevClient({ fetch = globalThis.fetch, url = DEPSDEV_URL } = {}) {
  const base = url.replace(/\/$/, '');
  /**
   * The promise for each owner and repo asked so far.
   * @type {Map<string, Promise<Project>>}
   */
  const cache = new Map();
  /**
   * The first run-wide failure. Once set, each key not in the cache rejects with it and sends no request.
   * @type {DepsDevError | null}
   */
  let failure = null;

  /**
   * Fails the run with this error, or with an earlier one, and throws it.
   * @param {DepsDevError} error
   * @returns {never}
   */
  function failRun(error) {
    failure ??= error;
    throw failure;
  }

  /**
   * Sends one GET for an owner and repo and reads the answer.
   * @param {string} owner
   * @param {string} repo
   * @returns {Promise<Project>}
   */
  async function fetchProject(owner, repo) {
    let response;
    try {
      response = await fetch(`${base}/v3/projects/${encodeURIComponent(`github.com/${owner}/${repo}`)}`, {
        method: 'GET',
        headers: { Accept: JSON_MEDIA_TYPE },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      const errorName = error instanceof Error ? error.name : 'Error';
      failRun(new DepsDevError('network', `deps.dev request failed: ${errorName}`, null));
    }

    const { status } = response;
    if (status === 404) {
      await discardBody(response);
      return { found: false };
    }
    if (!response.ok) {
      await discardBody(response);
      const error = new DepsDevError('status', `deps.dev request failed with status ${status}`, status);
      if (isRunWideStatus(status)) failRun(error);
      throw error;
    }

    let body;
    try {
      body = await readJson(response, { maxBytes: MAX_DEPSDEV_BYTES });
    } catch (error) {
      if (error instanceof BodyError && error.kind === 'too-large') {
        throw new DepsDevError('size', `deps.dev ${error.message}`, status);
      }
      if (error instanceof BodyError && error.kind === 'json') {
        throw new DepsDevError('format', `deps.dev ${error.message}`, status);
      }
      const message = error instanceof BodyError ? error.message : 'body read failed';
      failRun(new DepsDevError('network', `deps.dev ${message}`, status));
    }
    if (!isPlainObject(body)) throw new DepsDevError('format', 'deps.dev body is not a JSON object', status);
    const record = /** @type {Record<string, unknown>} */ (body);
    const project = { found: /** @type {const} */ (true), scorecard: pickScorecard(record) };
    // ADR-0060: the Swift client judges the project licence.
    return typeof record.license === 'string' && record.license ? { ...project, license: record.license } : project;
  }

  /**
   * Looks up the Scorecard for one GitHub owner and repo. Calls for the same key share one request,
   * and a rejection stays cached. After a run-wide failure, a key asked before keeps its answer;
   * a key not asked before rejects with that failure and sends no request.
   * @param {string} owner
   * @param {string} repo
   * @returns {Promise<Project>}
   */
  function project(owner, repo) {
    const ownerName = normalizeName(owner);
    const repoName = normalizeName(repo);
    if (ownerName === null || repoName === null) {
      return Promise.reject(new DepsDevError('format', 'deps.dev owner or repo is not a valid GitHub name', null));
    }
    const key = `${ownerName}/${repoName}`;
    const cached = cache.get(key);
    if (cached !== undefined) return cached;
    if (failure !== null) return Promise.reject(failure);
    const pending = fetchProject(ownerName, repoName);
    // A cached rejection is read later, so mark it handled here.
    pending.catch(() => {});
    cache.set(key, pending);
    return pending;
  }

  return { project };
}
