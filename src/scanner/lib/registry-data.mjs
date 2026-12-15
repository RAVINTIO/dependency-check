// Reads registry hashes and download data for non-npm packages, by ecosystem (ADR-0070).
// Each client gives `covers(pkg)`, `hashes(pkg)`, and, where the registry has the data, `stats(pkg)`.

import { discardBody, readJson, readText } from './body.mjs';

/** The crates.io sparse index. */
export const CRATES_INDEX_URL = 'https://index.crates.io';
/** The crates.io API. */
export const CRATES_API_URL = 'https://crates.io/api/v1';
/** The RubyGems base URL. */
export const RUBYGEMS_URL = 'https://rubygems.org';
/** crates.io refuses a request with no user agent, so the client names the tool only. */
export const USER_AGENT = 'dependency-check-scanner';
/** The time limit of one read, in milliseconds. */
export const TIMEOUT_MS = 30000;
/** The largest registry body a client reads, in bytes. */
export const MAX_REGISTRY_BYTES = 8 * 1024 * 1024;

const DAY_MS = 86_400_000;
const CRATE_NAME = /^[A-Za-z0-9_-]{1,64}$/;
const GEM_NAME = /^[A-Za-z0-9_.-]{1,100}$/;
const SHA256 = /^[0-9a-f]{64}$/i;
const CRATES_SOURCES = new Set(['registry+https://github.com/rust-lang/crates.io-index', 'sparse+https://index.crates.io/']);
const RUBYGEMS_HOSTS = new Set(['rubygems.org', 'index.rubygems.org']);

/**
 * @typedef {object} RegistryStats
 * @property {boolean} found
 * @property {number | null} created The creation time in milliseconds.
 * @property {number | null} weekly
 * @property {number | null} monthly
 * @property {number | null} dependents
 */

/** @param {string} hex */
const sriOf = (hex) => `sha256-${Buffer.from(hex, 'hex').toString('base64')}`;

/**
 * Reads one body. Gives null on a 404 and throws on any other failure.
 * @param {typeof globalThis.fetch} fetch
 * @param {string} url
 * @param {{ json: boolean, headers?: Record<string, string> }} options
 */
async function get(fetch, url, { json, headers = {} }) {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), headers });
  if (response.status === 404) {
    await discardBody(response);
    return null;
  }
  if (!response.ok) {
    await discardBody(response);
    throw Object.assign(new Error(`status ${response.status}`), { kind: 'status' });
  }
  return json ? readJson(response, { maxBytes: MAX_REGISTRY_BYTES }) : readText(response, { maxBytes: MAX_REGISTRY_BYTES });
}

/**
 * Caches one promise per key. A rejected promise stays cached, so a failed read never repeats in a run.
 * @template T
 * @param {(key: string) => Promise<T>} read
 */
function cached(read) {
  /** @type {Map<string, Promise<T>>} */
  const cache = new Map();
  return (/** @type {string} */ key) => {
    let pending = cache.get(key);
    if (!pending) {
      pending = read(key);
      pending.catch(() => {});
      cache.set(key, pending);
    }
    return pending;
  };
}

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

/**
 * Creates the RubyGems client. RubyGems serves no download time series, so it gives no `stats`.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createRubyGemsDataClient({ fetch = globalThis.fetch, url = RUBYGEMS_URL } = {}) {
  const base = url.replace(/\/$/, '');
  const readVersions = cached((name) => get(fetch, `${base}/api/v1/versions/${encodeURIComponent(name)}.json`, { json: true }));

  return {
    source: 'RubyGems',

    /**
     * Whether the record comes from rubygems.org.
     * @param {{ resolved?: string | null }} pkg
     */
    covers(pkg) {
      if (typeof pkg.resolved !== 'string') return false;
      try {
        const host = new URL(pkg.resolved);
        return host.protocol === 'https:' && RUBYGEMS_HOSTS.has(host.hostname);
      } catch {
        return false;
      }
    },

    /**
     * Gives the registry hash of one gem version. A version such as `1.2.0-x86_64-linux` names its platform.
     * @param {{ name: string, version: string }} pkg
     * @returns {Promise<{ found: boolean, integrity: string | null }>}
     */
    async hashes(pkg) {
      if (!GEM_NAME.test(pkg.name)) return { found: false, integrity: null };
      const versions = await readVersions(pkg.name);
      for (const entry of Array.isArray(versions) ? versions : []) {
        const label = entry?.platform && entry.platform !== 'ruby' ? `${entry.number}-${entry.platform}` : entry?.number;
        if (label === pkg.version) {
          return { found: true, integrity: typeof entry.sha === 'string' && SHA256.test(entry.sha) ? sriOf(entry.sha) : null };
        }
      }
      return { found: false, integrity: null };
    },
  };
}

/**
 * Creates the registry-data clients by ecosystem.
 * @param {{ fetch: typeof globalThis.fetch, cratesIndexUrl?: string, cratesApiUrl?: string, rubyGemsUrl?: string }} options
 * @returns {Map<string, any>}
 */
export function registryDataClients({ fetch, cratesIndexUrl, cratesApiUrl, rubyGemsUrl }) {
  return new Map([
    ['cargo', createCratesDataClient({ fetch, indexUrl: cratesIndexUrl, apiUrl: cratesApiUrl })],
    ['gem', createRubyGemsDataClient({ fetch, url: rubyGemsUrl })],
  ]);
}
