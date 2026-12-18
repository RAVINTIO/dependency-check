// Builds and writes one SARIF 2.1.0 file per scanned repo (ADR-0080).
import { createHash } from 'node:crypto';

import { writeRepoFiles } from './repo-files.mjs';

/** @typedef {import('./report.mjs').RepoEntry} RepoEntry */
/** @typedef {import('./report.mjs').ScanReport} ScanReport */

export const SARIF_SCHEMA = 'https://docs.oasis-open.org/sarif/sarif/v2.1.0/errata01/os/schemas/sarif-schema-2.1.0.json';
export const FINGERPRINT_KEY = 'dependencyCheck/v1';
const INFORMATION_URI = 'https://github.com/RAVINTIO/dependency-check';

/** The SARIF level of each finding severity that gives a result. Info gives none. */
const LEVELS = new Map([
  ['block', 'error'],
  ['warn', 'warning'],
]);

/**
 * Builds the SARIF document of one scanned repo.
 * @param {RepoEntry} repo
 * @param {ScanReport} report
 */
export function buildSarif(repo, report) {
  const fallback = (repo.lockfiles ?? []).find((l) => l.status === 'scanned')?.path;
  /** @type {{ pkg: import('./report.mjs').PackageEntry, finding: import('./score.mjs').Finding }[]} */
  const hits = [];
  for (const pkg of repo.packages) {
    for (const finding of pkg.findings) {
      if (LEVELS.has(finding.severity)) hits.push({ pkg, finding });
    }
  }
  const ruleIds = [...new Set(hits.map((h) => h.finding.checkId))].sort();
  const rules = ruleIds.map((id) => ({
    id,
    name: id,
    shortDescription: { text: `dependency-check ${id} check` },
    helpUri: INFORMATION_URI,
  }));
  const results = hits.map(({ pkg, finding }) => {
    const uri = pkg.lockfile ?? fallback;
    /** @type {Record<string, unknown>} */
    const result = {
      ruleId: finding.checkId,
      ruleIndex: ruleIds.indexOf(finding.checkId),
      level: LEVELS.get(finding.severity),
      message: { text: `${pkg.name}@${pkg.version}: ${finding.reason}` },
    };
    if (uri) {
      result.locations = [{ physicalLocation: { artifactLocation: { uri }, region: { startLine: 1 } } }];
    }
    const key = [pkg.ecosystem ?? '', pkg.name, pkg.version, finding.checkId, finding.reason].join('\n');
    result.partialFingerprints = { [FINGERPRINT_KEY]: createHash('sha256').update(key).digest('hex') };
    result.properties = {
      ecosystem: pkg.ecosystem ?? null,
      package: pkg.name,
      version: pkg.version,
      decision: pkg.decision,
      score: pkg.score,
      points: finding.points,
      ...(finding.advisory ? { advisory: finding.advisory.id } : {}),
    };
    return result;
  });
  return {
    $schema: SARIF_SCHEMA,
    version: '2.1.0',
    runs: [
      {
        tool: { driver: { name: report.tool.name, version: report.tool.version, informationUri: INFORMATION_URI, rules } },
        automationDetails: { id: `dependency-check/${repo.fullName}/` },
        results,
      },
    ],
  };
}

/**
 * Writes one SARIF file per scanned repo as `{stem}-sarif-{slug}.sarif`.
 * @param {ScanReport} report
 * @param {string} outDir
 * @param {string} stem The report file name without its extension.
 * @param {{ fs?: typeof import('node:fs/promises') }} [options]
 * @returns {Promise<string[]>}
 */
export function writeSarifs(report, outDir, stem, { fs: files } = {}) {
  return writeRepoFiles(report, outDir, stem, { kind: 'sarif', ext: '.sarif', label: 'SARIF', build: buildSarif, fs: files });
}
