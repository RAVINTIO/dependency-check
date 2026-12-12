// npm registry client that fetches one packument per package name.
// It keeps a cache for one run and sends no credentials (ADR-0015).

import { BodyError, MAX_BODY_BYTES, discardBody, readJson } from './body.mjs';

export const REGISTRY_URL = 'https://registry.npmjs.org';
export const TIMEOUT_MS = 30000;

const JSON_MEDIA_TYPE = 'application/json';
const NOT_OBJECT = 'npm registry returned a body that is not a JSON object';

/**
 * A failed registry lookup. `runWide` marks a failure that stops every later lookup in the run.
 */
export class RegistryError extends Error {
  /**
   * @param {string} message The reason, never the URL.
   * @param {number | null} status The HTTP status, or null if no answer arrived.
   * @param {boolean} runWide True when the failure applies to the whole run.
   */
  constructor(message, status, runWide) {
    super(message);
    this.name = 'RegistryError';
    /** @type {number | null} */
    this.status = status;
    /** @type {boolean} */
    this.runWide = runWide;
  }
}

/**
 * @typedef {{ found: true, versions: Record<string, unknown>, time: Record<string, unknown> }
 *   | { found: false }} Packument
 */

/**
 * @typedef {object} RegistryClientOptions
 * @property {typeof globalThis.fetch} [fetch]
 * @property {string} [url] The registry base, with no trailing slash.
 */

/**
 * @typedef {object} RegistryClient
 * @property {(name: string) => Promise<Packument>} packument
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
 * Creates a registry client with a cache for one run.
 * @param {RegistryClientOptions} [options]
 * @returns {RegistryClient}
 */
export function createRegistryClient({ fetch = globalThis.fetch, url = REGISTRY_URL } = {}) {
  /**
   * The promise for each name asked so far. A per-name rejection stays here too.
   * @type {Map<string, Promise<Packument>>}
   */
  const cache = new Map();
  /**
   * The first run-wide failure. Once set, every lookup rejects with it and sends no request.
   * @type {RegistryError | null}
   */
  let failure = null;

  /**
   * Fails the run with this error, or with an earlier one, and throws it.
   * @param {RegistryError} error
   * @returns {never}
   */
  function failRun(error) {
    failure ??= error;
    throw failure;
  }

  /**
   * Sends one GET for a name and reads the answer.
   * @param {string} name
   * @returns {Promise<Packument>}
   */
  async function fetchPackument(name) {
    let response;
    try {
      response = await fetch(`${url}/${encodeName(name)}`, {
        method: 'GET',
        headers: { Accept: JSON_MEDIA_TYPE },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      const errorName = error instanceof Error ? error.name : 'Error';
      failRun(new RegistryError(`npm registry request failed: ${errorName}`, null, true));
    }

    const { status } = response;
    if (status === 404) {
      await discardBody(response);
      return { found: false };
    }
    if (!response.ok) {
      await discardBody(response);
      const error = new RegistryError(`npm registry request failed with status ${status}`, status, isRunWideStatus(status));
      if (error.runWide) failRun(error);
      throw error;
    }

    let body;
    try {
      body = await readJson(response, { maxBytes: MAX_BODY_BYTES });
    } catch (error) {
      if (error instanceof BodyError && error.kind === 'read') {
        failRun(new RegistryError(`npm registry ${error.message}`, status, true));
      }
      if (error instanceof BodyError && error.kind === 'too-large') {
        throw new RegistryError(`npm registry ${error.message}`, status, false);
      }
      throw new RegistryError(NOT_OBJECT, status, false);
    }
    if (!isPlainObject(body)) throw new RegistryError(NOT_OBJECT, status, false);

    const { versions, time } = /** @type {Record<string, unknown>} */ (body);
    return {
      found: true,
      versions: isPlainObject(versions) ? /** @type {Record<string, unknown>} */ (versions) : {},
      time: isPlainObject(time) ? /** @type {Record<string, unknown>} */ (time) : {},
    };
  }

  /**
   * Looks up the packument for one name. Calls for the same name share one request.
   * After a run-wide failure, this and every later call reject with that error.
   * @param {string} name
   * @returns {Promise<Packument>}
   */
  function packument(name) {
    if (failure !== null) return Promise.reject(failure);
    let pending = cache.get(name);
    if (pending === undefined) {
      pending = fetchPackument(name);
      cache.set(name, pending);
    }
    return pending;
  }

  return { packument };
}
