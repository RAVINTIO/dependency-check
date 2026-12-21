/**
 * Token-safe GET for API reads that carry a credential.
 * Follows a redirect only within the origin of the first URL, so the token never leaves that host.
 * GitHub answers 301 for a renamed repo, so refusing every redirect would lose those reads.
 */

export const MAX_HOPS = 3;
export const CROSS_ORIGIN = 'redirect to another origin refused';
const REDIRECTS = new Set([301, 302, 303, 307, 308]);

/**
 * @param {typeof globalThis.fetch} fetch
 * @param {string} url
 * @param {RequestInit} init
 * @returns {Promise<Response>}
 */
export async function fetchSameOrigin(fetch, url, init) {
  const origin = new URL(url).origin;
  let current = url;
  for (let hop = 0; ; hop += 1) {
    const response = await fetch(current, { ...init, redirect: 'manual' });
    if (!REDIRECTS.has(response.status)) return response;
    await response.body?.cancel().catch(() => {});
    const location = response.headers.get('location');
    if (!location || hop >= MAX_HOPS) throw new TypeError('redirect not followed');
    const next = new URL(location, current);
    if (next.origin !== origin) throw new TypeError(CROSS_ORIGIN);
    current = next.href;
  }
}
