/**
 * Scores one package version and decides allow, warn, or block.
 * See ADR-0004 for the check interface and the decision rule.
 */

/** @typedef {'info' | 'warn' | 'block'} Severity */
/** @typedef {'allow' | 'warn' | 'block'} Decision */
/**
 * The advisory behind a known-vulnerability finding. See ADR-0006.
 * @typedef {{ id: string, aliases: string[], severity: string, fixedIn: string | null, url: string }} Advisory
 */
/**
 * @typedef {object} Finding
 * @property {string} checkId
 * @property {Severity} severity
 * @property {number} points
 * @property {string} reason
 * @property {Advisory} [advisory] Present only on a finding from an advisory.
 */
/** @typedef {{ name: string, version: string, integrity?: string }} PackageVersion */
/**
 * @typedef {object} Check
 * @property {string} id
 * @property {(pkg: PackageVersion, context?: object) => Finding[] | Promise<Finding[]>} run
 * @property {(packages: PackageVersion[], context: object) => void | Promise<void>} [prepare]
 *   Runs once per repo before scoring. It may store data in the context for `run`.
 */

export const DEFAULT_WARN_THRESHOLD = 20;

const MAX_SCORE = 100;

/** Warns when the lockfile entry carries no integrity hash. @type {Check} */
export const integrityMissing = {
  id: 'integrity-missing',
  run(pkg) {
    if (pkg.integrity) return [];
    return [
      {
        checkId: integrityMissing.id,
        severity: 'warn',
        points: 20,
        reason: 'lockfile entry has no integrity hash',
      },
    ];
  },
};

/** @type {Check[]} */
export const DEFAULT_CHECKS = [integrityMissing];

/**
 * Applies the decision rule to the findings for one package version.
 * A block finding always decides block. Otherwise the capped score meets the threshold or not.
 * @param {Finding[]} findings
 * @param {number} warnThreshold
 * @returns {{ score: number, decision: Decision }}
 */
export function decide(findings, warnThreshold) {
  const total = findings.reduce((sum, finding) => sum + finding.points, 0);
  const score = Math.min(total, MAX_SCORE);
  if (findings.some((finding) => finding.severity === 'block')) return { score, decision: 'block' };
  if (score >= warnThreshold) return { score, decision: 'warn' };
  return { score, decision: 'allow' };
}

/**
 * Runs each check in order on one package version, then decides.
 * @param {PackageVersion} pkg
 * @param {{ checks?: Check[], warnThreshold?: number, context?: object }} [options]
 * @returns {Promise<{ score: number, decision: Decision, findings: Finding[] }>}
 */
export async function scorePackage(
  pkg,
  { checks = DEFAULT_CHECKS, warnThreshold = DEFAULT_WARN_THRESHOLD, context = {} } = {},
) {
  /** @type {Finding[]} */
  const findings = [];
  for (const check of checks) {
    findings.push(...(await check.run(pkg, context)));
  }
  return { ...decide(findings, warnThreshold), findings };
}

/**
 * Awaits the prepare step of each check in order. A check with no prepare step is skipped.
 * @param {Check[]} checks
 * @param {PackageVersion[]} packages
 * @param {object} context
 * @returns {Promise<void>}
 */
export async function prepareChecks(checks, packages, context) {
  for (const check of checks) {
    if (check.prepare) await check.prepare(packages, context);
  }
}
