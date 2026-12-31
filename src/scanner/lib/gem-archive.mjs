// Reads young gems from rubygems.org in memory and lists their install signals (ADR-0107).
// It verifies each .gem against its RubyGems sha256, reads data.tar.gz inside it, and runs no Ruby.
import { createHash } from 'node:crypto';
import { downloadsAndRuns } from './content-signals.mjs';
import { MAX_TARBALL_BYTES, MAX_UNPACKED_BYTES, MAX_SCANNED_FILE_BYTES, TIMEOUT_MS, TarballError, gunzip, readBytes, walkTar } from './tarball.mjs';
import { discardBody } from './body.mjs';
import { GEM_NAME, SHA256, RUBYGEMS_URL } from './registry-data/shared.mjs';

/** A gem under this many days old counts as young, as for npm and PyPI. */
export const YOUNG_GEM_DAYS = 30;

const DAY_MS = 86_400_000;

/** The files that run at install or on every `gem` command. */
const INSTALL_FILE = /(?:^|\/)(?:extconf\.rb|rubygems_plugin\.rb)$/;

/** @typedef {{ installDownloadFiles: string[] }} GemSummary */

/**
 * Lists each `extconf.rb` and `rubygems_plugin.rb` in a `.gem` that downloads and runs code (REQ-187).
 * @param {Uint8Array} gem The `.gem` bytes: a plain tar that holds `data.tar.gz`.
 * @returns {GemSummary}
 */
export function summariseGem(gem) {
  /** @type {Uint8Array | null} */
  let data = null;
  walkTar(gem, (path, body) => {
    if (path === 'data.tar.gz') data = body;
  }, { keepTop: true });
  /** @type {string[]} */
  const hits = [];
  if (data !== null) {
    const bytes = /** @type {Uint8Array} */ (data);
    const tar = gunzip(Buffer.from(bytes.buffer, bytes.byteOffset, bytes.length), MAX_UNPACKED_BYTES);
    walkTar(tar, (path, body) => {
      if (!INSTALL_FILE.test(path) || body.length > MAX_SCANNED_FILE_BYTES) return;
      if (downloadsAndRuns(Buffer.from(body.buffer, body.byteOffset, body.length).toString('latin1'))) hits.push(path);
    }, { keepTop: true });
  }
  return { installDownloadFiles: [...new Set(hits)].sort() };
}

/**
 * Creates the gem reader, with a cache for one run.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string, now?: () => Date }} [options]
 */
export function createGemArchiveClient({ fetch = globalThis.fetch, url = RUBYGEMS_URL, now = () => new Date() } = {}) {
  const base = url.replace(/\/$/, '');
  /** @type {Map<string, Promise<any>>} */
  const cache = new Map();

  /**
   * Runs `read` once per key, and keeps its promise, a rejection included.
   * @template T
   * @param {string} key
   * @param {() => Promise<T>} read
   * @returns {Promise<T>}
   */
  function once(key, read) {
    const hit = cache.get(key);
    if (hit) return hit;
    const pending = read();
    pending.catch(() => {});
    cache.set(key, pending);
    return pending;
  }

  /** @param {string} target @param {string} what */
  async function get(target, what) {
    let response;
    try {
      response = await fetch(target, { method: 'GET', signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch (error) {
      throw new TarballError('network', `RubyGems ${what} request failed: ${error instanceof Error ? error.name : 'Error'}`);
    }
    if (!response.ok) {
      await discardBody(response);
      throw new TarballError('status', `RubyGems ${what} request failed with status ${response.status}`, response.status);
    }
    return readBytes(response, MAX_TARBALL_BYTES);
  }

  /** @param {string} name */
  const versions = (name) => once(`v:${name}`, async () => {
    const list = JSON.parse((await get(`${base}/api/v1/versions/${encodeURIComponent(name)}.json`, 'versions')).toString('utf8'));
    return Array.isArray(list) ? list : [];
  });

  return {
    /**
     * Returns the install signals of one gem version, or null for a gem 30 days old or older, or an unknown version.
     * @param {string} name
     * @param {string} version
     * @returns {Promise<GemSummary | null>}
     */
    async content(name, version) {
      if (!GEM_NAME.test(name) || !GEM_NAME.test(version)) return null;
      const list = await versions(name);
      const times = list.map((v) => Date.parse(v?.created_at)).filter((t) => Number.isFinite(t));
      if (times.length === 0 || now().getTime() - Math.min(...times) >= YOUNG_GEM_DAYS * DAY_MS) return null;
      const entry = list.find((v) => (v?.platform && v.platform !== 'ruby' ? `${v.number}-${v.platform}` : v?.number) === version);
      if (!entry || typeof entry.sha !== 'string' || !SHA256.test(entry.sha)) return null;
      return once(`g:${name}@${version}`, async () => {
        const bytes = await get(`${base}/gems/${encodeURIComponent(name)}-${encodeURIComponent(version)}.gem`, 'gem');
        if (createHash('sha256').update(bytes).digest('hex') !== entry.sha.toLowerCase()) throw new TarballError('hash', 'RubyGems file sha256 differs');
        return summariseGem(bytes);
      });
    },
  };
}
