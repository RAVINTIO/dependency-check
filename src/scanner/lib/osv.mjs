// OSV API client for advisory lookup in batches and record fetch.
// It keeps a cache for one run and logs no OSV body.

export const OSV_API_BASE = 'https://api.osv.dev';
export const BATCH_SIZE = 1000;
export const TIMEOUT_MS = 30000;

const ECOSYSTEM = 'npm';
const JSON_MEDIA_TYPE = 'application/json';
const BATCH_PATH = '/v1/querybatch';
const ADVISORY_ID = /^[A-Za-z0-9._:-]{1,200}$/;

/** The most batch pages the client follows for one query before it gives up. */
export const MAX_PAGES = 10;

/** @param {unknown} id */
const isAdvisoryId = (id) => typeof id === 'string' && ADVISORY_ID.test(id);

/**
 * A failed call to the OSV API.
 */
export class OsvError extends Error {
  /**
   * @param {string} message
   * @param {number | null} status The HTTP status, or null if no answer arrived.
   */
  constructor(message, status) {
    super(message);
    this.name = new.target.name;
    /** @type {number | null} */
    this.status = status;
  }
}

/**
 * @typedef {object} PackageVersion
 * @property {string} name
 * @property {string} version
 */

/**
 * @typedef {object} OsvClientOptions
 * @property {typeof globalThis.fetch} [fetch]
 * @property {string} [apiBase]
 */

/**
 * @typedef {object} OsvClient
 * @property {(packages: PackageVersion[]) => Promise<Map<string, string[]>>} lookup
 * @property {(id: string) => Promise<any>} getVuln
 */

/**
 * @typedef {object} Query
 * @property {{ name: string, ecosystem: string }} package
 * @property {string} version
 * @property {string} [page_token]
 */

/**
 * @typedef {object} PendingQuery
 * @property {string} key The package version key.
 * @property {Set<string>} ids The advisory ids found so far, in OSV order.
 * @property {Query} query The next query to send.
 */

/**
 * Builds the key that names one package version.
 * @param {PackageVersion} record
 */
export const keyOf = (record) => `${record.name}@${record.version}`;

/**
 * Splits a list into chunks of at most `size` items.
 * @template T
 * @param {T[]} items
 * @param {number} size
 * @returns {T[][]}
 */
function chunks(items, size) {
  /** @type {T[][]} */
  const result = [];
  for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size));
  return result;
}

/**
 * Sends one request and returns the parsed JSON body.
 * Every failure becomes an OsvError that names the method and path.
 * @param {typeof globalThis.fetch} fetch
 * @param {string} apiBase
 * @param {string} method
 * @param {string} path
 * @param {unknown} [body]
 */
async function request(fetch, apiBase, method, path, body) {
  const label = `OSV ${method} ${path}`;
  /** @type {Record<string, string>} */
  const headers = { Accept: JSON_MEDIA_TYPE };
  if (body !== undefined) headers['Content-Type'] = JSON_MEDIA_TYPE;

  let response;
  try {
    response = await fetch(`${apiBase}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : 'Error';
    throw new OsvError(`${label} failed: ${name}`, null);
  }
  if (!response.ok) throw new OsvError(`${label} failed with status ${response.status}`, response.status);

  try {
    return await response.json();
  } catch {
    throw new OsvError(`${label} returned a body that is not valid JSON`, response.status);
  }
}

/**
 * Reads the valid advisory ids from one batch result.
 * @param {any} result
 * @returns {string[]}
 */
function advisoryIds(result) {
  const vulns = Array.isArray(result?.vulns) ? result.vulns : [];
  return vulns
    .map((/** @type {any} */ vuln) => vuln?.id)
    .filter(isAdvisoryId);
}

/**
 * Creates an OSV client with a cache for one run.
 * @param {OsvClientOptions} [options]
 * @returns {OsvClient}
 */
export function createOsvClient({ fetch = globalThis.fetch, apiBase = OSV_API_BASE } = {}) {
  /** @type {Map<string, string[]>} */
  const resolved = new Map();
  /** @type {Map<string, Promise<any>>} */
  const records = new Map();

  /**
   * Sends the queries in batches and returns one result per query.
   * @param {Query[]} queries
   * @returns {Promise<any[]>}
   */
  async function queryBatches(queries) {
    const results = [];
    for (const batch of chunks(queries, BATCH_SIZE)) {
      const answer = await request(fetch, apiBase, 'POST', BATCH_PATH, { queries: batch });
      if (!Array.isArray(answer?.results) || answer.results.length !== batch.length) {
        throw new OsvError(`OSV POST ${BATCH_PATH} returned an unexpected result count`, null);
      }
      results.push(...answer.results);
    }
    return results;
  }

  /**
   * Queries OSV for package versions that no earlier lookup resolved.
   * It follows each page token until none remains, then caches the ids.
   * @param {PackageVersion[]} packages
   */
  async function resolve(packages) {
    /** @type {PendingQuery[]} */
    let pending = packages.map((record) => ({
      key: keyOf(record),
      ids: new Set(),
      query: { package: { name: record.name, ecosystem: ECOSYSTEM }, version: record.version },
    }));
    const all = pending;

    for (let page = 0; pending.length > 0; page += 1) {
      if (page === MAX_PAGES) throw new OsvError(`OSV paging exceeded ${MAX_PAGES} pages`, null);
      const results = await queryBatches(pending.map((entry) => entry.query));
      pending = pending.flatMap((entry, i) => {
        for (const id of advisoryIds(results[i])) entry.ids.add(id);
        const token = results[i]?.next_page_token;
        if (typeof token !== 'string' || token === '') return [];
        return [{ ...entry, query: { ...entry.query, page_token: token } }];
      });
    }

    for (const { key, ids } of all) resolved.set(key, [...ids]);
  }

  /**
   * Looks up the advisory ids for each package version.
   * @param {PackageVersion[]} packages
   * @returns {Promise<Map<string, string[]>>}
   */
  async function lookup(packages) {
    const unique = new Map(packages.map((record) => [keyOf(record), record]));

    await resolve([...unique].filter(([key]) => !resolved.has(key)).map(([, record]) => record));

    /** @type {Map<string, string[]>} */
    const result = new Map();
    for (const key of unique.keys()) result.set(key, [...resolved.get(key)]);
    return result;
  }

  /**
   * Fetches one advisory record. Concurrent and repeat calls share one request.
   * A failed fetch drops out of the cache, so a later call retries.
   * The record keeps the requested id and only aliases that pass the id filter.
   * @returns {Promise<any>}
   * @param {string} id
   */
  function getVuln(id) {
    let record = records.get(id);
    if (record === undefined) {
      record = request(fetch, apiBase, 'GET', `/v1/vulns/${encodeURIComponent(id)}`).then((body) => ({
        ...body,
        id,
        aliases: Array.isArray(body?.aliases) ? body.aliases.filter(isAdvisoryId) : [],
      }));
      records.set(id, record);
      record.catch(() => records.delete(id));
    }
    return record;
  }

  return { lookup, getVuln };
}
