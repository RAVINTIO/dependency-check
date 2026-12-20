// Reads registry hashes and download data for non-npm packages, by ecosystem (ADR-0070).
// Each client gives `covers(pkg)`, `hashes(pkg)`, and, where the registry has the data, `stats(pkg)`.

import { discardBody, readJson, readText } from './body.mjs';
import { fetchSameOrigin } from './same-origin-fetch.mjs';

/** The crates.io sparse index. */
export const CRATES_INDEX_URL = 'https://index.crates.io';
/** The crates.io API. */
export const CRATES_API_URL = 'https://crates.io/api/v1';
/** The RubyGems base URL. */
export const RUBYGEMS_URL = 'https://rubygems.org';
/** Packagist metadata. */
export const PACKAGIST_REPO_URL = 'https://repo.packagist.org';
/** The Packagist site API. */
export const PACKAGIST_URL = 'https://packagist.org';
/** The NuGet v3 API. */
export const NUGET_URL = 'https://api.nuget.org/v3';
/** NuGet catalog entries sit under this prefix. */
export const NUGET_CATALOG = 'https://api.nuget.org/v3/catalog0/';
/** crates.io refuses a request with no user agent, so the client names the tool only. */
/** The pub.dev host. */
export const PUB_URL = 'https://pub.dev';
/** The hex.pm host. */
export const HEX_URL = 'https://hex.pm';
/** The deps.dev host. */
export const DEPSDEV_URL = 'https://api.deps.dev';
/** The Maven Central repository base (ADR-0075). */
export const MAVEN_CENTRAL_URL = 'https://repo1.maven.org/maven2';
export const USER_AGENT = 'dependency-check-scanner';
/** The time limit of one read, in milliseconds. */
export const TIMEOUT_MS = 30000;
/** The largest registry body a client reads, in bytes. */
export const MAX_REGISTRY_BYTES = 8 * 1024 * 1024;

const DAY_MS = 86_400_000;
const CRATE_NAME = /^[A-Za-z0-9_-]{1,64}$/;
const GEM_NAME = /^[A-Za-z0-9_.-]{1,100}$/;
const SHA256 = /^[0-9a-f]{64}$/i;
const COMPOSER_NAME = /^[a-z0-9]([_.-]?[a-z0-9]+)*\/[a-z0-9](([_.]|-{1,2})?[a-z0-9]+)*$/;
const NUGET_ID = /^[A-Za-z0-9_.-]{1,100}$/;
const NUGET_VERSION = /^[0-9A-Za-z.+-]{1,64}$/;
const PUB_NAME = /^[a-z_][a-z0-9_]{0,63}$/;
const HEX_NAME = /^[a-z][a-z0-9_]{0,63}$/;
const SEMVER = /^[0-9A-Za-z.+-]{1,64}$/;
const CRATES_SOURCES = new Set(['registry+https://github.com/rust-lang/crates.io-index', 'sparse+https://index.crates.io/']);
/** A Maven coordinate part. */
const MAVEN_PART = /^[A-Za-z0-9_.+-]{1,128}$/;
const SHA1_TOKEN = /^([0-9a-f]{40})(?:\s|$)/i;
/** The pypistats.org base (ADR-0077). */
export const PYPI_STATS_URL = 'https://pypistats.org';
/** A PyPI project name. */
const PYPI_NAME = /^[A-Za-z0-9]([A-Za-z0-9._-]{0,98}[A-Za-z0-9])?$/;
/** A GitHub owner or repo name. */
const GITHUB_PART = /^[A-Za-z0-9_.-]{1,100}$/;
/** The GitHub API base. */
export const GITHUB_API_URL = 'https://api.github.com';
const RUBYGEMS_HOSTS = new Set(['rubygems.org', 'index.rubygems.org']);

/**
 * @typedef {object} RegistryStats
 * @property {boolean} found
 * @property {number | null} created The creation time in milliseconds.
 * @property {number | null} weekly
 * @property {number | null} monthly
 * @property {number | null} dependents
 * @property {number | null} [stars] The stars of the source repo (ADR-0076).
 * @property {number | null} [forks] The forks of the source repo.
 */

/** @param {string} hex */
const sriOf = (hex) => `sha256-${Buffer.from(hex, 'hex').toString('base64')}`;

