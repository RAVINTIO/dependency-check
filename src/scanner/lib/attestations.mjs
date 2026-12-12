// npm attestations client that fetches one SLSA provenance bundle per name and version.
// It keeps a cache for one run and sends no credentials (REQ-033).

import { BodyError, discardBody, readJson } from './body.mjs';
import { REGISTRY_URL } from './registry.mjs';

export const ATTESTATIONS_PATH = '/-/npm/v1/attestations/';
export const TIMEOUT_MS = 30000;
/** The largest attestations body the client reads, in bytes. */
export const MAX_ATTESTATION_BYTES = 5_000_000;
/** @type {readonly string[]} */
export const SLSA_PREDICATE_TYPES = ['https://slsa.dev/provenance/v1', 'https://slsa.dev/provenance/v0.2'];

const JSON_MEDIA_TYPE = 'application/json';

/**
 * A failed attestations lookup. Every one fails the whole run.
 */
export class AttestationError extends Error {
  /**
   * @param {string} message The reason, never the URL or registry text.
   * @param {number | null} status The HTTP status, or null if no answer arrived.
   */
  constructor(message, status) {
    super(message);
    this.name = 'AttestationError';
    /** @type {number | null} */
    this.status = status;
  }
}

/**
 * @typedef {{ found: true, bundle: Record<string, unknown> } | { found: false }} Provenance
 */

/**
 * @typedef {object} AttestationClientOptions
 * @property {typeof globalThis.fetch} [fetch]
 * @property {string} [url] The registry base. A trailing slash is stripped.
 */

/**
 * @typedef {object} AttestationClient
 * @property {(name: string, version: string) => Promise<Provenance>} provenance
 */

/** @param {unknown} value */
const isPlainObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Encodes a package name for the path. A scope keeps its `@` and its slash becomes `%2F`.
 * @param {string} name
 */
const encodeName = (name) => encodeURIComponent(name).replace(/^%40/, '@');

/**
 * A 429 or a 5xx means the registry is unwell, so the whole run stops.
 * @param {number} status
 */
const isRunWideStatus = (status) => status === 429 || (status >= 500 && status <= 599);

/**
 * Picks the first SLSA provenance bundle from an attestations answer.
 * @param {unknown} body
 * @returns {Provenance}
 */
function pickProvenance(body) {
  if (!isPlainObject(body)) return { found: false };
  const { attestations } = /** @type {Record<string, unknown>} */ (body);
  if (!Array.isArray(attestations)) return { found: false };
  for (const entry of attestations) {
    if (!isPlainObject(entry)) continue;
    const { predicateType, bundle } = entry;
    if (typeof predicateType === 'string' && SLSA_PREDICATE_TYPES.includes(predicateType) && isPlainObject(bundle)) {
      return { found: true, bundle: /** @type {Record<string, unknown>} */ (bundle) };
    }
  }
  return { found: false };
}

/**
 * Creates an attestations client with a cache for one run.
 * @param {AttestationClientOptions} [options]
 * @returns {AttestationClient}
 */
export function createAttestationClient({ fetch = globalThis.fetch, url = REGISTRY_URL } = {}) {
  const base = url.replace(/\/$/, '');
  /**
   * The promise for each name and version asked so far.
   * @type {Map<string, Promise<Provenance>>}
   */
  const cache = new Map();
  /**
   * The first run-wide failure. Once set, each key not in the cache rejects with it and sends no request.
   * @type {AttestationError | null}
   */
  let failure = null;

  /**
   * Fails the run with this error, or with an earlier one, and throws it.
   * @param {AttestationError} error
   * @returns {never}
   */
  function failRun(error) {
    failure ??= error;
    throw failure;
  }

  /**
   * Sends one GET for a name and version and reads the answer.
   * @param {string} name
   * @param {string} version
   * @returns {Promise<Provenance>}
   */
  async function fetchProvenance(name, version) {
    let response;
    try {
      response = await fetch(`${base}${ATTESTATIONS_PATH}${encodeName(name)}@${encodeURIComponent(version)}`, {
        method: 'GET',
        headers: { Accept: JSON_MEDIA_TYPE },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      const errorName = error instanceof Error ? error.name : 'Error';
      failRun(new AttestationError(`npm attestations request failed: ${errorName}`, null));
    }

    const { status } = response;
    if (!response.ok) {
      await discardBody(response);
      if (isRunWideStatus(status)) {
        failRun(new AttestationError(`npm attestations request failed with status ${status}`, status));
      }
      // A 404 or any other 4xx means no usable attestation.
      return { found: false };
    }

    let body;
    try {
      body = await readJson(response, { maxBytes: MAX_ATTESTATION_BYTES });
    } catch (error) {
      if (error instanceof BodyError && error.kind !== 'json') {
        failRun(new AttestationError(`npm attestations ${error.message}`, status));
      }
      return { found: false };
    }
    return pickProvenance(body);
  }

  /**
   * Looks up the provenance bundle for one name and version. Calls for the same key share one request.
   * After a run-wide failure, a key asked before still gets its answer.
   * A key not asked before rejects with that failure and sends no request.
   * @param {string} name
   * @param {string} version
   * @returns {Promise<Provenance>}
   */
  function provenance(name, version) {
    const key = `${name}@${version}`;
    const cached = cache.get(key);
    if (cached !== undefined) return cached;
    if (failure !== null) return Promise.reject(failure);
    const pending = fetchProvenance(name, version);
    cache.set(key, pending);
    return pending;
  }

  return { provenance };
}
