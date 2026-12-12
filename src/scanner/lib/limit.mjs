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
