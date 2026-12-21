// npm registry search client that reads the downloads and dependents count of one exact package name.
// It keeps a cache for one run and sends no credentials (REQ-051, ADR-0022).

import { BodyError, discardBody, readJson } from './body.mjs';
import { REGISTRY_URL } from './registry.mjs';

export const SEARCH_URL = REGISTRY_URL;
export const TIMEOUT_MS = 30000;
export const MAX_SEARCH_BYTES = 1_000_000;
/** The search returns this many results. An exact name ranks first in nearly every case. */
export const SEARCH_SIZE = 5;

const JSON_MEDIA_TYPE = 'application/json';
const DIGITS = /^[0-9]{1,15}$/;

export class NpmSearchError extends Error {
  /**
   * @param {'status' | 'network' | 'format' | 'size'} kind
   * @param {string} message The reason, never the URL or response text.
   * @param {number | null} status The HTTP status, or null if no answer arrived.
   */
  constructor(kind, message, status) {
    super(message);
    this.name = 'NpmSearchError';
    this.kind = kind;
    this.status = status;
  }
}

/**
 * @typedef {{ found: false } | { found: true, weekly: number | null, monthly: number | null, dependents: number | null, stars?: number | null, forks?: number | null }} SearchStats
 */

/**
 * @typedef {object} NpmSearchClient
 * @property {(name: string) => Promise<SearchStats>} stats
 */

/** @param {unknown} value @returns {value is Record<string, any>} */
const isPlainObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/** @param {number} status */
const isRunWideStatus = (status) => status === 429 || (status >= 500 && status <= 599);

/**
 * Returns a whole number of 0 or more, or null. A string of digits counts.
 * @param {unknown} value
 */
function count(value) {
  if (typeof value === 'number') return Number.isSafeInteger(value) && value >= 0 ? value : null;
  if (typeof value === 'string' && DIGITS.test(value)) return Number(value);
  return null;
}

/**
 * Picks the 3 numbers of the result whose package name matches exactly.
 * @param {Record<string, unknown>} body
 * @param {string} name
 * @returns {SearchStats}
 */
function pickStats(body, name) {
  const objects = Array.isArray(body.objects) ? body.objects : [];
  const match = objects.find(
    (object) => isPlainObject(object) && isPlainObject(object.package) && object.package.name === name,
  );
  if (!match) return { found: false };
  const downloads = isPlainObject(match.downloads) ? match.downloads : {};
  return {
    found: true,
    weekly: count(downloads.weekly),
    monthly: count(downloads.monthly),
    dependents: count(match.dependents),
  };
}

/**
 * Creates a search client with a cache for one run.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 * @returns {NpmSearchClient}
 */
export function createNpmSearchClient({ fetch = globalThis.fetch, url = SEARCH_URL } = {}) {
  const base = url.replace(/\/$/, '');
  /** @type {Map<string, Promise<SearchStats>>} */
  const cache = new Map();
  /** @type {NpmSearchError | null} */
  let failure = null;

  /**
   * Records a run-wide failure and throws it.
   * @param {NpmSearchError} error
   * @returns {never}
   */
  function failRun(error) {
    failure ??= error;
    throw failure;
  }

  /**
   * @param {string} name
   * @returns {Promise<SearchStats>}
   */
  async function fetchStats(name) {
    const query = new URLSearchParams({ text: name, size: String(SEARCH_SIZE) });
    /** @type {Response} */
    let response;
    try {
      response = await fetch(`${base}/-/v1/search?${query}`, {
        method: 'GET',
        headers: { Accept: JSON_MEDIA_TYPE },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      const errorName = error instanceof Error ? error.name : 'Error';
      failRun(new NpmSearchError('network', `npm search request failed: ${errorName}`, null));
    }

    const { status } = response;
    if (!response.ok) {
      await discardBody(response);
      const error = new NpmSearchError('status', `npm search request failed with status ${status}`, status);
      if (isRunWideStatus(status)) failRun(error);
      throw error;
    }

    /** @type {unknown} */
    let body;
    try {
      body = await readJson(response, { maxBytes: MAX_SEARCH_BYTES });
    } catch (error) {
      if (error instanceof BodyError && error.kind === 'too-large') {
        throw new NpmSearchError('size', `npm search ${error.message}`, status);
      }
      if (error instanceof BodyError && error.kind === 'json') {
        throw new NpmSearchError('format', `npm search ${error.message}`, status);
      }
      const message = error instanceof BodyError ? error.message : 'body read failed';
      failRun(new NpmSearchError('network', `npm search ${message}`, status));
    }
    if (!isPlainObject(body)) throw new NpmSearchError('format', 'npm search body is not a JSON object', status);
    return pickStats(/** @type {Record<string, unknown>} */ (body), name);
  }

  /**
   * Reads one exact name. Calls for the same name share one request, and a rejection stays cached.
   * After a run-wide failure, a name not asked before rejects with that failure and sends no request.
   * @param {string} name
   * @returns {Promise<SearchStats>}
   */
  function stats(name) {
    const cached = cache.get(name);
    if (cached !== undefined) return cached;
    if (failure !== null) return Promise.reject(failure);
    const pending = fetchStats(name);
    // A cached rejection is read later, so mark it handled here.
    pending.catch(() => {});
    cache.set(name, pending);
    return pending;
  }

  return { stats };
}
