/**
 * The shared GET and promise cache for the registry clients (ADR-0093).
 * One place sets the timeout, the byte cap, and the body release for every registry read.
 */
import { discardBody, readJson, readText } from './body.mjs';
import { fetchSameOrigin } from './same-origin-fetch.mjs';

/** How long one registry read may take, in milliseconds. */
export const TIMEOUT_MS = 30_000;

/** What `getBody` gives for a 404. A symbol, so a JSON body of `null` never reads as missing. */
export const GONE = Symbol('gone');

/**
 * Reads one body under a byte cap. Gives GONE on a 404 and throws on any other failure.
 * @param {typeof globalThis.fetch} fetch
 * @param {string} url
 * @param {{ json: boolean, maxBytes: number, headers?: Record<string, string>, redirect?: 'same-origin' }} options
 * @returns {Promise<any>}
 */
export async function getBody(fetch, url, { json, maxBytes, headers = {}, redirect }) {
  const init = { signal: AbortSignal.timeout(TIMEOUT_MS), headers };
  const response = redirect === 'same-origin' ? await fetchSameOrigin(fetch, url, init) : await fetch(url, init);
  if (response.status === 404) {
    await discardBody(response);
    return GONE;
  }
  if (!response.ok) {
    await discardBody(response);
    throw Object.assign(new Error(`status ${response.status}`), { kind: 'status' });
  }
  return json ? readJson(response, { maxBytes }) : readText(response, { maxBytes });
}

/**
 * Caches one promise per key. A rejected promise stays cached, so a failed read never repeats in a run.
 * @template T
 * @param {(key: string) => Promise<T>} read
 * @returns {(key: string) => Promise<T>}
 */
export function cached(read) {
  /** @type {Map<string, Promise<T>>} */
  const cache = new Map();
  return (key) => {
    let pending = cache.get(key);
    if (!pending) {
      pending = read(key);
      pending.catch(() => {});
      cache.set(key, pending);
    }
    return pending;
  };
}