/**
 * Reads one body. Gives null on a 404 and throws on any other failure.
 * @param {typeof globalThis.fetch} fetch
 * @param {string} url
 * @param {{ json: boolean, headers?: Record<string, string>, redirect?: 'same-origin' }} options
 */
async function get(fetch, url, { json, headers = {}, redirect }) {
  const init = { signal: AbortSignal.timeout(TIMEOUT_MS), headers };
  const response = redirect === 'same-origin' ? await fetchSameOrigin(fetch, url, init) : await fetch(url, init);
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
 * Expands the minified Packagist `p2` version list, where each version repeats only the keys that change.
 * @param {unknown} list
 * @returns {Record<string, any>[]}
 */
export function expandPackagistVersions(list) {
  /** @type {Record<string, any>[]} */
  const out = [];
  let last = {};
  for (const item of Array.isArray(list) ? list : []) {
    if (!item || typeof item !== 'object') continue;
    const next = { ...last };
    for (const [key, value] of Object.entries(item)) {
      if (value === '__unset') delete next[key];
      else next[key] = value;
    }
    out.push(next);
    last = next;
  }
  return out;
}

/**
 * Sums a Packagist daily series into the last 7 and the last 30 days.
 * @param {any} body
 * @param {string} name
 */
export function packagistRecent(body, name) {
  const values = Array.isArray(body?.values?.[name]) ? body.values[name] : null;
  if (!values || !Array.isArray(body?.labels) || values.length === 0) return { weekly: null, monthly: null };
  const sum = (/** @type {number[]} */ list) => list.reduce((total, n) => total + (Number.isFinite(n) ? n : 0), 0);
  return { weekly: sum(values.slice(-7)), monthly: sum(values.slice(-30)) };
}

/**
 * Creates the Packagist client. It covers only entries whose `notification-url` names packagist.org (ADR-0071).
 * @param {{ fetch?: typeof globalThis.fetch, repoUrl?: string, url?: string }} [options]
 */
export function createPackagistDataClient({ fetch = globalThis.fetch, repoUrl = PACKAGIST_REPO_URL, url = PACKAGIST_URL } = {}) {
  const repo = repoUrl.replace(/\/$/, '');
  const base = url.replace(/\/$/, '');
  const readMeta = cached((name) => get(fetch, `${repo}/p2/${name}.json`, { json: true }));
  const readApi = cached((path) => get(fetch, `${base}/${path}`, { json: true }));

  return {
    source: 'Packagist',
    comparesUrl: true,

    /** @param {{ registry?: string | null }} pkg */
    covers: (pkg) => pkg.registry === 'packagist.org',

    /**
     * Gives the Packagist dist URL of one version.
     * @param {{ name: string, version: string }} pkg
     */
    async hashes(pkg) {
      if (!COMPOSER_NAME.test(pkg.name)) return { found: false, integrity: null };
      const body = await readMeta(pkg.name);
      const entry = expandPackagistVersions(body?.packages?.[pkg.name]).find((v) => v.version === pkg.version);
      if (!entry) return { found: false, integrity: null };
      const distUrl = entry.dist && typeof entry.dist.url === 'string' ? entry.dist.url : undefined;
      return { found: true, integrity: null, url: distUrl };
    },

    /**
     * Gives the age, recent downloads, and dependents of one package.
     * @param {{ name: string }} pkg
     * @param {{ youngSince: number }} options
     * @returns {Promise<RegistryStats>}
     */
    async stats(pkg, { youngSince }) {
      const none = { found: false, created: null, weekly: null, monthly: null, dependents: null };
      if (!COMPOSER_NAME.test(pkg.name)) return none;
      const body = await readApi(`packages/${pkg.name}.json`);
      const created = Date.parse(body?.package?.time ?? '');
      if (body === null || !Number.isFinite(created)) return none;
      const dependents = Number.isInteger(body.package.dependents) ? body.package.dependents : null;
      if (created < youngSince) return { found: true, created, weekly: null, monthly: null, dependents };
      const series = await readApi(`packages/${pkg.name}/stats/all.json?average=daily`);
      return { found: true, created, ...packagistRecent(series, pkg.name), dependents };
    },
  };
}

/**
 * Creates the NuGet client. NuGet serves no download time series, so it gives no `stats`.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createNuGetDataClient({ fetch = globalThis.fetch, url = NUGET_URL } = {}) {
  const base = url.replace(/\/$/, '');
  const read = cached((target) => get(fetch, target, { json: true }));

  return {
    source: 'NuGet',
    covers: () => true,

    /**
     * Gives the catalog hash of one package version.
     * @param {{ name: string, version: string }} pkg
     */
    async hashes(pkg) {
      if (!NUGET_ID.test(pkg.name) || !NUGET_VERSION.test(pkg.version)) return { found: false, integrity: null };
      const leaf = await read(`${base}/registration5-semver1/${encodeURIComponent(pkg.name.toLowerCase())}/${pkg.version.toLowerCase()}.json`);
      const link = leaf?.catalogEntry;
      if (typeof link !== 'string' || !link.startsWith(NUGET_CATALOG)) return { found: false, integrity: null };
      const entry = await read(link);
      const hash = entry?.packageHash;
      const ok = typeof hash === 'string' && /^[A-Za-z0-9+/]{86}==$/.test(hash) && String(entry.packageHashAlgorithm).toUpperCase() === 'SHA512';
      return { found: entry !== null, integrity: ok ? `sha512-${hash}` : null };
    },
  };
}

