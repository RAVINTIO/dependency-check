// The RubyGems registry-data client (ADR-0070).

import { cached } from '../http-get.mjs';
import { RUBYGEMS_URL, GEM_NAME, SHA256, RUBYGEMS_HOSTS, sriOf, get } from './shared.mjs';

/**
 * Creates the RubyGems client. RubyGems serves no download time series, so it gives no `stats`.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string }} [options]
 */
export function createRubyGemsDataClient({ fetch = globalThis.fetch, url = RUBYGEMS_URL } = {}) {
  const base = url.replace(/\/$/, '');
  const readVersions = cached((name) => get(fetch, `${base}/api/v1/versions/${encodeURIComponent(name)}.json`, { json: true }));

  return {
    source: 'RubyGems',

    /**
     * Whether the record comes from rubygems.org.
     * @param {{ resolved?: string | null }} pkg
     */
    covers(pkg) {
      if (typeof pkg.resolved !== 'string') return false;
      try {
        const host = new URL(pkg.resolved);
        return host.protocol === 'https:' && RUBYGEMS_HOSTS.has(host.hostname);
      } catch {
        return false;
      }
    },

    /**
     * Gives the registry hash of one gem version. A version such as `1.2.0-x86_64-linux` names its platform.
     * @param {{ name: string, version: string }} pkg
     * @returns {Promise<{ found: boolean, integrity: string | null }>}
     */
    async hashes(pkg) {
      if (!GEM_NAME.test(pkg.name)) return { found: false, integrity: null };
      const versions = await readVersions(pkg.name);
      for (const entry of Array.isArray(versions) ? versions : []) {
        const label = entry?.platform && entry.platform !== 'ruby' ? `${entry.number}-${entry.platform}` : entry?.number;
        if (label === pkg.version) {
          return { found: true, integrity: typeof entry.sha === 'string' && SHA256.test(entry.sha) ? sriOf(entry.sha) : null };
        }
      }
      return { found: false, integrity: null };
    },
  };
}
