/**
 * Scores one package version and decides allow, warn, or block.
 * See ADR-0004 for the check interface and the decision rule.
 */

/** @typedef {'info' | 'warn' | 'block'} Severity */
/** @typedef {'allow' | 'warn' | 'block'} Decision */
/**
 * The advisory behind a known-vulnerability finding. See ADR-0006 and ADR-0008.
 * @typedef {object} Advisory
 * @property {string} id
 * @property {string[]} aliases
 * @property {string} severity
 * @property {string | null} fixedIn
 * @property {string} url
 * @property {string[]} cves CVE ids among the id and aliases.
 * @property {{ score: number, percentile: number } | null} epss EPSS of the highest-scoring CVE, or null.
 * @property {boolean | null} kev True when KEV lists a CVE; null when KEV is absent or failed.
 * @property {boolean} breakingFix True when the fix needs a higher major, or a higher minor under major 0.
 */
/**
 * @typedef {object} Finding
 * @property {string} checkId
 * @property {Severity} severity
 * @property {number} points
 * @property {string} reason
 * @property {Advisory} [advisory] Present only on a finding from an advisory.
 */
/**
 * @typedef {object} PackageVersion
 * @property {string} name
 * @property {string} version
 * @property {string | null} [integrity]
 * @property {string | null} [resolved] Where npm fetched the package from.
 * @property {boolean} [inBundle] True for a bundled dependency.
 * @property {true} [copiesDiffer] Set when two lockfile copies carry different hashes or tarball URLs.
 * @property {string} [ecosystem] The adapter id, such as `npm`.
 * @property {boolean} [dev] True for a dev-only dependency.
 * @property {boolean} [direct] True for a dependency the root manifest names.
 * @property {unknown} [license] The licence field from the lockfile.
 */
/**
 * @typedef {object} Check
 * @property {string} id
 * @property {(pkg: PackageVersion, context?: object) => Finding[] | Promise<Finding[]>} run
 * @property {(packages: PackageVersion[], context: object) => void | Promise<void>} [prepare]
 *   Runs once per lockfile before scoring. It may store data in the context for `run`.
 * @property {readonly string[]} [ecosystems] The ecosystem ids the check serves. With none, it serves every ecosystem.
 */

/**
 * True when a check serves the package's ecosystem. A package with no ecosystem counts as npm (ADR-0026).
 * @param {Check} check
 * @param {PackageVersion} pkg
 * @returns {boolean}
 */
function serves(check, pkg) {
  return check.ecosystems === undefined || check.ecosystems.includes(pkg.ecosystem ?? 'npm');
}

export const DEFAULT_WARN_THRESHOLD = 20;

const MAX_SCORE = 100;
const MAX_POINTS = 100;
const CHECK_FAILURE_POINTS = 20;

/** One SRI hash token, such as `sha512-...`. */
const SRI_HASH = /^(sha1|sha256|sha384|sha512)-[A-Za-z0-9+/]+={0,2}$/;

/** Sources for which npm writes no integrity hash. Checked against `resolved`. */
const UNHASHED_SOURCES = [
  { type: 'git', pattern: /^(git(\+[a-z]+)?|github|gitlab|bitbucket|gist):/i },
  { type: 'file:', pattern: /^file:/i },
  { type: 'link:', pattern: /^link:/i },
  // A Yarn 2+ resolution, `name@protocol:reference`. Yarn records a checksum of its own zip, never an npm hash (ADR-0028).
  { type: 'Yarn 2+', pattern: /^(?:@[a-z0-9._~-]+\/)?[a-z0-9._~-]+@(?:npm|patch|https?|git|git\+[a-z]+|github|exec|file|link|portal|workspace):/i },
];

/** The info reason for each unhashed source whose lockfile is not npm's. */
const UNHASHED_REASONS = new Map([['Yarn 2+', 'Yarn 2+ entry: the lockfile holds a Yarn checksum, not an npm integrity hash']]);

/**
 * Names the source type of an entry that never carries a hash, or null for any other entry.
 * @param {PackageVersion} pkg
 * @returns {string | null}
 */
export function unhashedSource(pkg) {
  if (pkg.inBundle === true) return 'bundled';
  if (typeof pkg.resolved !== 'string') return null;
  const match = UNHASHED_SOURCES.find(({ pattern }) => pattern.test(pkg.resolved ?? ''));
  return match ? match.type : null;
}

