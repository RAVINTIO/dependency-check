// Reads the abandoned flag and source repo of one PHP package from Packagist (ADR-0057).
// It sends no credentials, asks only for packages from public hosts, checks each name, and keeps a cache for one run.
// It returns the release-data shape of `pypi-info.mjs`. Packagist gives no licence in this shape.

import { discardBody, readJson } from './body.mjs';

export const PACKAGIST_URL = 'https://repo.packagist.org';
export const TIMEOUT_MS = 30000;
/** The largest package body the client reads, in bytes. */
export const MAX_PACKAGIST_BYTES = 5_000_000;
/** The reason the maintenance check gives for an abandoned package. */
export const ABANDONED_REASON = 'package abandoned on Packagist';

/** The Composer package name pattern, in lower case. */
const NAME = /^[a-z0-9]([_.-]?[a-z0-9]+)*\/[a-z0-9](([_.]|-{1,2})?[a-z0-9]+)*$/;
/** The hosts whose packages Packagist may list. A package from any other host stays local. */
const PUBLIC_HOSTS = new Set(['github.com', 'api.github.com', 'codeload.github.com', 'gitlab.com', 'bitbucket.org', 'repo.packagist.org']);
const GITHUB = /^https:\/\/github\.com\/[^/\s]+\/[^/\s#?]+/i;
const NOT_FOUND = Object.freeze({ found: false, license: null, homepage: null, yanked: false });

/** @typedef {import('./pypi-info.mjs').PypiInfo} ReleaseInfo */

/**
 * Tells whether a lockfile `resolved` value names a public host, or names none.
 * @param {unknown} resolved
 */
function isPublic(resolved) {
  if (typeof resolved !== 'string' || resolved === '') return true;
  try {
    return PUBLIC_HOSTS.has(new URL(resolved.replace(/^git\+/, '')).hostname.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * Creates a Packagist client. `info` returns null when the read fails.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createPackagistInfoClient({ fetch = globalThis.fetch, url = PACKAGIST_URL } = {}) {
  const base = `${url.replace(/\/$/, '')}/p2`;
  /** @type {Map<string, Promise<ReleaseInfo | null>>} */
  const cache = new Map();

  /** @param {string} name @returns {Promise<ReleaseInfo | null>} */
  async function read(name) {
    try {
      const [vendor, project] = name.split('/');
      const response = await fetch(`${base}/${encodeURIComponent(vendor)}/${encodeURIComponent(project)}.json`, {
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
      const body = await readJson(response, { maxBytes: MAX_PACKAGIST_BYTES });
      const versions = body?.packages?.[name];
      // The first entry is the newest and holds every field. Later entries hold only changed fields.
      const latest = Array.isArray(versions) && versions[0] && typeof versions[0] === 'object' ? versions[0] : {};
      const abandoned = latest.abandoned === true || (typeof latest.abandoned === 'string' && latest.abandoned !== '');
      const source = typeof latest.source?.url === 'string' ? GITHUB.exec(latest.source.url) : null;
      return { found: true, license: null, homepage: source ? source[0].replace(/\.git$/i, '') : null, yanked: abandoned };
    } catch {
      return null;
    }
  }

  return {
    source: 'packagist',
    yankedReason: ABANDONED_REASON,

    /**
     * @param {{ name: string, resolved?: string | null }} pkg
     * @returns {Promise<ReleaseInfo | null>}
     */
    info(pkg) {
      if (!isPublic(pkg.resolved)) return Promise.resolve(NOT_FOUND);
      if (!NAME.test(pkg.name)) return Promise.resolve(null);
      let pending = cache.get(pkg.name);
      if (!pending) {
        pending = read(pkg.name);
        cache.set(pkg.name, pending);
      }
      return pending;
    },
  };
}
