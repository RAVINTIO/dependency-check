// The crates.io registry-data client (ADR-0070).

import { cached } from '../http-get.mjs';
import { CRATES_INDEX_URL, CRATES_API_URL, USER_AGENT, DAY_MS, CRATE_NAME, SHA256, CRATES_SOURCES, sriOf, get } from './shared.mjs';

/** @typedef {import('./shared.mjs').RegistryStats} RegistryStats */

/**
 * Gives the sparse index path of a crate name.
 * @param {string} name
 */
export function cratesIndexPath(name) {
  const lower = name.toLowerCase();
  if (lower.length <= 2) return `${lower.length}/${lower}`;
  if (lower.length === 3) return `3/${lower[0]}/${lower}`;
  return `${lower.slice(0, 2)}/${lower.slice(2, 4)}/${lower}`;
}

/**
 * Sums daily downloads into the last 7 and the last 30 days before the newest date.
 * @param {any} body
 * @returns {{ weekly: number | null, monthly: number | null }}
 */
export function recentDownloads(body) {
  /** @type {Map<string, number>} */
  const byDate = new Map();
  const rows = [...(Array.isArray(body?.version_downloads) ? body.version_downloads : []), ...(Array.isArray(body?.meta?.extra_downloads) ? body.meta.extra_downloads : [])];
  for (const row of rows) {
    if (typeof row?.date !== 'string' || !Number.isFinite(row?.downloads)) continue;
    byDate.set(row.date, (byDate.get(row.date) ?? 0) + row.downloads);
  }
  if (byDate.size === 0) return { weekly: null, monthly: null };
  const newest = Math.max(...[...byDate.keys()].map((d) => Date.parse(d)));
  let weekly = 0;
  let monthly = 0;
  for (const [date, count] of byDate) {
    const age = (newest - Date.parse(date)) / DAY_MS;
    if (age < 7) weekly += count;
    if (age < 30) monthly += count;
  }
  return { weekly, monthly };
}

/**
 * Creates the crates.io client.
 * @param {{ fetch?: typeof globalThis.fetch, indexUrl?: string, apiUrl?: string }} [options]
 */
export function createCratesDataClient({ fetch = globalThis.fetch, indexUrl = CRATES_INDEX_URL, apiUrl = CRATES_API_URL } = {}) {
  const index = indexUrl.replace(/\/$/, '');
  const api = apiUrl.replace(/\/$/, '');
  const headers = { 'user-agent': USER_AGENT };
  const readIndex = cached((name) => get(fetch, `${index}/${cratesIndexPath(name)}`, { json: false }));
  const readApi = cached((path) => get(fetch, `${api}/${path}`, { json: true, headers }));

  return {
    source: 'crates.io',

    /**
     * Whether the record comes from crates.io.
     * @param {{ resolved?: string | null }} pkg
     */
    covers: (pkg) => typeof pkg.resolved === 'string' && CRATES_SOURCES.has(pkg.resolved),

    /**
     * Gives the registry hash of one crate version.
     * @param {{ name: string, version: string }} pkg
     * @returns {Promise<{ found: boolean, integrity: string | null }>}
     */
    async hashes(pkg) {
      if (!CRATE_NAME.test(pkg.name)) return { found: false, integrity: null };
      const text = await readIndex(pkg.name);
      if (text === null) return { found: false, integrity: null };
      for (const line of String(text).split('\n')) {
        if (!line.trim()) continue;
        let entry;
        try {
          entry = JSON.parse(line);
        } catch {
          continue;
        }
        if (entry?.vers === pkg.version) {
          return { found: true, integrity: typeof entry.cksum === 'string' && SHA256.test(entry.cksum) ? sriOf(entry.cksum) : null };
        }
      }
      return { found: false, integrity: null };
    },

    /**
     * Gives the age, recent downloads, and dependents of one crate. A crate older than `youngSince` gets no further reads.
     * @param {{ name: string }} pkg
     * @param {{ youngSince: number }} options
     * @returns {Promise<RegistryStats>}
     */
    async stats(pkg, { youngSince }) {
      const none = { found: false, created: null, weekly: null, monthly: null, dependents: null };
      if (!CRATE_NAME.test(pkg.name)) return none;
      const name = encodeURIComponent(pkg.name);
      const body = await readApi(`crates/${name}`);
      const created = Date.parse(body?.crate?.created_at ?? '');
      if (body === null || !Number.isFinite(created)) return none;
      if (created < youngSince) return { found: true, created, weekly: null, monthly: null, dependents: null };
      const [series, reverse] = await Promise.all([readApi(`crates/${name}/downloads`), readApi(`crates/${name}/reverse_dependencies?per_page=1`)]);
      const total = reverse?.meta?.total;
      return { found: true, created, ...recentDownloads(series), dependents: Number.isInteger(total) ? total : null };
    },
  };
}
