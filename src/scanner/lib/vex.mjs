// Builds and writes one CycloneDX 1.5 VEX file per scanned repo (ADR-0081).
import { randomUUID } from 'node:crypto';

import { writeRepoFiles } from './repo-files.mjs';
import { purlOf } from './sbom.mjs';

/** @typedef {import('./report.mjs').RepoEntry} RepoEntry */
/** @typedef {import('./report.mjs').ScanReport} ScanReport */
/** @typedef {import('./score.mjs').Advisory} Advisory */

/** The CycloneDX rating of each advisory severity. Any other gives `unknown`. */
const RATINGS = new Map([
  ['CRITICAL', 'critical'],
  ['HIGH', 'high'],
  ['MODERATE', 'medium'],
  ['MEDIUM', 'medium'],
  ['LOW', 'low'],
  ['MALICIOUS', 'critical'],
]);

const TRIAGE_DETAIL = 'dependency-check matched the package version to the advisory. It did no reachability analysis.';
const EXPLOIT_DETAIL = 'CISA KEV lists the advisory as exploited, or the advisory marks the package as malware.';

/**
 * Builds the CycloneDX 1.5 VEX document of one scanned repo.
 * @param {RepoEntry} repo
 * @param {ScanReport} report
 */
export function buildVex(repo, report) {
  /** @type {Map<string, object>} */
  const components = new Map();
  /** @type {Map<string, { advisory: Advisory, refs: string[] }>} */
  const byId = new Map();
  for (const pkg of repo.packages) {
    const purl = purlOf(pkg.name, pkg.version, pkg.ecosystem);
    for (const finding of pkg.findings) {
      const advisory = finding.advisory;
      if (!advisory) continue;
      if (!components.has(purl)) {
        components.set(purl, { type: 'library', 'bom-ref': purl, name: pkg.name, version: pkg.version, purl });
      }
      const entry = byId.get(advisory.id) ?? { advisory, refs: [] };
      if (!entry.refs.includes(purl)) entry.refs.push(purl);
      byId.set(advisory.id, entry);
    }
  }
  const vulnerabilities = [...byId.values()].map(({ advisory, refs }) => vulnerabilityOf(advisory, refs));
  return {
    bomFormat: 'CycloneDX',
    specVersion: '1.5',
    serialNumber: `urn:uuid:${randomUUID()}`,
    version: 1,
    metadata: {
      timestamp: report.generatedAt,
      tools: { components: [{ type: 'application', name: report.tool.name, version: report.tool.version }] },
      component: { type: 'application', name: repo.fullName, 'bom-ref': `repo:${repo.fullName}` },
    },
    components: [...components.values()],
    vulnerabilities,
  };
}

/**
 * Turns one advisory and the purls it hits into a CycloneDX vulnerability.
 * @param {Advisory} advisory
 * @param {string[]} refs
 */
function vulnerabilityOf(advisory, refs) {
  const exploitable = advisory.kev === true || advisory.severity === 'MALICIOUS';
  const fixed = typeof advisory.fixedIn === 'string' && advisory.fixedIn !== '';
  const aliases = Array.isArray(advisory.aliases) ? advisory.aliases : [];
  return {
    id: advisory.id,
    source: { name: 'OSV', url: advisory.url },
    ...(aliases.length > 0 ? { references: aliases.map((id) => ({ id, source: { name: 'OSV' } })) } : {}),
    ratings: [{ source: { name: 'OSV' }, severity: RATINGS.get(advisory.severity) ?? 'unknown', method: 'other' }],
    ...(fixed ? { recommendation: `Upgrade to ${advisory.fixedIn} or later.` } : {}),
    analysis: {
      state: exploitable ? 'exploitable' : 'in_triage',
      response: [fixed ? 'update' : 'can_not_fix'],
      detail: exploitable ? EXPLOIT_DETAIL : TRIAGE_DETAIL,
    },
    affects: refs.map((ref) => ({ ref })),
  };
}

/**
 * Writes one VEX file per scanned repo as `{stem}-vex-{slug}.cdx.json`.
 * @param {ScanReport} report
 * @param {string} outDir
 * @param {string} stem The report file name without its extension.
 * @param {{ fs?: typeof import('node:fs/promises') }} [options]
 * @returns {Promise<string[]>}
 */
export function writeVexes(report, outDir, stem, { fs: files } = {}) {
  return writeRepoFiles(report, outDir, stem, { kind: 'vex', ext: '.cdx.json', label: 'VEX', build: buildVex, fs: files });
}
