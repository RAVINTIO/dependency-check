// The Packagist registry-data client (ADR-0071).

import { cached } from '../http-get.mjs';
import { PACKAGIST_REPO_URL, PACKAGIST_URL, COMPOSER_NAME, get } from './shared.mjs';

/** @typedef {import('./shared.mjs').RegistryStats} RegistryStats */

/**
 * Expands the minified Packagist `p2` version list, where each version repeats only the keys that change.
 * @param {unknown} list
 * @returns {Record<string, any>[]}
 */
export function expandPackagistVersions(list) {
  /** @type {Record<string, any>[]} */
  const out = [];
  /** @type {Record<string, unknown>} */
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
