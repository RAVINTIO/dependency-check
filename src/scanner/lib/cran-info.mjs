// Reads the licence and GitHub link of one R package from its DESCRIPTION file (ADR-0068).
// CRAN packages read CRAN first and the r-hub mirror second (ADR-0078).

import { discardBody, readText } from './body.mjs';

/** The host that serves the r-hub CRAN and Bioconductor mirrors. */
export const RAW_URL = 'https://raw.githubusercontent.com';
/** The CRAN site, which serves the DESCRIPTION of each current version (ADR-0078). */
export const CRAN_URL = 'https://cran.r-project.org';
/** The time limit of one read, in milliseconds. */
export const TIMEOUT_MS = 30000;
/** The largest DESCRIPTION body the client reads, in bytes. */
export const MAX_DESCRIPTION_BYTES = 256 * 1024;
/** The Bioconductor mirror marks no version as withdrawn, so this reason never shows. */
export const UNUSED_REASON = 'package withdrawn';
/** The reason a CRAN package that CRAN no longer serves warns with. */
export const ARCHIVED_REASON = 'package archived on CRAN';

const NAME = /^[A-Za-z][A-Za-z0-9.]{0,99}$/;
const VERSION = /^[0-9][0-9.-]{0,49}$/;
const GITHUB = /https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/;
const GIT_SUFFIX = /\.git$/;
const FILE_PART = /\s*\+\s*file\s+LICEN[CS]E\s*$/i;
const NOT_FOUND = Object.freeze({ found: false, license: null, homepage: null, yanked: false });

/** R licence names and their SPDX ids. */
const R_LICENCES = new Map([
  ['gpl-2', 'GPL-2.0-only'],
  ['gpl-3', 'GPL-3.0-only'],
  ['gpl (>= 2)', 'GPL-2.0-or-later'],
  ['gpl (>= 2.0)', 'GPL-2.0-or-later'],
  ['gpl (>= 3)', 'GPL-3.0-or-later'],
  ['gpl', 'GPL-2.0-or-later'],
  ['lgpl-2', 'LGPL-2.0-only'],
  ['lgpl-2.1', 'LGPL-2.1-only'],
  ['lgpl-3', 'LGPL-3.0-only'],
  ['lgpl (>= 2)', 'LGPL-2.0-or-later'],
  ['lgpl (>= 2.1)', 'LGPL-2.1-or-later'],
  ['lgpl (>= 3)', 'LGPL-3.0-or-later'],
  ['agpl-3', 'AGPL-3.0-only'],
  ['agpl (>= 3)', 'AGPL-3.0-or-later'],
  ['mit', 'MIT'],
  ['bsd_2_clause', 'BSD-2-Clause'],
  ['bsd_3_clause', 'BSD-3-Clause'],
  ['apache license 2.0', 'Apache-2.0'],
  ['apache license (== 2.0)', 'Apache-2.0'],
  ['apache license (>= 2)', 'Apache-2.0'],
  ['apache license (>= 2.0)', 'Apache-2.0'],
  ['artistic-2.0', 'Artistic-2.0'],
  ['mpl-2.0', 'MPL-2.0'],
  ['cc0', 'CC0-1.0'],
  ['cc by 4.0', 'CC-BY-4.0'],
]);

/**
 * Maps R licence text, such as `GPL (>= 2)` or `MIT + file LICENSE`, to an SPDX expression.
 * Text with any part that has no mapping stays as written, so the check judges it as before.
 * @param {unknown} text
 * @returns {string | null}
 */
export function rLicence(text) {
  if (typeof text !== 'string' || text.trim() === '') return null;
  const parts = text.split('|').map((part) => part.replace(FILE_PART, '').trim().replace(/\s+/g, ' '));
  const ids = [];
  for (const part of parts) {
    const id = R_LICENCES.get(part.toLowerCase()) ?? (/^[A-Za-z0-9.-]+$/.test(part) && part.includes('-') ? part : null);
    if (!id) return text.trim();
    if (!ids.includes(id)) ids.push(id);
  }
  return ids.join(' OR ');
}

/**
 * Reads the fields of a DESCRIPTION file. A line that starts with white space continues the field above it.
 * @param {string} text
 * @returns {Map<string, string>}
 */
export function parseDescription(text) {
  /** @type {Map<string, string>} */
  const fields = new Map();
  let last = null;
  for (const line of text.split(/\r?\n/)) {
    if (/^\s/.test(line) && last) {
      fields.set(last, `${fields.get(last)} ${line.trim()}`.trim());
      continue;
    }
    const colon = line.indexOf(':');
    if (colon <= 0) continue;
    last = line.slice(0, colon).trim();
    fields.set(last, line.slice(colon + 1).trim());
  }
  return fields;
}

/**
 * Creates an R release-data client.
 * A CRAN client reads CRAN, then the mirror tag of the version. A Bioconductor client reads the mirror `devel` branch.
 * @param {{ fetch?: typeof globalThis.fetch, url?: string, cranUrl?: string, owner: 'cran' | 'bioc' }} options
 */
export function createCranInfoClient({ fetch = globalThis.fetch, url = RAW_URL, cranUrl = CRAN_URL, owner }) {
  const base = url.replace(/\/$/, '');
  const cranBase = cranUrl.replace(/\/$/, '');
  /** @type {Map<string, Promise<Map<string, string> | 'missing' | null>>} */
  const cache = new Map();

  /** @param {string} target */
  async function read(target) {
    try {
      const response = await fetch(target, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (response.status === 404) {
        await discardBody(response);
        return 'missing';
      }
      if (!response.ok) {
        await discardBody(response);
        return null;
      }
      return parseDescription(await readText(response, { maxBytes: MAX_DESCRIPTION_BYTES }));
    } catch {
      return null;
    }
  }

  return {
    source: owner === 'cran' ? 'CRAN' : 'the Bioconductor mirror',
    yankedReason: owner === 'cran' ? ARCHIVED_REASON : UNUSED_REASON,
    mapLicence: rLicence,

    /**
     * Gives the release data of one package version, or null when the read fails.
     * @param {{ name: string, version: string, resolved?: string | null }} pkg
     */
    async info(pkg) {
      if (pkg.resolved) return NOT_FOUND;
      if (!NAME.test(pkg.name) || !VERSION.test(pkg.version)) return NOT_FOUND;
      /** @param {string} target */
      const once = (target) => {
        let pending = cache.get(target);
        if (!pending) {
          pending = read(target);
          cache.set(target, pending);
        }
        return pending;
      };
      const mirrorPath = owner === 'cran' ? `cran/${pkg.name}/${pkg.version}/DESCRIPTION` : `bioc/${pkg.name}/devel/DESCRIPTION`;
      // CRAN serves only the current version. An older pin, a failed read, or a 404 reads the mirror (ADR-0078).
      const direct = owner === 'cran' ? await once(`${cranBase}/web/packages/${pkg.name}/DESCRIPTION`) : null;
      const current = direct instanceof Map && direct.get('Version') === pkg.version;
      const fields = current ? direct : await once(`${base}/${mirrorPath}`);
      if (fields === null) return null;
      if (fields === 'missing') return NOT_FOUND;
      const links = `${fields.get('URL') ?? ''} ${fields.get('BugReports') ?? ''}`;
      const home = GITHUB.exec(links);
      return {
        found: true,
        license: rLicence(fields.get('License')),
        homepage: home ? home[0].replace(GIT_SUFFIX, '') : null,
        // A 404 from CRAN while the mirror serves the version means CRAN archived the package.
        yanked: direct === 'missing',
      };
    },
  };
}
