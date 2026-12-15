// Reads the licences and source repo of one gem version from the RubyGems API (ADR-0056).
// It sends no credentials, asks only for gems from rubygems.org, checks each name and version, and keeps a cache for one run.
// It returns the release-data shape of `pypi-info.mjs`. A 404 marks the version yanked or removed.

import { discardBody, readJson } from './body.mjs';
import { cleanLicence } from './licence.mjs';

export const RUBYGEMS_URL = 'https://rubygems.org';
export const TIMEOUT_MS = 30000;
/** The largest version body the client reads, in bytes. */
export const MAX_GEM_BYTES = 1_000_000;
/** The reason the maintenance check gives for a version RubyGems no longer serves. */
export const YANKED_GEM_REASON = 'version yanked or removed from RubyGems';

const NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const VERSION = /^[A-Za-z0-9][A-Za-z0-9.-]*$/;
const RUBYGEMS_SOURCE = /^https?:\/\/rubygems\.org\/?$/i;
const GITHUB = /^https:\/\/github\.com\/[^/\s]+\/[^/\s#?]+/i;
const NOT_FOUND = Object.freeze({ found: false, license: null, homepage: null, yanked: false });
const GONE = Object.freeze({ found: false, license: null, homepage: null, yanked: true });

/** @typedef {import('./pypi-info.mjs').PypiInfo} ReleaseInfo */

/**
 * Joins the licences of a gem version with `OR`, as a gemspec list offers a choice. Returns null when it lists none.
 * @param {unknown} licenses
 */
export function gemLicence(licenses) {
  const list = (Array.isArray(licenses) ? licenses : []).map(cleanLicence).filter((l) => l !== null);
  if (list.length === 0) return null;
  return list.length === 1 ? list[0] : list.map((l) => (/\s/.test(l) ? `(${l})` : l)).join(' OR ');
}

/**
 * Returns the first GitHub repo URL among the source code and home page URIs, or null.
 * @param {Record<string, any>} data
 */
function githubHome(data) {
  for (const value of [data.source_code_uri, data.homepage_uri]) {
    const match = typeof value === 'string' ? GITHUB.exec(value) : null;
    if (match) return match[0].replace(/\.git$/i, '');
  }
  return null;
}

/**
 * Creates a RubyGems client. `info` returns null when the read fails.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createRubyGemsInfoClient({ fetch = globalThis.fetch, url = RUBYGEMS_URL } = {}) {
  const base = `${url.replace(/\/$/, '')}/api/v2/rubygems`;
  /** @type {Map<string, Promise<ReleaseInfo | null>>} */
  const cache = new Map();

  /** @param {string} name @param {string} version @returns {Promise<ReleaseInfo | null>} */
  async function read(name, version) {
    try {
      const response = await fetch(`${base}/${encodeURIComponent(name)}/versions/${encodeURIComponent(version)}.json`, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.status === 404) {
        await discardBody(response);
        return GONE;
      }
      if (!response.ok) {
        await discardBody(response);
        return null;
      }
      const body = await readJson(response, { maxBytes: MAX_GEM_BYTES });
      const data = body && typeof body === 'object' ? body : {};
      return { found: true, license: gemLicence(data.licenses), homepage: githubHome(data), yanked: data.yanked === true };
    } catch {
      return null;
    }
  }

  return {
    source: 'rubygems',
    yankedReason: YANKED_GEM_REASON,

    /**
     * @param {{ name: string, version: string, resolved?: string | null }} pkg
     * @returns {Promise<ReleaseInfo | null>}
     */
    info(pkg) {
      // A gem from a git repo, a path, or a private server never reaches rubygems.org.
      if (typeof pkg.resolved === 'string' && !RUBYGEMS_SOURCE.test(pkg.resolved)) return Promise.resolve(NOT_FOUND);
      if (!NAME.test(pkg.name) || !VERSION.test(pkg.version) || pkg.name.includes('..') || pkg.version.includes('..')) {
        return Promise.resolve(null);
      }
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