/**
 * True when the integrity is a string with at least one SRI hash token.
 * @param {unknown} integrity
 * @returns {boolean}
 */
function hasSriHash(integrity) {
  if (typeof integrity !== 'string') return false;
  return integrity.split(/\s+/).some((token) => SRI_HASH.test(token));
}

/**
 * Warns when a registry entry carries no SRI integrity hash. A git, `file:`, `link:`,
 * or bundled entry gets a 0-point info finding, as npm never hashes it. See ADR-0012.
 * @type {Check}
 */
export const integrityMissing = {
  id: 'integrity-missing',
  run(pkg) {
    const source = unhashedSource(pkg);
    if (source) {
      return [
        {
          checkId: integrityMissing.id,
          severity: 'info',
          points: 0,
          reason: UNHASHED_REASONS.get(source) ?? `${source} entry: npm records no integrity hash for this source`,
        },
      ];
    }
    if (hasSriHash(pkg.integrity)) return [];
    // renv records an MD5 of DESCRIPTION, not an archive hash, so the owner can't add one (ADR-0043, ADR-0049).
    if (pkg.ecosystem === 'cran' || pkg.ecosystem === 'bioconductor') {
      return [{ checkId: integrityMissing.id, severity: 'info', points: 0, reason: 'renv records a DESCRIPTION hash, not a package archive hash' }];
    }
    // Cabal freeze files and Stack lockfiles pin no package archive hash (ADR-0044).
    if (pkg.ecosystem === 'hackage') {
      return [{ checkId: integrityMissing.id, severity: 'info', points: 0, reason: 'cabal and Stack lockfiles pin no package archive hash' }];
    }
    // Conan and vcpkg files pin no package archive hash (ADR-0045).
    if (pkg.ecosystem === 'conan' || pkg.ecosystem === 'vcpkg') {
      return [{ checkId: integrityMissing.id, severity: 'info', points: 0, reason: 'Conan and vcpkg files pin no package archive hash' }];
    }
    // A Go module carries a go.sum `h1:` tree hash, and the standard library has none (ADR-0031).
    if (pkg.ecosystem === 'go' && (pkg.name === 'stdlib' || /^h1:[A-Za-z0-9+/]+=*$/.test(pkg.integrity ?? ''))) return [];
    return [
      {
        checkId: integrityMissing.id,
        severity: 'warn',
        points: 20,
        // An action pinned to a tag or branch can move to new code (ADR-0040).
        reason: pkg.ecosystem === 'actions' ? `action pinned to ${pkg.version}, a tag or branch, not a commit` : 'lockfile entry has no integrity hash',
      },
    ];
  },
};

/** The check id of the not-assessed mark. */
export const NOT_ASSESSED_ID = 'vulnerability-not-assessed';

/**
 * Marks each C++ package, which no advisory feed covers, as not assessed for vulnerabilities.
 * The finding holds the decision at `warn` or worse, whatever the threshold (ADR-0045).
 * @type {Check}
 */
export const notAssessed = {
  id: NOT_ASSESSED_ID,
  ecosystems: Object.freeze(['conan', 'vcpkg']),
  run() {
    return [{ checkId: NOT_ASSESSED_ID, severity: 'warn', points: 0, reason: 'not assessed: no advisory source covers C++ packages' }];
  },
};

/** @type {Check[]} */
export const DEFAULT_CHECKS = [integrityMissing, notAssessed];

/**
 * Counts a finding's points: a finite number clamped to 0..100 and floored, else 0.
 * @param {unknown} points
 * @returns {number}
 */
function countedPoints(points) {
  if (typeof points !== 'number' || !Number.isFinite(points)) return 0;
  return Math.floor(Math.min(Math.max(points, 0), MAX_POINTS));
}

/**
 * Applies the decision rule to the findings for one package version.
 * A block finding always decides block. Otherwise the capped score meets the threshold or not.
 * @param {Finding[]} findings
 * @param {number} [warnThreshold] Defaults to DEFAULT_WARN_THRESHOLD.
 * @returns {{ score: number, decision: Decision }}
 */
