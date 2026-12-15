// Reads the licences, GitHub link, and retired versions of one Hex package from hex.pm (ADR-0062).
// It sends no credentials, checks each name and version before any request, and keeps a cache for one run.

import { discardBody, readJson } from './body.mjs';
import { cleanLicence } from './licence.mjs';

export const HEX_URL = 'https://hex.pm/api/packages';
export const TIMEOUT_MS = 30000;
/** The largest hex.pm body the client reads, in bytes. */
export const MAX_HEX_BYTES = 5_000_000;

/** The reason the maintenance check gives for a retired version. */
export const RETIRED_REASON = 'version retired on Hex';

const NAME = /^[a-z][a-z0-9_]*$/;
const VERSION = /^[A-Za-z0-9.+-]+$/;
const GITHUB = /^https:\/\/github\.com\/[^/\s]+\/[^/\s#?]+/i;
const GIT_SUFFIX = /\.git$/i;
const NOT_FOUND = Object.freeze({ found: false, license: null, homepage: null, yanked: false });

/** @param {unknown} value */
const isMap = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Joins the licences of a package with `AND`, or returns null.
 * @param {unknown} licenses
 * @returns {string | null}
 */
export function hexLicence(licenses) {
  const ids = [];
  for (const item of Array.isArray(licenses) ? licenses : []) {
    const id = cleanLicence(item);
    if (id && !ids.includes(id)) ids.push(id);
  }
  return ids.length ? ids.join(' AND ') : null;
}

/**
 * Takes the first GitHub repo URL from the package links, or null.
 * @param {unknown} links
 */
function githubHome(links) {
  for (const value of isMap(links) ? Object.values(/** @type {object} */ (links)) : []) {
    const match = typeof value === 'string' ? GITHUB.exec(value) : null;
    if (match) return match[0].replace(GIT_SUFFIX, '');
  }
  return null;
}

/**
 * Creates the hex.pm release-data client.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createHexInfoClient({ fetch = globalThis.fetch, url = HEX_URL } = {}) {
  const base = url.replace(/\/$/, '');
  /** @type {Map<string, Promise<any>>} */
  const cache = new Map();

  /**
   * Reads one package. Gives 'missing' on a 404 and null on any other failure.
   * @param {string} name
   */
  async function read(name) {
    try {
      const response = await fetch(`${base}/${encodeURIComponent(name)}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (response.status === 404) {
        await discardBody(response);
        return 'missing';
      }
      if (!response.ok) {
        await discardBody(response);
        return null;
      }
      const body = await readJson(response, { maxBytes: MAX_HEX_BYTES });
      return isMap(body) ? body : null;
    } catch {
      return null;
    }
  }

  return {
    source: 'hex.pm',
    yankedReason: RETIRED_REASON,

    /**
     * Gives the release data of one package version, or null when the read fails.
     * @param {{ name: string, version: string, resolved?: string | null }} pkg
     */
    async info(pkg) {
      if (pkg.resolved) return NOT_FOUND;
      if (!NAME.test(pkg.name) || !VERSION.test(pkg.version)) return null;
      let pending = cache.get(pkg.name);
      if (!pending) {
        pending = read(pkg.name);
        cache.set(pkg.name, pending);
      }
      const doc = await pending;
      if (doc === null) return null;
      if (doc === 'missing') return NOT_FOUND;
      const releases = Array.isArray(doc.releases) ? doc.releases : [];
      if (!releases.some((/** @type {any} */ r) => r?.version === pkg.version)) return NOT_FOUND;
      const meta = isMap(doc.meta) ? doc.meta : {};
      const retirements = isMap(doc.retirements) ? doc.retirements : {};
      return {
        found: true,
        license: hexLicence(meta.licenses),
        homepage: githubHome(meta.links),
        yanked: Object.hasOwn(retirements, pkg.version),
      };
    },
  };
}
