// Reads the licence tags, repo URL, and discontinued or retracted state of one Dart package from pub.dev (ADR-0061).
// It sends no credentials, checks each name and version before any request, and keeps a cache for one run.

import { discardBody, readJson } from './body.mjs';
import { cleanLicence } from './licence.mjs';

export const PUB_URL = 'https://pub.dev/api/packages';
export const TIMEOUT_MS = 30000;
/** The largest pub.dev body the client reads, in bytes. */
export const MAX_PUB_BYTES = 10_000_000;

/** The reason the maintenance check gives for a discontinued package or a retracted version. */
export const RETRACTED_REASON = 'package discontinued or version retracted on pub.dev';

const NAME = /^[a-z0-9_]+$/;
const VERSION = /^[A-Za-z0-9.+-]+$/;
const GITHUB = /^https:\/\/github\.com\/[^/\s]+\/[^/\s#?]+/i;
const GIT_SUFFIX = /\.git$/i;
/** Score tags that class a licence and name none. */
const CLASS_TAGS = new Set(['fsf-libre', 'osi-approved', 'unknown']);
const NOT_FOUND = Object.freeze({ found: false, license: null, homepage: null, yanked: false });

/**
 * Joins the `license:` score tags that name a licence with `AND`, or returns null.
 * @param {unknown} tags
 * @returns {string | null}
 */
export function pubLicence(tags) {
  const ids = [];
  for (const tag of Array.isArray(tags) ? tags : []) {
    if (typeof tag !== 'string' || !tag.startsWith('license:')) continue;
    const id = cleanLicence(tag.slice('license:'.length));
    if (id && !CLASS_TAGS.has(id) && !ids.includes(id)) ids.push(id);
  }
  return ids.length ? ids.join(' AND ') : null;
}

/**
 * Takes the first GitHub repo URL from a pubspec, or null.
 * @param {any} pubspec
 */
function githubHome(pubspec) {
  for (const value of [pubspec?.repository, pubspec?.homepage]) {
    const match = typeof value === 'string' ? GITHUB.exec(value) : null;
    if (match) return match[0].replace(GIT_SUFFIX, '');
  }
  return null;
}

/**
 * Creates the pub.dev release-data client.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createPubInfoClient({ fetch = globalThis.fetch, url = PUB_URL } = {}) {
  const base = url.replace(/\/$/, '');
  /** @type {Map<string, Promise<{ doc: any, tags: unknown } | 'missing' | null>>} */
  const cache = new Map();

  /**
   * Reads one JSON body. Gives 'missing' on a 404 and throws on any other failure.
   * @param {string} path
   */
  async function get(path) {
    const response = await fetch(`${base}/${path}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (response.status === 404) {
      await discardBody(response);
      return 'missing';
    }
    if (!response.ok) {
      await discardBody(response);
      throw new Error(`status ${response.status}`);
    }
    return readJson(response, { maxBytes: MAX_PUB_BYTES });
  }

  /** @param {string} name */
  async function read(name) {
    try {
      const doc = await get(encodeURIComponent(name));
      if (doc === 'missing') return 'missing';
      const score = await get(`${encodeURIComponent(name)}/score`);
      return { doc, tags: score === 'missing' ? [] : score?.tags };
    } catch {
      return null;
    }
  }

  return {
    source: 'pub.dev',
    yankedReason: RETRACTED_REASON,

    /**
     * Gives the release data of one package version, or null when a read fails.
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
      const data = await pending;
      if (data === null) return null;
      if (data === 'missing') return NOT_FOUND;
      const versions = Array.isArray(data.doc?.versions) ? data.doc.versions : [];
      const entry = versions.find((/** @type {any} */ v) => v?.version === pkg.version);
      if (!entry) return NOT_FOUND;
      return {
        found: true,
        license: pubLicence(data.tags),
        homepage: githubHome(entry.pubspec),
        yanked: data.doc.isDiscontinued === true || entry.retracted === true,
      };
    },
  };
}
