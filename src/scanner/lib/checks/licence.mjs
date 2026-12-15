// The licence check: weighs each package licence against the approved and review lists,
// and against the previous release. See ADR-0023 for each rule.
import { cleanLicence, licenceTier, parseLicence } from '../licence.mjs';
import { previousRelease } from './release-behaviour.mjs';
import { skipReason } from './registry-identity.mjs';
import { CPP_ECOSYSTEMS, LICENCE_ECOSYSTEMS } from '../ecosystems.mjs';

/**
 * @typedef {import('../score.mjs').Finding} Finding
 * @typedef {import('../score.mjs').PackageVersion} PackageVersion
 * @typedef {import('../licence.mjs').Tier} Tier
 */

export const CHECK_ID = 'licence';

export const NONE_POINTS = 10;
export const CUSTOM_POINTS = 10;
export const UNLICENSED_POINTS = 20;
export const UNPARSED_POINTS = 10;
export const OTHER_POINTS = 20;
export const REVIEW_POINTS = 10;
export const CHANGED_POINTS = 10;

export const NONE_REASON = 'no licence declared';
export const CUSTOM_REASON = 'custom licence: read its terms';
export const UNLICENSED_REASON = 'UNLICENSED: no right to use';
export const UNPARSED_REASON = 'licence expression does not parse';
export const OTHER_REASON = 'licence outside the approved and review lists';
export const REVIEW_REASON = 'weak copyleft licence: review how the code links';
export const CHANGED_REASON = 'licence left the approved list since the previous release';

const CUSTOM = /^SEE LICEN[CS]E IN\b/i;

/**
 * @param {number} points
 * @param {string} reason
 * @returns {Finding}
 */
function warn(points, reason) {
  return { checkId: CHECK_ID, severity: 'warn', points, reason };
}

/**
 * Judges one licence text. Returns its tier and the finding it gives, if any.
 * @param {string | null} text
 * @param {readonly string[]} allow
 * @returns {{ tier: Tier | null, finding: Finding | null }}
 */
export function judgeLicence(text, allow) {
  if (text === null) return { tier: null, finding: warn(NONE_POINTS, NONE_REASON) };
  if (CUSTOM.test(text)) return { tier: null, finding: warn(CUSTOM_POINTS, CUSTOM_REASON) };
  if (text.toUpperCase() === 'UNLICENSED') return { tier: null, finding: warn(UNLICENSED_POINTS, UNLICENSED_REASON) };
  const tree = parseLicence(text);
  if (tree === null) return { tier: null, finding: warn(UNPARSED_POINTS, UNPARSED_REASON) };
  const tier = licenceTier(tree, allow);
  if (tier === 'other') return { tier, finding: warn(OTHER_POINTS, OTHER_REASON) };
  if (tier === 'review') return { tier, finding: warn(REVIEW_POINTS, REVIEW_REASON) };
  return { tier, finding: null };
}

/**
 * Creates the licence check.
 * A package whose ecosystem has a release-data client in `infos` takes that client's licence.
 * A failed read gives no finding (ADR-0053, ADR-0054).
 * @param {{ registry: { packument(name: string): Promise<any> }, allowLicences?: readonly string[], ports?: any, infos?: Map<string, any> }} options
 */
export function createLicenceCheck({ registry, allowLicences = [], ports = null, infos = new Map() }) {
  const allow = [...allowLicences];

  /**
   * Reads the registry versions of a covered entry, or null.
   * @param {PackageVersion} pkg
   * @returns {Promise<Record<string, any> | null>}
   */
  async function registryVersions(pkg) {
    if (skipReason(pkg) !== null) return null;
    try {
      const packument = await registry.packument(pkg.name);
      const versions = packument?.found ? packument.versions : null;
      return versions && typeof versions === 'object' ? versions : null;
    } catch {
      return null;
    }
  }

  /**
   * Returns the licence a registry version declares, or null.
   * @param {Record<string, any>} versions
   * @param {string} version
   */
  const registryLicence = (versions, version) => {
    const manifest = Object.hasOwn(versions, version) ? versions[version] : null;
    return manifest && typeof manifest === 'object' ? cleanLicence(manifest.license) : null;
  };

  return {
    ecosystems: LICENCE_ECOSYSTEMS,
    id: CHECK_ID,

    /**
     * @param {PackageVersion} pkg
     * @returns {Promise<Finding[]>}
     */
    async run(pkg) {
      // A C++ package takes the licence of its ConanCenter recipe or vcpkg port (ADR-0045).
      if (CPP_ECOSYSTEMS.includes(/** @type {any} */ (pkg).ecosystem)) {
        const info = ports ? await ports.port(pkg) : null;
        const finding = judgeLicence(info?.license ? cleanLicence(info.license) : null, allow).finding;
        return finding ? [finding] : [];
      }
      const client = infos.get(/** @type {any} */ (pkg).ecosystem);
      if (client) {
        // A lockfile licence, such as one from `composer.lock`, needs no request (ADR-0057).
        // A client with `mapLicence`, such as the R one, maps lockfile text to SPDX first (ADR-0068).
        const raw = typeof pkg.license === 'string' && client.mapLicence ? client.mapLicence(pkg.license) : pkg.license;
        const ownText = typeof raw === 'string' ? cleanLicence(raw) : null;
        if (ownText !== null) {
          const own = judgeLicence(ownText, allow).finding;
          return own ? [own] : [];
        }
        const info = await client.info(pkg);
        if (!info?.found) return [];
        const finding = judgeLicence(info.license, allow).finding;
        return finding ? [finding] : [];
      }
      const versions = await registryVersions(pkg);
      const own = typeof pkg.license === 'string' ? cleanLicence(pkg.license) : null;
      const text = own ?? (versions ? registryLicence(versions, pkg.version) : null);
      const { tier, finding } = judgeLicence(text, allow);
      /** @type {Finding[]} */
      const findings = finding ? [finding] : [];
      if (versions && tier !== 'approved') {
        const previous = previousRelease(versions, pkg.version);
        const before = previous === null ? null : registryLicence(versions, previous);
        if (before !== null && judgeLicence(before, allow).tier === 'approved') {
          findings.push(warn(CHANGED_POINTS, CHANGED_REASON));
        }
      }
      return findings;
    },
  };
}
