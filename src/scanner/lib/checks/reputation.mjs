// The reputation check: weighs the downloads and dependents of each young package against its age.
// See ADR-0022 for each rule.
import { mapLimit } from '../limit.mjs';
import { skipReason } from './registry-identity.mjs';
import { REPUTATION_ECOSYSTEMS } from '../ecosystems.mjs';

/**
 * @typedef {import('../score.mjs').Finding} Finding
 * @typedef {import('../score.mjs').PackageVersion} LockPackage
 * @typedef {import('../npmsearch.mjs').SearchStats} SearchStats
 */

export const CHECK_ID = 'reputation';
/** The most search calls in flight at once. */
export const SEARCH_CONCURRENCY = 4;
/** Only a package created in this many days gets a search call. */
export const YOUNG_DAYS = 365;
/** A package younger than this has a short month, so the spike rule skips it. */
export const SPIKE_MIN_AGE_DAYS = 30;
export const SPIKE_MIN_MONTHLY = 1000;
/** The search takes text of this many characters at most, and 2 at least. */
export const MAX_SEARCH_NAME = 64;
/** A spike puts more than this share of the monthly downloads in the last week. */
export const SPIKE_SHARE = 0.5;
export const UNUSED_MIN_WEEKLY = 10_000;
export const SPIKE_POINTS = 10;
export const UNUSED_POINTS = 10;
/** A package with no download data and no dependents warns up to this age (ADR-0073). */
export const NO_DEPENDENTS_MAX_AGE_DAYS = 90;
export const NO_DEPENDENTS_POINTS = 5;
/** A package whose repo has no stars and no forks warns up to this age (ADR-0076). */
export const NO_STARS_MAX_AGE_DAYS = 90;
export const NO_STARS_POINTS = 5;

export const SPIKE_REASON = 'download spike: the last 7 days hold over half of the last 30';
export const UNUSED_REASON = 'over 10,000 weekly downloads, but no package depends on it';
export const NO_DEPENDENTS_REASON = 'new package with no dependents';
export const NO_STARS_REASON = 'new package whose repo has no stars and no forks';
export const FAILED_REASON = 'reputation lookup failed';

const DAY_MS = 86_400_000;

/**
 * @param {'info' | 'warn'} severity
 * @param {number} points
 * @param {string} reason
 * @returns {Finding}
 */
function finding(severity, points, reason) {
  return { checkId: CHECK_ID, severity, points, reason };
}

/** Names an error kind for a reason. Only a short lower-case word passes. @param {unknown} error */
const kindOf = (error) => {
  const kind = /** @type {any} */ (error)?.kind;
  return typeof kind === 'string' && /^[a-z-]+$/.test(kind) ? kind : 'error';
};

/**
 * Returns the findings for one package's search numbers and age, in rule order.
 * A standalone version, a CLI or a platform binary, skips the unused popularity rule.
 * @param {SearchStats} stats
 * @param {number} ageDays
 * @param {boolean} [standalone]
 * @returns {Finding[]}
 */
export function reputationFindings(stats, ageDays, standalone = false) {
  if (!stats.found) return [];
  const { weekly, monthly, dependents } = stats;
  const stars = stats.stars ?? null;
  const forks = stats.forks ?? null;
  /** @type {Finding[]} */
  const findings = [];
  if (
    weekly !== null &&
    monthly !== null &&
    ageDays >= SPIKE_MIN_AGE_DAYS &&
    monthly >= SPIKE_MIN_MONTHLY &&
    weekly > SPIKE_SHARE * monthly
  ) {
    findings.push(finding('warn', SPIKE_POINTS, SPIKE_REASON));
  }
  if (!standalone && weekly !== null && weekly >= UNUSED_MIN_WEEKLY && dependents === 0) {
    findings.push(finding('warn', UNUSED_POINTS, UNUSED_REASON));
  }
  // A registry with no download data still names its dependents (ADR-0073).
  if (!standalone && weekly === null && monthly === null && dependents === 0 && ageDays <= NO_DEPENDENTS_MAX_AGE_DAYS) {
    findings.push(finding('warn', NO_DEPENDENTS_POINTS, NO_DEPENDENTS_REASON));
  }
  // A registry with no download or dependents data still has a repo that people star or fork (ADR-0076).
  if (!standalone && weekly === null && monthly === null && dependents === null && stars === 0 && forks === 0 && ageDays <= NO_STARS_MAX_AGE_DAYS) {
    findings.push(finding('warn', NO_STARS_POINTS, NO_STARS_REASON));
  }
  return findings;
}

