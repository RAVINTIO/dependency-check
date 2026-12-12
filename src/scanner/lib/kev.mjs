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
 * Copies the catalogue and each entry in it.
 * @param {Map<string, KevEntry>} catalogue
 * @returns {Map<string, KevEntry>}
 */
function copyCatalogue(catalogue) {
  return new Map([...catalogue].map(([cve, entry]) => [cve, { ...entry }]));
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
   * A failed download stays failed for the run, so later calls reject with
   * the same error and send no request (ADR-0011).
   * Each call gets its own copy, so a caller can't change the cache.
   * @returns {Promise<Map<string, KevEntry>>}
   */
  function load() {
    catalogue ??= getJson(fetch, 'KEV', url).then(parseCatalogue);
    return catalogue.then(copyCatalogue);
  }

  return { load };
}