export function decide(findings, warnThreshold = DEFAULT_WARN_THRESHOLD) {
  const total = findings.reduce((sum, finding) => sum + countedPoints(finding.points), 0);
  const score = Math.min(total, MAX_SCORE);
  if (findings.some((finding) => finding.severity === 'block')) return { score, decision: 'block' };
  if (score >= warnThreshold) return { score, decision: 'warn' };
  // A package that no advisory feed covers never reads as a clean allow (ADR-0045).
  if (findings.some((finding) => finding.checkId === NOT_ASSESSED_ID)) return { score, decision: 'warn' };
  return { score, decision: 'allow' };
}

/**
 * Names an error by its type alone. The message may hold odd text.
 * @param {unknown} error
 * @returns {string}
 */
function errorName(error) {
  const name = error instanceof Error ? error.name : '';
  return /^[A-Za-z][A-Za-z0-9_]{0,63}$/.test(name) ? name : 'Error';
}

/**
 * Builds the warn finding for a check that failed.
 * @param {Check} check
 * @param {string} cause
 * @returns {Finding}
 */
export function checkFailure(check, cause) {
  return { checkId: check.id, severity: 'warn', points: CHECK_FAILURE_POINTS, reason: `check ${check.id} failed: ${cause}` };
}

/**
 * Runs one check on one package version. A throw or a non-array result becomes one warn finding.
 * @param {Check} check
 * @param {PackageVersion} pkg
 * @param {object} context
 * @returns {Promise<Finding[]>}
 */
async function runCheck(check, pkg, context) {
  let result;
  try {
    result = await check.run(pkg, context);
  } catch (error) {
    return [checkFailure(check, errorName(error))];
  }
  if (!Array.isArray(result)) return [checkFailure(check, 'result is not an array')];
  if (!result.every(isFinding)) return [checkFailure(check, 'result holds a value that is not a finding')];
  // Each finding carries the points the score counts, so the report and the score agree.
  return result.map((finding) => ({ ...finding, points: countedPoints(finding.points) }));
}

const SEVERITIES = new Set(['block', 'warn', 'info']);

/**
 * Tells whether a value has the finding shape in the data contract.
 * @param {unknown} value
 * @returns {boolean}
 */
function isFinding(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const finding = /** @type {Record<string, unknown>} */ (value);
  return typeof finding.checkId === 'string' && SEVERITIES.has(/** @type {string} */ (finding.severity)) && typeof finding.reason === 'string';
}

/**
 * Runs each check that serves the package's ecosystem, in order, then decides.
 * A check listed in `failed` does not run; its failure finding stands in.
 * @param {PackageVersion} pkg
 * @param {{ checks?: Check[], warnThreshold?: number, context?: object, failed?: Map<Check, Finding> }} [options]
 * @returns {Promise<{ score: number, decision: Decision, findings: Finding[] }>}
 */
export async function scorePackage(
  pkg,
  { checks = DEFAULT_CHECKS, warnThreshold = DEFAULT_WARN_THRESHOLD, context = {}, failed = new Map() } = {},
) {
  /** @type {Finding[]} */
  const findings = [];
  for (const check of checks) {
    if (!serves(check, pkg)) continue;
    const failure = failed.get(check);
    if (failure) findings.push({ ...failure });
    else findings.push(...(await runCheck(check, pkg, context)));
  }
  return { ...decide(findings, warnThreshold), findings };
}

/**
 * Runs the prepare step of every check at once, with the packages it serves. A check with no prepare step is skipped.
 * A prepare that throws does not stop the others; its check maps to a failure finding.
 * @param {Check[]} checks
 * @param {PackageVersion[]} packages
 * @param {object} context
 * @returns {Promise<Map<Check, Finding>>} The failure finding of each check whose prepare threw.
 */
export async function prepareChecks(checks, packages, context) {
  /** @type {Map<Check, Finding>} */
  const failed = new Map();
  // Every prepare step starts at once. The per-host fetch cap bounds their reads (ADR-0083).
  const outcomes = await Promise.all(
    checks.map(async (check) => {
      if (!check.prepare) return null;
      try {
        await check.prepare(check.ecosystems ? packages.filter((pkg) => serves(check, pkg)) : packages, context);
        return null;
      } catch (error) {
        return checkFailure(check, errorName(error));
      }
    }),
  );
  checks.forEach((check, index) => {
    const failure = outcomes[index];
    if (failure) failed.set(check, failure);
  });
  return failed;
}
