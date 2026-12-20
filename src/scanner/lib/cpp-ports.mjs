// Reads the licence and homepage of a ConanCenter recipe or a vcpkg port (ADR-0045).
// It sends no credentials, checks each name before any request, and keeps a cache for one run.

import { discardBody, readText } from './body.mjs';
import { CONAN, VCPKG } from './ecosystems.mjs';
import { CPP_NAME } from './cpp-manifests.mjs';

export const RAW_URL = 'https://raw.githubusercontent.com';
export const TIMEOUT_MS = 30000;
/** The largest recipe or port body the client reads, in bytes. */
export const MAX_PORT_BYTES = 1_000_000;

const CONAN_INDEX = 'conan-io/conan-center-index/master/recipes';
const VCPKG_PORTS = 'microsoft/vcpkg/master/ports';
const FOLDER = /^[A-Za-z0-9._-]+$/;
const NOT_FOUND = Object.freeze({ found: false, license: null, homepage: null });

/**
 * @typedef {object} PortInfo
 * @property {boolean} found True when the recipe or port exists.
 * @property {string | null} license The declared licence expression.
 * @property {string | null} homepage The declared homepage URL.
 */

/**
 * Reads a ConanCenter recipe's licence field, which may hold one string or a tuple of strings.
 * @param {string} text
 */
function recipeLicence(text) {
  const match = /^\s+license\s*=\s*(.+)$/m.exec(text);
  if (!match) return null;
  const parts = [...match[1].matchAll(/"([^"]+)"|'([^']+)'/g)].map((m) => (m[1] ?? m[2]).trim()).filter(Boolean);
  if (parts.length === 0) return null;
  return parts.length === 1 ? parts[0] : parts.map((p) => (/\s/.test(p) ? `(${p})` : p)).join(' AND ');
}

/**
 * Picks the recipe folder for a version from `config.yml`, or the first folder when the version is absent.
 * @param {string} text @param {string} version
 */
function recipeFolder(text, version) {
  /** @type {Map<string, string>} */
  const folders = new Map();
  let current = null;
  for (const line of text.split(/\r?\n/)) {
    const key = /^ {2}["']?([^"':]+)["']?:\s*$/.exec(line);
    if (key) current = key[1];
    const folder = /^ {4}folder:\s*["']?([^"'\s]+)["']?\s*$/.exec(line);
    if (folder && current !== null && !folders.has(current)) folders.set(current, folder[1]);
  }
  const picked = folders.get(version) ?? folders.values().next().value ?? null;
  return picked !== null && FOLDER.test(picked) && picked !== '..' ? picked : null;
}

/**
 * Creates a port client.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createCppPortsClient({ fetch = globalThis.fetch, url = RAW_URL } = {}) {
  const base = url.replace(/\/$/, '');
  /** @type {Map<string, Promise<string | null>>} */
  const cache = new Map();

  /** @param {string} path @returns {Promise<string | null>} */
  function get(path) {
    let pending = cache.get(path);
    if (!pending) {
      pending = (async () => {
        try {
          const response = await fetch(`${base}/${path}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
          if (!response.ok) {
            await discardBody(response);
            return null;
          }
          return await readText(response, { maxBytes: MAX_PORT_BYTES });
        } catch {
          return null;
        }
      })();
      cache.set(path, pending);
    }
    return pending;
  }

  /**
   * Looks up the recipe or port of one C++ package.
   * @param {{ name: string, version: string, ecosystem?: string }} pkg
   * @returns {Promise<PortInfo>}
   */
  async function port(pkg) {
    if (typeof pkg.name !== 'string' || !CPP_NAME.test(pkg.name)) return NOT_FOUND;
    if (pkg.ecosystem === VCPKG) {
      const text = await get(`${VCPKG_PORTS}/${encodeURIComponent(pkg.name)}/vcpkg.json`);
      if (text === null) return NOT_FOUND;
      try {
        const doc = JSON.parse(text);
        const license = typeof doc?.license === 'string' && doc.license.trim() !== '' ? doc.license.trim() : null;
        const homepage = typeof doc?.homepage === 'string' ? doc.homepage : null;
        return { found: true, license, homepage };
      } catch {
        return NOT_FOUND;
      }
    }
    if (pkg.ecosystem === CONAN) {
      const config = await get(`${CONAN_INDEX}/${encodeURIComponent(pkg.name)}/config.yml`);
      const folder = config === null ? null : recipeFolder(config, pkg.version);
      if (folder === null) return NOT_FOUND;
      const recipe = await get(`${CONAN_INDEX}/${encodeURIComponent(pkg.name)}/${encodeURIComponent(folder)}/conanfile.py`);
      if (recipe === null) return NOT_FOUND;
      const homepage = /^\s+homepage\s*=\s*["']([^"']+)["']/m.exec(recipe)?.[1] ?? null;
      return { found: true, license: recipeLicence(recipe), homepage };
    }
    return NOT_FOUND;
  }

  return { port };
}
