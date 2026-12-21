// The maintenance-health check: weighs deprecation, archived and idle repos, maintainer count, and the Scorecard.
// See ADR-0019 for each rule.
import { mapLimit } from '../limit.mjs';
import { repoUrl } from './build-provenance.mjs';
import { skipReason } from './registry-identity.mjs';
import { CPP_ECOSYSTEMS, LICENCE_ECOSYSTEMS } from '../ecosystems.mjs';

/** @typedef {import('../score.mjs').PackageVersion} PackageVersion */
/** @typedef {import('../score.mjs').Finding} Finding */
/** @typedef {import('../score.mjs').Check} Check */
/** @typedef {import('./registry-identity.mjs').RegistryClient} RegistryClient */
/**
 * @typedef {{ date: string | null, overall: number | null, maintainedScore: number | null, archived: boolean }} Scorecard
 * @typedef {{ project(owner: string, repo: string): Promise<{ found: boolean, scorecard?: Scorecard | null }> }} DepsDevClient
 */

export const CHECK_ID = 'maintenance-health';

/** The most deps.dev calls in flight at once. */
export const DEPSDEV_CONCURRENCY = 8;

export const DEPRECATED_POINTS = 30;
export const ARCHIVED_POINTS = 30;
/** The idle, sole maintainer, and low Scorecard points sum to 15, under the warn threshold. */
export const IDLE_POINTS = 5;
export const SOLE_MAINTAINER_POINTS = 5;
export const LOW_SCORECARD_POINTS = 5;

/** A Scorecard overall score below this adds weight. */
export const LOW_SCORECARD = 3;
/** An idle repo counts only when the newest release is older than this. */
export const IDLE_RELEASE_DAYS = 730;
/** A Scorecard older than this counts for nothing. */
export const STALE_SCORECARD_DAYS = 365;

export const DEPRECATED_REASON = 'version deprecated by its publisher on npm';
export const ARCHIVED_REASON = 'source repo archived on GitHub';
export const IDLE_REASON = `source repo idle for 90 days, with no release in ${IDLE_RELEASE_DAYS} days`;
export const SOLE_MAINTAINER_REASON = 'package has 1 npm maintainer';
export const FAILED_REASON = 'maintenance lookup failed';

const DAY_MS = 86_400_000;
/** @param {any} pkg */
const isCpp = (pkg) => CPP_ECOSYSTEMS.includes(pkg.ecosystem);

const GITHUB_REPO = /^https:\/\/github\.com\/([^/]+)\/([^/]+)$/;

/**
 * @param {Finding['severity']} severity
 * @param {number} points
 * @param {string} reason
 * @returns {Finding}
 */
function finding(severity, points, reason) {
  return { checkId: CHECK_ID, severity, points, reason };
}

/** @param {unknown} error */
const kindOf = (error) => {
  const kind = /** @type {any} */ (error)?.kind;
  return typeof kind === 'string' && /^[a-z-]+$/.test(kind) ? kind : 'error';
};

/**
 * Returns the time of the newest release in a packument `time` map, in milliseconds, or null.
 * A date after `now` counts as invalid.
 * @param {unknown} time
 * @param {number} now
 */
function newestRelease(time, now) {
  if (!time || typeof time !== 'object') return null;
  let newest = null;
  for (const [key, value] of Object.entries(time)) {
    if (key === 'created' || key === 'modified' || typeof value !== 'string') continue;
    const at = Date.parse(value);
    if (Number.isFinite(at) && at <= now && (newest === null || at > newest)) newest = at;
  }
  return newest;
}

/**
 * Reads the GitHub owner and repo of a manifest `repository` URL, in lower case.
 * @param {unknown} repository
 * @returns {{ owner: string, repo: string } | null}
 */
function githubRepo(repository) {
  const match = GITHUB_REPO.exec(repoUrl(repository) ?? '');
  return match ? { owner: match[1].toLowerCase(), repo: match[2].toLowerCase() } : null;
}

/**
 * Tells whether a Scorecard has a date in the last STALE_SCORECARD_DAYS days. A date after `now` counts as invalid.
 * @param {Scorecard} scorecard
 * @param {number} now
 */
function isFresh(scorecard, now) {
  const date = typeof scorecard.date === 'string' ? Date.parse(scorecard.date) : NaN;
  return Number.isFinite(date) && date <= now && now - date <= STALE_SCORECARD_DAYS * DAY_MS;
}

/**
 * Returns the Scorecard findings, or none for a Scorecard that is missing or too old.
 * @param {Scorecard | null | undefined} scorecard
 * @param {number | null} released The newest release time, in milliseconds.
 * @param {number} now
 * @returns {Finding[]}
 */
function scorecardFindings(scorecard, released, now) {
  if (!scorecard || !isFresh(scorecard, now)) return [];
  /** @type {Finding[]} */
  const findings = [];
  if (scorecard.archived) {
    findings.push(finding('warn', ARCHIVED_POINTS, ARCHIVED_REASON));
  } else if (scorecard.maintainedScore === 0 && released !== null && now - released > IDLE_RELEASE_DAYS * DAY_MS) {
    findings.push(finding('warn', IDLE_POINTS, IDLE_REASON));
  }
  return findings;
}

/**
 * Creates the maintenance-health check.
 * @param {{ registry: RegistryClient, depsdev: DepsDevClient, ports?: any, infos?: Map<string, any>, now?: () => Date }} options
 * @returns {Check}
 */
