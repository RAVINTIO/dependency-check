// CISA KEV client. It downloads the catalogue of known exploited CVEs once per run.
// It logs no KEV body.

import { ExploitDataError, getJson, isCveId } from './epss.mjs';

export { ExploitDataError };

export const KEV_URL =
  'https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json';

/**
 * @typedef {object} KevEntry
 * @property {boolean} ransomware True when CISA knows of a ransomware campaign that uses the CVE.
 */

/**
 * @typedef {object} KevClientOptions
 * @property {typeof globalThis.fetch} [fetch]
 * @property {string} [url]
 */

/**
 * @typedef {object} KevClient
 * @property {() => Promise<Map<string, KevEntry>>} load
 */

/**
 * Maps each valid KEV entry to its ransomware flag.
 * @param {any} body
 * @returns {Map<string, KevEntry>}
 */
function parseCatalogue(body) {
  if (!Array.isArray(body?.vulnerabilities)) {
    throw new ExploitDataError('KEV', 'KEV returned a body without a vulnerabilities list', null);
  }
  /** @type {Map<string, KevEntry>} */
  const catalogue = new Map();
  for (const entry of body.vulnerabilities) {
    if (!isCveId(entry?.cveID)) continue;
    catalogue.set(entry.cveID, { ransomware: entry.knownRansomwareCampaignUse === 'Known' });
  }
  return catalogue;
}

/**
 * Creates a KEV client with a cache for one run.
 * @param {KevClientOptions} [options]
 * @returns {KevClient}
 */
export function createKevClient({ fetch = globalThis.fetch, url = KEV_URL } = {}) {
  /** @type {Promise<Map<string, KevEntry>> | null} */
  let catalogue = null;

  /**
   * Loads the catalogue. Concurrent and repeat calls share one request.
   * A failed download drops out of the cache, so a later call retries.
   * @returns {Promise<Map<string, KevEntry>>}
   */
  function load() {
    if (catalogue === null) {
      const pending = getJson(fetch, 'KEV', url).then(parseCatalogue);
      catalogue = pending;
      pending.catch(() => {
        if (catalogue === pending) catalogue = null;
      });
    }
    return catalogue;
  }

  return { load };
}