/**
 * Creates the pub client. It covers only records with no `resolved` value, as ADR-0066 marks private hosts.
 * pub.dev serves a 30-day download count only, so it gives no `stats` (ADR-0072).
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createPubDataClient({ fetch = globalThis.fetch, url = PUB_URL } = {}) {
  const base = url.replace(/\/$/, '');
  const read = cached((name) => get(fetch, `${base}/api/packages/${name}`, { json: true }));

  return {
    source: 'pub.dev',
    /** @param {{ resolved?: string | null }} pkg */
    covers: (pkg) => !pkg.resolved,

    /**
     * Gives the archive hash of one package version.
     * @param {{ name: string, version: string }} pkg
     */
    async hashes(pkg) {
      if (!PUB_NAME.test(pkg.name)) return { found: false, integrity: null };
      const body = await read(pkg.name);
      const entry = Array.isArray(body?.versions) ? body.versions.find((v) => v?.version === pkg.version) : undefined;
      if (!entry) return { found: false, integrity: null };
      const hash = entry.archive_sha256;
      return { found: true, integrity: typeof hash === 'string' && SHA256.test(hash) ? sriOf(hash) : null };
    },
  };
}

/**
 * Creates the Hex client. It covers only records with no `resolved` value, as ADR-0066 marks private repos.
 * hex.pm serves weekly downloads but no monthly count, so the spike rule stays off (ADR-0072).
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createHexDataClient({ fetch = globalThis.fetch, url = HEX_URL } = {}) {
  const base = url.replace(/\/$/, '');
  const read = cached((path) => get(fetch, `${base}/api/${path}`, { json: true }));

  return {
    source: 'hex.pm',
    /** @param {{ resolved?: string | null }} pkg */
    covers: (pkg) => !pkg.resolved,

    /**
     * Gives the release checksum of one package version.
     * @param {{ name: string, version: string }} pkg
     */
    async hashes(pkg) {
      if (!HEX_NAME.test(pkg.name) || !SEMVER.test(pkg.version)) return { found: false, integrity: null };
      const body = await read(`packages/${encodeURIComponent(pkg.name)}/releases/${encodeURIComponent(pkg.version)}`);
      if (body === null) return { found: false, integrity: null };
      const hash = body.checksum;
      return { found: true, integrity: typeof hash === 'string' && SHA256.test(hash) ? sriOf(hash) : null };
    },

    /**
     * Gives the age, weekly downloads, and dependents of one package. A package older than `youngSince` gets no further reads.
     * The dependents count reads one search page, as the rule tests only for zero.
     * @param {{ name: string }} pkg
     * @param {{ youngSince: number }} options
     * @returns {Promise<RegistryStats>}
     */
    async stats(pkg, { youngSince }) {
      const none = { found: false, created: null, weekly: null, monthly: null, dependents: null };
      if (!HEX_NAME.test(pkg.name)) return none;
      const body = await read(`packages/${encodeURIComponent(pkg.name)}`);
      const created = Date.parse(body?.inserted_at ?? '');
      if (body === null || !Number.isFinite(created)) return none;
      if (created < youngSince) return { found: true, created, weekly: null, monthly: null, dependents: null };
      const week = body.downloads?.week;
      const users = await read(`packages?search=depends:hexpm:${encodeURIComponent(pkg.name)}`);
      return { found: true, created, weekly: Number.isInteger(week) ? week : null, monthly: null, dependents: Array.isArray(users) ? users.length : null };
    },
  };
}

