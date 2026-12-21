/**
 * Runs an async function over a list with a cap on calls in flight.
 */

/**
 * Maps each item through `fn` with at most `limit` calls in flight.
 * The result keeps the input order. The first rejection rejects the whole call,
 * and no worker starts a new call after it.
 * A limit that is not a positive integer raises RangeError before any call.
 * @template T, R
 * @param {T[]} items
 * @param {number} limit
 * @param {(item: T, index: number) => Promise<R>} fn
 * @returns {Promise<R[]>}
 */
export async function mapLimit(items, limit, fn) {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new RangeError(`mapLimit limit must be a positive integer, got ${String(limit)}`);
  }
  /** @type {R[]} */
  const results = new Array(items.length);
  let next = 0;
  let failed = false;
  async function worker() {
    while (!failed && next < items.length) {
      const index = next;
      next += 1;
      try {
        results[index] = await fn(items[index], index);
      } catch (error) {
        failed = true;
        throw error;
      }
    }
  }
  const workers = Array.from({ length: Math.min(limit, items.length) }, worker);
  await Promise.all(workers);
  return results;
}

/** The most requests the scan keeps in flight to one host (ADR-0083). */
export const HOST_CONCURRENCY = 8;

/** The most packages that score at once (ADR-0083). */
export const PACKAGE_CONCURRENCY = 8;

/**
 * Wraps a fetch so that each host has at most `limit` requests in flight.
 * A waiting request takes the first free slot in arrival order. A slot frees
 * when its request settles. A URL with no host runs with no cap.
 * @param {typeof globalThis.fetch} fetch
 * @param {number} [limit]
 * @returns {typeof globalThis.fetch}
 */
export function limitPerHost(fetch, limit = HOST_CONCURRENCY) {
  /** @type {Map<string, { live: number, queue: (() => void)[] }>} */
  const hosts = new Map();
  return async (input, init) => {
    const host = hostOf(input);
    if (host === null) return fetch(input, init);
    let slot = hosts.get(host);
    if (!slot) {
      slot = { live: 0, queue: [] };
      hosts.set(host, slot);
    }
    const state = slot;
    if (state.live >= limit) await new Promise((resolve) => state.queue.push(() => resolve(undefined)));
    else state.live += 1;
    try {
      return await fetch(input, init);
    } finally {
      const next = state.queue.shift();
      // The slot passes straight to the next waiter, so the count stays the same.
      if (next) next();
      else state.live -= 1;
    }
  };
}

/**
 * Gives the host of a fetch input, or null.
 * @param {Request | string | URL} input
 * @returns {string | null}
 */
function hostOf(input) {
  try {
    const host = new URL(input instanceof Request ? input.url : String(input)).host;
    return host === '' ? null : host;
  } catch {
    return null;
  }
}
