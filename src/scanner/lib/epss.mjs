// EPSS client for exploit scores from FIRST, in batches of CVE ids.
// It keeps a cache for one run and logs no EPSS body.

import { BodyError, discardBody, readJson } from './body.mjs';

export const EPSS_API_BASE = 'https://api.first.org';
export const EPSS_BATCH_SIZE = 100;
export const TIMEOUT_MS = 30000;
export const CVE_ID = /^CVE-\d{4}-\d{4,}$/;

const EPSS_PATH = '/data/v1/epss';
const JSON_MEDIA_TYPE = 'application/json';
/** A plain decimal such as `0.5`, `1`, or `0`: no blanks, sign, hex, or exponent. */
const PLAIN_DECIMAL = /^\d+(?:\.\d+)?$/;

/** @param {unknown} id */
export const isCveId = (id) => typeof id === 'string' && CVE_ID.test(id);

/**
 * A failed call to an exploit data feed.
 */
export class ExploitDataError extends Error {
  /**
   * @param {'EPSS' | 'KEV'} source The feed that failed.
   * @param {string} message
   * @param {number | null} status The HTTP status, or null if no answer arrived.
   */
  constructor(source, message, status) {
    super(message);
    this.name = new.target.name;
    /** @type {'EPSS' | 'KEV'} */
    this.source = source;
    /** @type {number | null} */
    this.status = status;
  }
}

/**
 * Sends one GET and returns the parsed JSON body, up to MAX_BODY_BYTES.
 * It cancels the body of a failed response.
 * Every failure becomes an ExploitDataError. The message names the source
 * and the error name, never the URL.
 * @param {typeof globalThis.fetch} fetch
 * @param {'EPSS' | 'KEV'} source
 * @param {string} url
 * @returns {Promise<any>}
 */
export async function getJson(fetch, source, url) {
  let response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: { Accept: JSON_MEDIA_TYPE },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : 'Error';
    throw new ExploitDataError(source, `${source} request failed: ${name}`, null);
  }
  if (!response.ok) {
    await discardBody(response);
    throw new ExploitDataError(source, `${source} request failed with status ${response.status}`, response.status);
  }

  try {
    return await readJson(response);
  } catch (error) {
    throw new ExploitDataError(source, bodyMessage(source, error), response.status);
  }
}

/**
 * Words a body failure so that it keeps the kind, such as a read that timed out.
 * @param {'EPSS' | 'KEV'} source
 * @param {unknown} error
 */
function bodyMessage(source, error) {
  if (error instanceof BodyError && error.kind !== 'json') return `${source} ${error.message}`;
  return `${source} returned a body that is not valid JSON`;
}

/**
 * @typedef {object} EpssScore
 * @property {number} score The chance of exploitation in the next 30 days, from 0 to 1.
 * @property {number} percentile The rank of the score among all CVEs, from 0 to 1.
 */

/**
 * @typedef {object} EpssClientOptions
 * @property {typeof globalThis.fetch} [fetch]
 * @property {string} [apiBase]
 */

/**
 * @typedef {object} EpssClient
 * @property {(cves: string[]) => Promise<Map<string, EpssScore>>} lookup
 * @property {(cves: string[]) => Map<string, EpssScore>} cached
 */

/**
 * Reads a number in [0, 1], or returns null. A string counts only as a plain decimal.
 * @param {unknown} value
 */
function unitNumber(value) {
  if (typeof value === 'string' && !PLAIN_DECIMAL.test(value)) return null;
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 && number <= 1 ? number : null;
}

/**
 * Reads one EPSS row, or returns null when the row is not valid.
 * @param {any} row
 * @returns {[string, EpssScore] | null}
 */
function parseRow(row) {
  if (!isCveId(row?.cve)) return null;
  const score = unitNumber(row.epss);
  const percentile = unitNumber(row.percentile);
  if (score === null || percentile === null) return null;
  return [row.cve, { score, percentile }];
}

/**
 * Creates an EPSS client with a cache for one run.
 * @param {EpssClientOptions} [options]
 * @returns {EpssClient}
 */
export function createEpssClient({ fetch = globalThis.fetch, apiBase = EPSS_API_BASE } = {}) {
  /**
   * The answer for each CVE asked so far. Null marks a CVE that EPSS does not list.
   * @type {Map<string, EpssScore | null>}
   */
  const cache = new Map();
  /**
   * The first failure in the run. Once set, every lookup rejects with it and sends no request.
   * @type {unknown}
   */
  let failure = null;

  /**
   * Fetches one batch and caches an answer for each id in it.
   * @param {string[]} batch
   */
  async function fetchBatch(batch) {
    const url = `${apiBase}${EPSS_PATH}?cve=${batch.join(',')}`;
    const body = await getJson(fetch, 'EPSS', url);
    if (!Array.isArray(body?.data)) {
      throw new ExploitDataError('EPSS', 'EPSS returned a body without a data list', null);
    }

    /** @type {Map<string, EpssScore>} */
    const found = new Map();
    for (const row of body.data) {
      const entry = parseRow(row);
      if (entry !== null) found.set(...entry);
    }
    for (const cve of batch) cache.set(cve, found.get(cve) ?? null);
  }

  /**
   * Looks up the EPSS score for each valid CVE id.
   * After one request fails, this and every later lookup reject with that error (ADR-0011).
   * @param {string[]} cves
   * @returns {Promise<Map<string, EpssScore>>}
   */
  async function lookup(cves) {
    if (failure !== null) throw failure;
    const unique = [...new Set(cves.filter(isCveId))];
    const missing = unique.filter((cve) => !cache.has(cve));

    try {
      for (let i = 0; i < missing.length; i += EPSS_BATCH_SIZE) {
        await fetchBatch(missing.slice(i, i + EPSS_BATCH_SIZE));
      }
    } catch (error) {
      failure ??= error;
      throw failure;
    }

    return cached(unique);
  }

  /**
   * Returns a copy of each score already in the cache. It sends no request,
   * so it still answers after a failure (ADR-0014).
   * @param {string[]} cves
   * @returns {Map<string, EpssScore>}
   */
  function cached(cves) {
    /** @type {Map<string, EpssScore>} */
    const result = new Map();
    for (const cve of cves) {
      const entry = cache.get(cve);
      if (entry) result.set(cve, { ...entry });
    }
    return result;
  }

  return { lookup, cached };
}