/**
 * Creates the reputation check.
 * @param {{
 *   registry: { packument(name: string): Promise<any> },
 *   search: import('../npmsearch.mjs').NpmSearchClient,
 *   now?: () => Date,
 *   enabled?: boolean,
 *   stats?: Map<string, any>,
 * }} options
 */
export function createReputationCheck({ registry, search, now = () => new Date(), enabled = true, stats = new Map() }) {
  /** Gives the ecosystem of a record. A record with none is an npm record. @param {LockPackage} pkg @returns {string} */
  const ecosystemOf = (pkg) => /** @type {any} */ (pkg).ecosystem ?? 'npm';

  /**
   * Weighs one non-npm record by its registry stats (ADR-0070).
   * @param {LockPackage} pkg
   * @param {any} client
   * @returns {Promise<Finding[]>}
   */
  async function registryFindings(pkg, client) {
    if (!client.covers(pkg)) return [];
    const at = now().getTime();
    try {
      const result = await client.stats(pkg, { youngSince: at - YOUNG_DAYS * DAY_MS });
      if (!result.found || result.created === null || result.created > at || at - result.created > YOUNG_DAYS * DAY_MS) return [];
      return reputationFindings(result, Math.floor((at - result.created) / DAY_MS));
    } catch (error) {
      return [finding('info', 0, `${FAILED_REASON} (${kindOf(error)})`)];
    }
  }

  /**
   * Returns the package age in whole days and the version's standalone mark, if the package is young enough for a call.
   * @param {LockPackage} pkg
   * @returns {Promise<{ age: number, standalone: boolean } | null>}
   */
  async function youngAge(pkg) {
    if (skipReason(pkg) !== null || pkg.name.length < 2 || pkg.name.length > MAX_SEARCH_NAME) return null;
    try {
      const packument = await registry.packument(pkg.name);
      const created = packument?.found ? packument.time?.created : undefined;
      if (typeof created !== 'string') return null;
      const at = Date.parse(created);
      const elapsed = now().getTime() - at;
      if (!Number.isFinite(at) || elapsed < 0 || elapsed > YOUNG_DAYS * DAY_MS) return null;
      const manifest = packument.versions?.[pkg.version];
      const standalone = typeof manifest === 'object' && manifest !== null && manifest.standalone === true;
      return { age: Math.floor(elapsed / DAY_MS), standalone };
    } catch {
      return null;
    }
  }

  return {
    ecosystems: REPUTATION_ECOSYSTEMS,
    id: CHECK_ID,

    /** @param {LockPackage[]} packages */
    async prepare(packages) {
      if (!enabled) return;
      try {
        const names = new Map();
        for (const pkg of packages) if (!stats.has(ecosystemOf(pkg)) && skipReason(pkg) === null && !names.has(pkg.name)) names.set(pkg.name, pkg);
        await mapLimit([...names.values()], SEARCH_CONCURRENCY, async (pkg) => {
          if ((await youngAge(pkg)) !== null) await search.stats(pkg.name).catch(() => null);
        });
      } catch {
        // The run step reports each failure per package.
      }
    },

    /**
     * @param {LockPackage} pkg
     * @returns {Promise<Finding[]>}
     */
    async run(pkg) {
      if (!enabled) return [];
      const client = stats.get(ecosystemOf(pkg));
      if (client) return registryFindings(pkg, client);
      const young = await youngAge(pkg);
      if (young === null) return [];
      try {
        return reputationFindings(await search.stats(pkg.name), young.age, young.standalone);
      } catch (error) {
        return [finding('info', 0, `${FAILED_REASON} (${kindOf(error)})`)];
      }
    },
  };
}
