// Reads the licences, GitHub link, and retired versions of one Hex package from hex.pm (ADR-0062).
// It sends no credentials, checks each name and version before any request, and keeps a cache for one run.

import { GONE, cached, getBody } from './http-get.mjs';
import { cleanLicence } from './licence.mjs';

export const HEX_URL = 'https://hex.pm/api/packages';
export { TIMEOUT_MS } from './http-get.mjs';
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
  /** @type {string[]} */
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

  /**
   * Reads one package. Gives 'missing' on a 404 and null on any other failure.
   * @param {string} name
   */
  const read = cached(async (name) => {
    try {
      const body = await getBody(fetch, `${base}/${encodeURIComponent(name)}`, { json: true, maxBytes: MAX_HEX_BYTES });
      if (body === GONE) return 'missing';
      return isMap(body) ? body : null;
    } catch {
      return null;
    }
  });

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
      const doc = await read(pkg.name);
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