/**
 * Creates a deps.dev stats client for one system. deps.dev serves no downloads, so `weekly` and `monthly` stay null (ADR-0073).
 * @param {{ fetch?: typeof globalThis.fetch, url?: string, system: string }} options
 */
export function createDepsDevStatsClient({ fetch = globalThis.fetch, url = DEPSDEV_URL, system }) {
  const base = url.replace(/\/$/, '');
  const read = cached((target) => get(fetch, target, { json: true }));
  const pkgPath = (name) => `systems/${encodeURIComponent(system)}/packages/${encodeURIComponent(name)}`;

  return {
    source: 'deps.dev',
    covers: () => true,

    /**
     * Gives the first publish time and, for a young package, the dependents of one version.
     * @param {{ name: string, version: string }} pkg
     * @param {{ youngSince: number }} options
     * @returns {Promise<RegistryStats>}
     */
    async stats(pkg, { youngSince }) {
      const none = { found: false, created: null, weekly: null, monthly: null, dependents: null };
      if (!pkg.name || pkg.name.length > 256 || !pkg.version || pkg.version.length > 128) return none;
      const body = await read(`${base}/v3/${pkgPath(pkg.name)}`);
      const times = (Array.isArray(body?.versions) ? body.versions : []).map((v) => Date.parse(v?.publishedAt ?? '')).filter(Number.isFinite);
      if (times.length === 0) return none;
      const created = Math.min(...times);
      if (created < youngSince) return { found: true, created, weekly: null, monthly: null, dependents: null };
      const users = await read(`${base}/v3alpha/${pkgPath(pkg.name)}/versions/${encodeURIComponent(pkg.version)}:dependents`);
      const count = users?.dependentCount;
      return { found: true, created, weekly: null, monthly: null, dependents: Number.isInteger(count) ? count : null };
    },
  };
}

/**
 * Gives the GitHub owner and repo of a `github.com/{owner}/{repo}[/...]` name, or null.
 * @param {string} name
 * @returns {[string, string] | null}
 */
function githubRepo(name) {
  const [host, owner, repo] = String(name).split('/');
  if (host !== 'github.com' || !GITHUB_PART.test(owner ?? '') || !GITHUB_PART.test(repo ?? '') || [owner, repo].some((part) => /^\.+$/.test(part))) return null;
  return [owner, repo.replace(/\.git$/, '')];
}

/** @param {unknown} value */
const countOrNull = (value) => (Number.isInteger(value) && /** @type {number} */ (value) >= 0 ? /** @type {number} */ (value) : null);

/**
 * Creates the Go stats client: deps.dev publish times, then deps.dev repo stars and forks for a young module (ADR-0076).
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createGoStatsClient({ fetch = globalThis.fetch, url = DEPSDEV_URL } = {}) {
  const base = url.replace(/\/$/, '');
  const read = cached((target) => get(fetch, target, { json: true }));

  return {
    source: 'deps.dev',
    covers: () => true,

    /**
     * Gives the first publish time and, for a young module on GitHub, its repo stars and forks.
     * @param {{ name: string }} pkg
     * @param {{ youngSince: number }} options
     * @returns {Promise<RegistryStats>}
     */
    async stats(pkg, { youngSince }) {
      const none = { found: false, created: null, weekly: null, monthly: null, dependents: null, stars: null, forks: null };
      if (!pkg.name || pkg.name.length > 256) return none;
      const body = await read(`${base}/v3/systems/go/packages/${encodeURIComponent(pkg.name)}`);
      const times = (Array.isArray(body?.versions) ? body.versions : []).map((v) => Date.parse(v?.publishedAt ?? '')).filter(Number.isFinite);
      if (times.length === 0) return none;
      const created = Math.min(...times);
      const repo = githubRepo(pkg.name);
      if (created < youngSince || !repo) return { ...none, found: true, created };
      const project = await read(`${base}/v3/projects/${encodeURIComponent(`github.com/${repo.join('/')}`)}`);
      return { ...none, found: true, created, stars: countOrNull(project?.starsCount), forks: countOrNull(project?.forksCount) };
    },
  };
}

