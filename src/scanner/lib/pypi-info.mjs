// Reads the licence, project URL, and yanked flag of one PyPI release (ADR-0053).
// It sends no credentials, checks each name and version before any request, and keeps a cache for one run.

import { discardBody, readJson } from './body.mjs';
import { cleanLicence, parseLicence } from './licence.mjs';

export const PYPI_URL = 'https://pypi.org/pypi';
export const TIMEOUT_MS = 30000;
/** The largest release body the client reads, in bytes. */
export const MAX_INFO_BYTES = 5_000_000;

/** The reason the maintenance check gives for a yanked release. */
export const YANKED_REASON = 'version yanked on PyPI';

const NAME = /^[A-Za-z0-9]([A-Za-z0-9._-]*[A-Za-z0-9])?$/;
const VERSION = /^[A-Za-z0-9.!+_-]+$/;
const GITHUB = /^https:\/\/github\.com\/[^/\s]+\/[^/\s#?]+/i;
const NOT_FOUND = Object.freeze({ found: false, license: null, homepage: null, yanked: false });

/** Each licence classifier the client maps, by its last segment. */
const CLASSIFIERS = new Map([
  ['MIT License', 'MIT'],
  ['Apache Software License', 'Apache-2.0'],
  ['BSD License', 'BSD-3-Clause'],
  ['ISC License (ISCL)', 'ISC'],
  ['Mozilla Public License 2.0 (MPL 2.0)', 'MPL-2.0'],
  ['Python Software Foundation License', 'PSF-2.0'],
  ['GNU General Public License v2 (GPLv2)', 'GPL-2.0'],
  ['GNU General Public License v3 (GPLv3)', 'GPL-3.0'],
  ['GNU Lesser General Public License v3 (LGPLv3)', 'LGPL-3.0'],
  ['GNU Affero General Public License v3', 'AGPL-3.0'],
  ['The Unlicense (Unlicense)', 'Unlicense'],
  ['Eclipse Public License 2.0 (EPL-2.0)', 'EPL-2.0'],
]);

/**
 * @typedef {object} PypiInfo
 * @property {boolean} found True when PyPI holds the release.
 * @property {string | null} license The licence expression the release declares.
 * @property {string | null} homepage A GitHub project URL, if the release names one.
 * @property {boolean} yanked True when the maintainer yanked the release.
 */

/**
 * Returns the licence of a PyPI `info` object: the expression, then a parsable id, then classifiers, then raw text.
 * @param {Record<string, any>} info
 * @returns {string | null}
 */
export function pypiLicence(info) {
  const expression = cleanLicence(info.license_expression);
  if (expression) return expression;
  const raw = typeof info.license === 'string' ? info.license.trim() : '';
  const own = cleanLicence(raw);
  if (own && parseLicence(own)) return own;
  /** @type {string[]} */
  const mapped = [];
  for (const item of Array.isArray(info.classifiers) ? info.classifiers : []) {
    if (typeof item !== 'string' || !item.startsWith('License ::')) continue;
    const id = CLASSIFIERS.get(item.split(' :: ').at(-1) ?? '');
    if (id && !mapped.includes(id)) mapped.push(id);
  }
  if (mapped.length) return mapped.join(' OR ');
  if (raw === '') return null;
  // A whole licence text stays unparsed. Its first line keeps the warn.
  return own ?? cleanLicence(raw.split(/\r?\n/)[0].slice(0, 256));
}

/**
 * Returns the first GitHub URL among the project URLs and the home page, or null.
 * @param {Record<string, any>} info
 */
function githubHome(info) {
  const urls = info.project_urls && typeof info.project_urls === 'object' ? Object.values(info.project_urls) : [];
  for (const value of [...urls, info.home_page]) {
    const match = typeof value === 'string' ? GITHUB.exec(value) : null;
    if (match) return match[0].replace(/\.git$/i, '');
  }
  return null;
}

/**
 * Creates a PyPI client. `info` returns null when the read fails.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createPypiInfoClient({ fetch = globalThis.fetch, url = PYPI_URL } = {}) {
  const base = url.replace(/\/$/, '');
  /** @type {Map<string, Promise<PypiInfo | null>>} */
  const cache = new Map();

  /** @param {string} name @param {string} version @returns {Promise<PypiInfo | null>} */
  async function read(name, version) {
    try {
      const response = await fetch(`${base}/${encodeURIComponent(name)}/${encodeURIComponent(version)}/json`, {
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
      const body = await readJson(response, { maxBytes: MAX_INFO_BYTES });
      const info = body && typeof body.info === 'object' && body.info ? body.info : {};
      return { found: true, license: pypiLicence(info), homepage: githubHome(info), yanked: info.yanked === true };
    } catch {
      return null;
    }
  }

  return {
    source: 'pypi',
    yankedReason: YANKED_REASON,

    /**
     * @param {{ name: string, version: string }} pkg
     * @returns {Promise<PypiInfo | null>}
     */
    info(pkg) {
      if (!NAME.test(pkg.name) || !VERSION.test(pkg.version) || pkg.version.includes('..')) return Promise.resolve(null);
      const key = `${pkg.name.toLowerCase()}@${pkg.version}`;
      let pending = cache.get(key);
      if (!pending) {
        pending = read(pkg.name, pkg.version);
        cache.set(key, pending);
      }
      return pending;
    },
  };
}

/** The largest project body the project client reads, in bytes. Large projects list thousands of files. */
export const MAX_PROJECT_BYTES = 32_000_000;

/**
 * Gives the PEP 503 normal form of a project name: lowercase, with each run of `.`, `_`, and `-` as one `-`.
 * @param {string} name
 */
export const normaliseName = (name) => name.toLowerCase().replace(/[-_.]+/g, '-');

/**
 * Creates the PyPI project client of the registry-identity check (ADR-0087).
 * `project` reads `/pypi/{name}/json` once per normalised name per run. It gives `{ found: false }` on 404.
 * It rejects with an Error whose message holds no URL on any other failure.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createPypiProjectClient({ fetch = globalThis.fetch, url = PYPI_URL } = {}) {
  const base = url.replace(/\/$/, '');
  /** @type {Map<string, Promise<{ found: false } | { found: true, releases: Record<string, any> }>>} */
  const cache = new Map();

  /** @param {string} name */
  async function read(name) {
    let response;
    try {
      response = await fetch(`${base}/${encodeURIComponent(name)}/json`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch (error) {
      throw new Error(String(/** @type {any} */ (error)?.message ?? error));
    }
    if (response.status === 404) {
      await discardBody(response);
      return /** @type {const} */ ({ found: false });
    }
    if (!response.ok) {
      await discardBody(response);
      throw new Error(`PyPI answered ${response.status}`);
    }
    const body = await readJson(response, { maxBytes: MAX_PROJECT_BYTES });
    const releases = body && typeof body.releases === 'object' && body.releases && !Array.isArray(body.releases) ? body.releases : {};
    return /** @type {const} */ ({ found: true, releases });
  }

  return {
    /**
     * @param {string} name
     */
    project(name) {
      if (!NAME.test(name)) return Promise.reject(new Error('not a valid PyPI name'));
      const key = normaliseName(name);
      let pending = cache.get(key);
      if (!pending) {
        pending = read(key);
        cache.set(key, pending);
      }
      return pending;
    },
  };
}
