// The capability-diff check: compares what each recent release can do with its previous release.
// See ADR-0021 for each rule.
import { mapLimit } from '../limit.mjs';
import { sha512Hex } from './build-provenance.mjs';
import { skipReason } from './registry-identity.mjs';
import { previousRelease } from './release-behaviour.mjs';
import { NPM_ONLY } from '../ecosystems.mjs';

/** @typedef {import('../score.mjs').PackageVersion} PackageVersion */
/** @typedef {import('../score.mjs').Finding} Finding */
/** @typedef {import('../score.mjs').Check} Check */
/** @typedef {import('./registry-identity.mjs').RegistryClient} RegistryClient */
/** @typedef {import('../capabilities.mjs').Capability} Capability */
/**
 * @typedef {{ summary(name: string, version: string, sha512Hex: string):
 *   Promise<{ files: string[], capabilities: Capability[], codeBytes: number }> }} TarballClient
 */

export const CHECK_ID = 'capability-diff';

/** The most entries whose tarballs download at once. Each entry downloads its 2 tarballs in turn. */
export const CAPABILITY_DIFF_CONCURRENCY = 4;
/** A release counts only when published within this many days. */
export const RECENT_DAYS = 365;
/** A patch release must grow its code bytes past this factor. */
export const GROWTH_FACTOR = 1.5;
/** A patch release must also grow its code by more than this many bytes. */
export const GROWTH_BYTES = 100_000;
export const BIG_PATCH_POINTS = 10;

export const FAILED_REASON = 'capability diff skipped: a tarball could not be read';
export const BIG_PATCH_REASON = 'patch release grows its code by over half';

/** The points and reason for each added capability, in rule order. */
export const CAPABILITY_RULES = /** @type {const} */ ([
  ['obfuscation', 40, 'obfuscated code added since the previous release'],
  ['child-process', 20, 'child process use added since the previous release'],
  ['dynamic-code', 20, 'dynamic code evaluation added since the previous release'],
  ['network', 10, 'network use added since the previous release'],
  ['filesystem', 5, 'filesystem use added since the previous release'],
]);

const DAY_MS = 86_400_000;
const PATCH_LINE = /^(\d+)\.(\d+)\./;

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
 * Tells whether two versions share a major and minor, by number.
 * @param {string} a
 * @param {string} b
 */
function samePatchLine(a, b) {
  const left = PATCH_LINE.exec(a);
  const right = PATCH_LINE.exec(b);
  return Boolean(left && right && Number(left[1]) === Number(right[1]) && Number(left[2]) === Number(right[2]));
}

/**
 * Returns the findings for 2 tarball summaries, in rule order.
 * A previous release with a code file over the scan cap gives no capability finding,
 * as the scan cannot tell what that file holds.
 * @param {{ capabilities: Capability[], codeBytes: number }} current
 * @param {{ capabilities: Capability[], codeBytes: number, unscanned?: number }} before
 * @param {boolean} patch Whether the release keeps the previous major and minor.
 * @returns {Finding[]}
 */
export function capabilityFindings(current, before, patch) {
  const had = new Set(before.capabilities);
  const has = new Set(current.capabilities);
  /** @type {Finding[]} */
  const findings = [];
  const known = !(Number(before.unscanned) > 0);
  for (const [capability, points, reason] of CAPABILITY_RULES) {
    if (known && has.has(capability) && !had.has(capability)) findings.push(finding('warn', points, reason));
  }
  const grown = current.codeBytes - before.codeBytes;
  if (patch && current.codeBytes > GROWTH_FACTOR * before.codeBytes && grown > GROWTH_BYTES) {
    findings.push(finding('warn', BIG_PATCH_POINTS, BIG_PATCH_REASON));
  }
  return findings;
}

/**
 * Creates the capability-diff check.
 * @param {{ registry: RegistryClient, tarballs: TarballClient, now?: () => Date, enabled?: boolean }} options
 * @returns {Check}
 */
export function createCapabilityDiffCheck({ registry, tarballs, now = () => new Date(), enabled = true }) {
  /** @type {Map<string, Promise<Finding[]>>} */
  const results = new Map();

  /**
   * Returns the 2 tarballs to compare, or null when the entry gets no download.
   * @param {PackageVersion} pkg
   */
  async function pair(pkg) {
    try {
      const packument = await registry.packument(pkg.name);
      const versions = packument?.found ? packument.versions : undefined;
      if (!versions || typeof versions !== 'object' || !Object.hasOwn(versions, pkg.version)) return null;
      const time = packument.time && typeof packument.time === 'object' ? packument.time : {};
      const published = Object.hasOwn(time, pkg.version) ? Date.parse(time[pkg.version]) : NaN;
      const at = now().getTime();
      if (!Number.isFinite(published) || published > at || at - published > RECENT_DAYS * DAY_MS) return null;
      const previous = previousRelease(versions, pkg.version);
      if (previous === null) return null;
      const lockfile = sha512Hex(pkg.integrity);
      const digest = lockfile.length > 0 ? lockfile[0] : sha512Hex(versions[pkg.version]?.dist?.integrity)[0];
      const priorDigest = sha512Hex(versions[previous]?.dist?.integrity)[0];
      if (!digest || !priorDigest) return null;
      return { digest, previous, priorDigest };
    } catch {
      // The registry identity check reports registry failures.
      return null;
    }
  }

  /**
   * @param {PackageVersion} pkg
   * @returns {Promise<Finding[]>}
   */
  async function assess(pkg) {
    const target = await pair(pkg);
    if (target === null) return [];
    let current;
    let before;
    try {
      current = await tarballs.summary(pkg.name, pkg.version, target.digest);
      before = await tarballs.summary(pkg.name, target.previous, target.priorDigest);
    } catch (error) {
      const kind = kindOf(error);
      // The registry identity check reports a hash mismatch.
      return kind === 'hash' ? [] : [finding('info', 0, `${FAILED_REASON} (${kind})`)];
    }
    return capabilityFindings(current, before, samePatchLine(pkg.version, target.previous));
  }

  /**
   * Returns the cached findings promise of one entry.
   * @param {PackageVersion} pkg
   */
  function findings(pkg) {
    const key = `${pkg.name}@${pkg.version}#${pkg.integrity ?? ''}`;
    let result = results.get(key);
    if (!result) {
      result = assess(pkg);
      results.set(key, result);
    }
    return result;
  }

  return {
    ecosystems: NPM_ONLY,
    id: CHECK_ID,

    /**
     * Reads the tarballs of each covered entry ahead of the run step. It never throws.
     * @param {PackageVersion[]} packages
     */
    async prepare(packages) {
      if (!enabled) return;
      const checked = packages.filter((pkg) => skipReason(pkg) === null);
      await mapLimit(checked, CAPABILITY_DIFF_CONCURRENCY, (pkg) => findings(pkg).catch(() => [])).catch(() => {});
    },

    /**
     * Returns the capability-diff findings for one entry.
     * @param {PackageVersion} pkg
     * @returns {Promise<Finding[]>}
     */
    async run(pkg) {
      if (!enabled || skipReason(pkg) !== null) return [];
      return findings(pkg);
    },
  };
}