/**
 * Creates the Swift stats client: the creation time, stars, and forks of each GitHub repo (ADR-0076).
 * After a thrown GitHub read it reads deps.dev, and the earliest Go publish time stands in for the creation (ADR-0089).
 * The token goes only to the GitHub API base.
 * @param {{ fetch?: typeof globalThis.fetch, apiBase?: string, token?: string, depsDevUrl?: string }} [options]
 */
export function createSwiftStatsClient({ fetch = globalThis.fetch, apiBase = GITHUB_API_URL, token, depsDevUrl = DEPSDEV_URL } = {}) {
  const base = apiBase.replace(/\/$/, '');
  /** @type {Record<string, string>} */
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': USER_AGENT };
  if (token) headers.Authorization = `Bearer ${token}`;
  const read = cached((path) => get(fetch, `${base}/repos/${path}`, { json: true, headers, redirect: 'same-origin' }));
  const depsBase = depsDevUrl.replace(/\/$/, '');
  const readDeps = cached((target) => get(fetch, target, { json: true }));

  /**
   * Gives deps.dev stats for a repo, or null when deps.dev has no publish time.
   * @param {string} name
   */
  async function depsDevStats(name) {
    const body = await readDeps(`${depsBase}/v3/systems/go/packages/${encodeURIComponent(name)}`);
    const times = (Array.isArray(body?.versions) ? body.versions : []).map((v) => Date.parse(v?.publishedAt ?? '')).filter(Number.isFinite);
    if (times.length === 0) return null;
    const project = await readDeps(`${depsBase}/v3/projects/${encodeURIComponent(name)}`);
    return { created: Math.min(...times), stars: countOrNull(project?.starsCount), forks: countOrNull(project?.forksCount) };
  }

  return {
    source: 'GitHub',
    covers: () => true,

    /**
     * Gives the creation time, stars, and forks of the package's GitHub repo.
     * @param {{ name: string }} pkg
     * @returns {Promise<RegistryStats>}
     */
    async stats(pkg) {
      const none = { found: false, created: null, weekly: null, monthly: null, dependents: null, stars: null, forks: null };
      const repo = githubRepo(pkg.name);
      if (!repo) return none;
      let body;
      try {
        body = await read(repo.map(encodeURIComponent).join('/'));
      } catch (error) {
        const fallback = await depsDevStats(`github.com/${repo.join('/')}`).catch(() => null);
        if (!fallback) throw error;
        return { ...none, found: true, ...fallback };
      }
      const created = Date.parse(body?.created_at ?? '');
      if (body === null || !Number.isFinite(created)) return none;
      return { ...none, found: true, created, stars: countOrNull(body.stargazers_count), forks: countOrNull(body.forks_count) };
    },
  };
}

/**
 * Creates the PyPI stats client: deps.dev age and dependents, plus pypistats.org downloads for a young package (ADR-0077).
 * A failed or missing pypistats read leaves both counts null, so the no-dependents rule still applies.
 * @param {{ fetch?: typeof globalThis.fetch, depsDevUrl?: string, url?: string }} [options]
 */
export function createPypiStatsClient({ fetch = globalThis.fetch, depsDevUrl, url = PYPI_STATS_URL } = {}) {
  const depsDev = createDepsDevStatsClient({ fetch, url: depsDevUrl, system: 'pypi' });
  const base = url.replace(/\/$/, '');
  const read = cached((name) => get(fetch, `${base}/api/packages/${encodeURIComponent(name)}/recent`, { json: true }));

  return {
    source: depsDev.source,
    covers: depsDev.covers,

    /**
     * Gives the deps.dev stats and, for a young package, its recent downloads.
     * @param {{ name: string, version: string }} pkg
     * @param {{ youngSince: number }} options
     * @returns {Promise<RegistryStats>}
     */
    async stats(pkg, options) {
      const result = await depsDev.stats(pkg, options);
      if (!result.found || result.created === null || result.created < options.youngSince || !PYPI_NAME.test(pkg.name)) return result;
      const body = await read(pkg.name.toLowerCase()).catch(() => null);
      const week = body?.data?.last_week;
      const month = body?.data?.last_month;
      if (!Number.isInteger(week) || !Number.isInteger(month)) return result;
      return { ...result, weekly: week, monthly: month };
    },
  };
}

