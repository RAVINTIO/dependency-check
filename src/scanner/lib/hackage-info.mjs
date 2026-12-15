// Reads the licence, GitHub link, and deprecated versions of one Haskell package from Hackage (ADR-0069).

import { discardBody, readJson, readText } from './body.mjs';

/** The Hackage base URL. */
export const HACKAGE_URL = 'https://hackage.haskell.org';
/** The time limit of one read, in milliseconds. */
export const TIMEOUT_MS = 30000;
/** The largest Hackage body the client reads, in bytes. */
export const MAX_HACKAGE_BYTES = 512 * 1024;
/** The reason a deprecated version gives. */
export const DEPRECATED_REASON = 'version deprecated on Hackage';

const NAME = /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/;
const VERSION = /^[0-9]+(?:\.[0-9]+)*$/;
const GITHUB = /https?:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/;
const GIT_SUFFIX = /\.git$/;
const NOT_FOUND = Object.freeze({ found: false, license: null, homepage: null, yanked: false });

/** Cabal licence names and their SPDX ids. */
const CABAL_LICENCES = new Map([
  ['BSD2', 'BSD-2-Clause'],
  ['BSD3', 'BSD-3-Clause'],
  ['BSD4', 'BSD-4-Clause'],
  ['GPL', 'GPL-2.0-or-later'],
  ['GPL-2', 'GPL-2.0-only'],
  ['GPL-3', 'GPL-3.0-only'],
  ['LGPL', 'LGPL-2.0-or-later'],
  ['LGPL-2', 'LGPL-2.0-only'],
  ['LGPL-2.1', 'LGPL-2.1-only'],
  ['LGPL-3', 'LGPL-3.0-only'],
  ['AGPL-3', 'AGPL-3.0-only'],
  ['MPL-2.0', 'MPL-2.0'],
  ['Apache-2.0', 'Apache-2.0'],
  ['ISC', 'ISC'],
  ['MIT', 'MIT'],
]);

/**
 * Maps a Cabal licence name, such as `BSD3`, to its SPDX id. Other text, such as an SPDX expression, stays as written.
 * @param {unknown} text
 * @returns {string | null}
 */
export function cabalLicence(text) {
  if (typeof text !== 'string' || text.trim() === '') return null;
  const value = text.trim();
  return CABAL_LICENCES.get(value) ?? value;
}

/**
 * Reads the top-level fields of a cabal file. Field names ignore case. A more indented line continues its field.
 * @param {string} text
 * @returns {Map<string, string>}
 */
export function parseCabal(text) {
  /** @type {Map<string, string>} */
  const fields = new Map();
  let last = null;
  for (const line of text.split(/\r?\n/)) {
    if (/^\s+\S/.test(line) && last) {
      fields.set(last, `${fields.get(last)} ${line.trim()}`.trim());
      continue;
    }
    last = null;
    const match = /^([A-Za-z][A-Za-z0-9-]*)\s*:(.*)$/.exec(line);
    if (!match) continue;
    last = match[1].toLowerCase();
    if (!fields.has(last)) fields.set(last, match[2].trim());
    else last = null;
  }
  return fields;
}

/**
 * Creates the Hackage release-data client.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createHackageInfoClient({ fetch = globalThis.fetch, url = HACKAGE_URL } = {}) {
  const base = url.replace(/\/$/, '');
  /** @type {Map<string, Promise<any>>} */
  const cache = new Map();

  /**
   * Reads one body. Gives 'missing' on a 404 and null on any other failure.
   * @param {string} path
   * @param {boolean} json
   */
  async function get(path, json) {
    try {
      const response = await fetch(`${base}/${path}`, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: json ? { accept: 'application/json' } : {},
      });
      if (response.status === 404) {
        await discardBody(response);
        return 'missing';
      }
      if (!response.ok) {
        await discardBody(response);
        return null;
      }
      return json ? await readJson(response, { maxBytes: MAX_HACKAGE_BYTES }) : await readText(response, { maxBytes: MAX_HACKAGE_BYTES });
    } catch {
      return null;
    }
  }

  /**
   * @param {string} path
   * @param {boolean} json
   */
  function cached(path, json) {
    let pending = cache.get(path);
    if (!pending) {
      pending = get(path, json);
      cache.set(path, pending);
    }
    return pending;
  }

  return {
    source: 'Hackage',
    yankedReason: DEPRECATED_REASON,
    mapLicence: cabalLicence,

    /**
     * Gives the release data of one package version, or null when the cabal read fails.
     * @param {{ name: string, version: string, resolved?: string | null }} pkg
     */
    async info(pkg) {
      if (pkg.resolved) return NOT_FOUND;
      if (!NAME.test(pkg.name) || !VERSION.test(pkg.version)) return NOT_FOUND;
      const text = await cached(`package/${pkg.name}-${pkg.version}/${pkg.name}.cabal`, false);
      if (text === null) return null;
      if (text === 'missing') return NOT_FOUND;
      const fields = parseCabal(text);
      const links = `${fields.get('homepage') ?? ''} ${fields.get('bug-reports') ?? ''}`;
      const home = GITHUB.exec(links);
      const versions = await cached(`package/${pkg.name}/preferred`, true);
      const deprecated = versions && typeof versions === 'object' && Array.isArray(versions['deprecated-version']) ? versions['deprecated-version'] : [];
      return {
        found: true,
        license: cabalLicence(fields.get('license')),
        homepage: home ? home[0].replace(/^http:/, 'https:').replace(GIT_SUFFIX, '') : null,
        yanked: deprecated.includes(pkg.version),
      };
    },
  };
}
