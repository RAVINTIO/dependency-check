// The deps.dev, Go, Swift, and PyPI stats clients (ADR-0073, ADR-0076, ADR-0077).

import { cached } from '../http-get.mjs';
import { DEPSDEV_URL, USER_AGENT, PYPI_STATS_URL, PYPI_NAME, GITHUB_PART, GITHUB_API_URL, get } from './shared.mjs';

/** @typedef {import('./shared.mjs').RegistryStats} RegistryStats */

/**
 * Creates a deps.dev stats client for one system. deps.dev serves no downloads, so `weekly` and `monthly` stay null (ADR-0073).
 * @param {{ fetch?: typeof globalThis.fetch, url?: string, system: string }} options
 */
export function createDepsDevStatsClient({ fetch = globalThis.fetch, url = DEPSDEV_URL, system }) {
  const base = url.replace(/\/$/, '');
  const read = cached((target) => get(fetch, target, { json: true }));
  const pkgPath = (/** @type {string} */ name) => `systems/${encodeURIComponent(system)}/packages/${encodeURIComponent(name)}`;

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
      const times = (Array.isArray(body?.versions) ? body.versions : []).map((/** @type {any} */ v) => Date.parse(v?.publishedAt ?? '')).filter(Number.isFinite);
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
      const times = (Array.isArray(body?.versions) ? body.versions : []).map((/** @type {any} */ v) => Date.parse(v?.publishedAt ?? '')).filter(Number.isFinite);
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
    const times = (Array.isArray(body?.versions) ? body.versions : []).map((/** @type {any} */ v) => Date.parse(v?.publishedAt ?? '')).filter(Number.isFinite);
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