/**
 * Creates the registry-data clients by ecosystem.
 * @param {{ fetch: typeof globalThis.fetch, github?: { fetch?: typeof globalThis.fetch, apiBase?: string, token?: string }, cratesIndexUrl?: string, cratesApiUrl?: string, rubyGemsUrl?: string, packagistRepoUrl?: string, packagistUrl?: string, nugetUrl?: string, pubUrl?: string, hexUrl?: string, depsDevUrl?: string, pypiStatsUrl?: string }} options
 * @returns {Map<string, any>}
 */
export function registryDataClients({ fetch, github, cratesIndexUrl, cratesApiUrl, rubyGemsUrl, packagistRepoUrl, packagistUrl, nugetUrl, pubUrl, hexUrl, depsDevUrl, pypiStatsUrl }) {
  const depsDev = (system) => createDepsDevStatsClient({ fetch, url: depsDevUrl, system });
  return new Map([
    ['cargo', createCratesDataClient({ fetch, indexUrl: cratesIndexUrl, apiUrl: cratesApiUrl })],
    ['gem', createRubyGemsDataClient({ fetch, url: rubyGemsUrl })],
    ['composer', createPackagistDataClient({ fetch, repoUrl: packagistRepoUrl, url: packagistUrl })],
    ['nuget', createNuGetDataClient({ fetch, url: nugetUrl })],
    ['pypi', createPypiStatsClient({ fetch, depsDevUrl, url: pypiStatsUrl })],
    ['maven', depsDev('maven')],
    ['pub', createPubDataClient({ fetch, url: pubUrl })],
    ['hex', createHexDataClient({ fetch, url: hexUrl })],
    ['go', createGoStatsClient({ fetch, url: depsDevUrl })],
    ['swift', createSwiftStatsClient({ fetch: github?.fetch ?? fetch, apiBase: github?.apiBase, token: github?.token, depsDevUrl })],
  ]);
}

/**
 * Creates the Maven Central client for the registry-identity check (ADR-0075).
 * It reads the `.jar.sha1` checksum file of one version and gives it as an SRI `sha1-` token.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createMavenCentralDataClient({ fetch = globalThis.fetch, url = MAVEN_CENTRAL_URL } = {}) {
  const base = url.replace(/\/$/, '');
  const read = cached((path) => get(fetch, `${base}/${path}`, { json: false }));

  return {
    source: 'Maven Central',
    // Maven Central serves SHA-1 for every jar, so a record with no SHA-1 gets no read.
    algorithms: ['sha1'],
    /** @param {{ resolved?: string | null }} pkg */
    covers: (pkg) => !pkg.resolved,

    /**
     * Gives the SHA-1 of one version's jar from its Maven Central checksum file.
     * @param {{ name: string, version: string }} pkg
     */
    async hashes(pkg) {
      const [group, artifact, ...rest] = pkg.name.split(':');
      const parts = [...(group ?? '').split('.'), artifact ?? '', pkg.version];
      if (rest.length > 0 || !parts.every((part) => MAVEN_PART.test(part) && part !== '..' && part !== '.')) return { found: false, integrity: null };
      const body = await read(`${group.split('.').join('/')}/${artifact}/${pkg.version}/${artifact}-${pkg.version}.jar.sha1`);
      if (body === null) return { found: false, integrity: null };
      const match = SHA1_TOKEN.exec(String(body).trim());
      return { found: true, integrity: match ? `sha1-${Buffer.from(match[1], 'hex').toString('base64')}` : null };
    },
  };
}

/**
 * Creates the registry-identity clients by ecosystem. Maven reads Maven Central, and the rest share the registry-data clients.
 * @param {Parameters<typeof registryDataClients>[0] & { mavenCentralUrl?: string, data?: Map<string, any> }} options
 * @returns {Map<string, any>}
 */
export function identityDataClients({ data, mavenCentralUrl, ...options }) {
  const clients = new Map(data ?? registryDataClients(options));
  clients.set('maven', createMavenCentralDataClient({ fetch: options.fetch, url: mavenCentralUrl }));
  return clients;
}
