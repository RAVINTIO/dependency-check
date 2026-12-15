// Reads the licences, source repo, and deprecated flag of one package version from deps.dev (ADR-0054).
// It sends no credentials, checks each name and version before any request, and keeps a cache for one run.
// It returns the release-data shape of `pypi-info.mjs`, so the licence and maintenance checks take either.

import { discardBody, readJson } from './body.mjs';
import { cleanLicence } from './licence.mjs';
import { DEPSDEV_URL, MAX_DEPSDEV_BYTES, TIMEOUT_MS } from './depsdev.mjs';

/** The reason the maintenance check gives for a deprecated version. */
export const DEPRECATED_VERSION_REASON = 'version deprecated on its registry';

const NAME = /^[A-Za-z0-9][A-Za-z0-9._~/@:+-]*$/;
const VERSION = /^[A-Za-z0-9][A-Za-z0-9.+_-]*$/;
const GITHUB = /^https:\/\/github\.com\/[^/\s]+\/[^/\s#?]+/i;
const NOT_FOUND = Object.freeze({ found: false, license: null, homepage: null, yanked: false });
/** Names that stand for a toolchain, not a module. */
const SKIPPED = new Set(['stdlib', 'toolchain']);

/** @typedef {import('./pypi-info.mjs').PypiInfo} ReleaseInfo */

/**
 * Joins the deps.dev licences of a version with `AND`, or returns null when it lists none.
 * @param {unknown} licenses
 */
export function depsDevLicence(licenses) {
  const list = (Array.isArray(licenses) ? licenses : []).map(cleanLicence).filter((l) => l !== null);
  if (list.length === 0) return null;
  return list.length === 1 ? list[0] : list.map((l) => (/\s/.test(l) ? `(${l})` : l)).join(' AND ');
}

/**
 * Returns the GitHub `SOURCE_REPO` link of a version, or null.
 * @param {unknown} links
 */
function sourceRepo(links) {
  for (const link of Array.isArray(links) ? links : []) {
    if (link?.label !== 'SOURCE_REPO' || typeof link.url !== 'string') continue;
    const match = GITHUB.exec(link.url);
    if (match) return match[0].replace(/\.git$/i, '');
  }
  return null;
}

/**
 * Creates a deps.dev version client for one system. `info` returns null when the read fails.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string, system: string }} options
 */
export function createDepsDevVersionClient({ fetch = globalThis.fetch, url = DEPSDEV_URL, system }) {
  const base = `${url.replace(/\/$/, '')}/v3/systems/${encodeURIComponent(system)}/packages`;
  /** @type {Map<string, Promise<ReleaseInfo | null>>} */
  const cache = new Map();

  /** @param {string} name @param {string} version @returns {Promise<ReleaseInfo | null>} */
  async function read(name, version) {
    try {
      const response = await fetch(`${base}/${encodeURIComponent(name)}/versions/${encodeURIComponent(version)}`, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.status === 404) {
        await discardBody(response);
        return NOT_FOUND;
      }
      if (!response.ok) {
        await discardBody(response);
        return null;
      }
      const body = await readJson(response, { maxBytes: MAX_DEPSDEV_BYTES });
      const data = body && typeof body === 'object' ? body : {};
      return { found: true, license: depsDevLicence(data.licenses), homepage: sourceRepo(data.links), yanked: data.isDeprecated === true };
    } catch {
      return null;
    }
  }

  return {
    source: 'deps.dev',
    yankedReason: DEPRECATED_VERSION_REASON,

    /**
     * @param {{ name: string, version: string }} pkg
     * @returns {Promise<ReleaseInfo | null>}
     */
    info(pkg) {
      if (SKIPPED.has(pkg.name)) return Promise.resolve(NOT_FOUND);
      const bad = (text) => text.split('/').some((part) => part === '..' || part === '.');
      if (!NAME.test(pkg.name) || !VERSION.test(pkg.version) || bad(pkg.name) || pkg.version.includes('..')) return Promise.resolve(null);
      const key = `${pkg.name}@${pkg.version}`;
      let pending = cache.get(key);
      if (!pending) {
        pending = read(pkg.name, pkg.version);
        cache.set(key, pending);
      }
      return pending;
    },
  };
}