export function createMaintenanceHealthCheck({ registry, depsdev, ports = null, infos = new Map(), now = () => new Date() }) {
  /**
   * Returns the packument and the version entry, or null when the registry lacks it or the lookup fails.
   * The registry identity check reports those cases.
   * @param {PackageVersion} pkg
   */
  async function lookup(pkg) {
    try {
      const packument = await registry.packument(pkg.name);
      const versions = packument?.found ? packument.versions : undefined;
      if (!versions || typeof versions !== 'object' || !Object.hasOwn(versions, pkg.version)) return null;
      const manifest = versions[pkg.version];
      return manifest && typeof manifest === 'object' ? { packument, manifest } : null;
    } catch {
      return null;
    }
  }

  /**
   * Reads the Scorecard of a C++ package's GitHub homepage. No release date or maintainer count exists (ADR-0045).
   * @param {PackageVersion} pkg
   * @returns {Promise<Finding[]>}
   */
  async function cppFindings(pkg) {
    const info = ports ? await ports.port(pkg) : null;
    return homeFindings(info?.homepage ?? null);
  }

  /**
   * Reads the Scorecard of a GitHub homepage. It gives the archived and low Scorecard findings only.
   * @param {string | null} homepage
   * @returns {Promise<Finding[]>}
   */
  async function homeFindings(homepage) {
    const repo = githubRepo(homepage);
    if (!repo) return [];
    try {
      const project = await depsdev.project(repo.owner, repo.repo);
      const scorecard = project?.found ? project.scorecard : null;
      const at = now().getTime();
      const findings = scorecard && isFresh(scorecard, at) && scorecard.archived ? [finding('warn', ARCHIVED_POINTS, ARCHIVED_REASON)] : [];
      return [...findings, ...lowScorecard(scorecard, at)];
    } catch (error) {
      return [finding('info', 0, `${FAILED_REASON} (${kindOf(error)})`)];
    }
  }

  /**
   * Warns on a withdrawn release and reads the Scorecard of its GitHub project (ADR-0053, ADR-0054).
   * @param {PackageVersion} pkg
   * @param {any} client A release-data client.
   * @returns {Promise<Finding[]>}
   */
  async function releaseFindings(pkg, client) {
    const info = await client.info(pkg);
    if (info === null) return [finding('info', 0, `${FAILED_REASON} (${client.source})`)];
    // A missing version can still read yanked, so the warn comes before the found test (ADR-0056).
    const yanked = info.yanked ? [finding('warn', DEPRECATED_POINTS, client.yankedReason)] : [];
    if (!info.found) return yanked;
    return [...yanked, ...(await homeFindings(info.homepage))];
  }

  return {
    ecosystems: LICENCE_ECOSYSTEMS,
    id: CHECK_ID,

    /**
     * Reads the Scorecard of each covered GitHub repo once, with at most DEPSDEV_CONCURRENCY calls in flight.
     * It never throws.
     * @param {PackageVersion[]} packages
     */
    async prepare(packages) {
      try {
        const covered = packages.filter((pkg) => !isCpp(pkg) && !infos.has(/** @type {any} */ (pkg).ecosystem) && skipReason(pkg) === null);
        const found = await mapLimit(covered, DEPSDEV_CONCURRENCY, lookup);
        /** @type {Map<string, { owner: string, repo: string }>} */
        const repos = new Map();
        for (const entry of found) {
          const repo = githubRepo(entry?.manifest?.repository);
          if (repo) repos.set(`${repo.owner}/${repo.repo}`, repo);
        }
        await mapLimit([...repos.values()], DEPSDEV_CONCURRENCY, ({ owner, repo }) =>
          depsdev.project(owner, repo).catch(() => null),
        );
      } catch {
        // The run step reports each failure per package.
      }
    },

    /**
     * Returns the maintenance findings for one entry.
     * @param {PackageVersion} pkg
     * @returns {Promise<Finding[]>}
     */
    async run(pkg) {
      if (isCpp(pkg)) return cppFindings(pkg);
      const client = infos.get(/** @type {any} */ (pkg).ecosystem);
      if (client) return releaseFindings(pkg, client);
      if (skipReason(pkg) !== null) return [];
      const entry = await lookup(pkg);
      if (entry === null) return [];
      const { packument, manifest } = entry;
      const at = now().getTime();
      const released = newestRelease(packument.time, at);

      /** @type {Finding[]} */
      const findings = [];
      if (manifest.deprecated === true) findings.push(finding('warn', DEPRECATED_POINTS, DEPRECATED_REASON));

      /** @type {Finding[]} */
      let tail = [];
      const repo = githubRepo(manifest.repository);
      if (repo) {
        try {
          const project = await depsdev.project(repo.owner, repo.repo);
          const scorecard = project?.found ? project.scorecard : null;
          findings.push(...scorecardFindings(scorecard, released, at));
          tail = lowScorecard(scorecard, at);
        } catch (error) {
          tail = [finding('info', 0, `${FAILED_REASON} (${kindOf(error)})`)];
        }
      }
      if (packument.maintainers === 1) findings.push(finding('warn', SOLE_MAINTAINER_POINTS, SOLE_MAINTAINER_REASON));
      return [...findings, ...tail];
    },
  };
}

/**
 * Returns the low Scorecard finding, or none.
 * @param {Scorecard | null | undefined} scorecard
 * @param {number} now
 * @returns {Finding[]}
 */
function lowScorecard(scorecard, now) {
  if (!scorecard || typeof scorecard.overall !== 'number' || !Number.isFinite(scorecard.overall)) return [];
  if (!isFresh(scorecard, now)) return [];
  // Scorecard gives -1 for an inconclusive score. The text shows the rounded score, so the rule compares that.
  const score = Math.round(scorecard.overall * 10) / 10;
  if (score < 0 || score >= LOW_SCORECARD) return [];
  return [finding('warn', LOW_SCORECARD_POINTS, `OpenSSF Scorecard ${score} of 10, below ${LOW_SCORECARD}`)];
}
