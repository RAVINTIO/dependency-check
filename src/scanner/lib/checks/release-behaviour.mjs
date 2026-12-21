// The release-behaviour check: compares each version with its previous release.
// See ADR-0020 for each rule.
import { compareVersions } from '../semver.mjs';
import { skipReason } from './registry-identity.mjs';
import { NPM_ONLY } from '../ecosystems.mjs';

/** @typedef {import('../score.mjs').PackageVersion} PackageVersion */
/** @typedef {import('../score.mjs').Finding} Finding */
/** @typedef {import('../score.mjs').Check} Check */
/** @typedef {import('./registry-identity.mjs').RegistryClient} RegistryClient */

export const CHECK_ID = 'release-behaviour';

export const SCRIPT_ADDED_POINTS = 40;
/** Each weak sign adds these points. One alone stays under the warn threshold of 20. */
export const WEAK_POINTS = 10;
/** A size jump needs this many times the previous size. */
export const SIZE_FACTOR = 5;
/** A size jump also needs this many more bytes. */
export const SIZE_GROWTH_BYTES = 1_000_000;
/** A weak sign counts only for a version published within this many days. */
export const RECENT_DAYS = 365;
const DAY_MS = 86_400_000;
/** The most dependency names that one reason lists. */
export const MAX_LISTED_NAMES = 3;

export const SCRIPT_ADDED_REASON = 'install script added since the previous release';
export const SCRIPT_CHANGED_REASON = 'install script changed since the previous release';
export const NEW_PUBLISHER_REASON = 'published by an account with no earlier release';
export const SIZE_JUMP_REASON = `unpacked size over ${SIZE_FACTOR} times the previous release`;

/** npm trusted publishing names this account on a version that GitHub Actions published. */
const TRUSTED_PUBLISHER = 'GitHub Actions';
const SEMVER = /^(\d+)\.(\d+)\.(\d+)(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$/;
// Old npm names may hold capitals, as in JSONStream. Nothing here can form Markdown or HTML.
const PACKAGE_NAME = /^(?:@[a-z0-9~-][a-z0-9._~-]*\/)?[A-Za-z0-9~-][A-Za-z0-9._~-]*$/;
const MAX_NAME_LENGTH = 214;

/**
 * @param {number} points
 * @param {string} reason
 * @returns {Finding}
 */
function warn(points, reason) {
  return { checkId: CHECK_ID, severity: 'warn', points, reason };
}

/** @param {string} version */
const isPrerelease = (version) => SEMVER.exec(version)?.[4] !== undefined;

/**
 * Returns the previous release of a version: the highest lower version in semver order.
 * A stable version skips prereleases. Keys that are not semver never count.
 * @param {Record<string, unknown>} versions
 * @param {string} version
 * @returns {string | null}
 */
export function previousRelease(versions, version) {
  if (!SEMVER.test(version)) return null;
  const stable = !isPrerelease(version);
  let best = null;
  for (const other of Object.keys(versions)) {
    if (!SEMVER.test(other) || (stable && isPrerelease(other))) continue;
    if (compareVersions(other, version) >= 0) continue;
    if (best === null || compareVersions(other, best) > 0) best = other;
  }
  return best;
}

/**
 * Tells whether two versions share a major and minor.
 * @param {string} a
 * @param {string} b
 */
function samePatchLine(a, b) {
  const left = SEMVER.exec(a);
  const right = SEMVER.exec(b);
  const digits = (/** @type {string} */ text) => text.replace(/^0+(?=\d)/, '');
  return Boolean(left && right && digits(left[1]) === digits(right[1]) && digits(left[2]) === digits(right[2]));
}

/**
 * Returns the dependency reason: a count, and up to MAX_LISTED_NAMES names that pass the npm name pattern.
 * @param {string[]} added
 */
function dependencyReason(added) {
  const noun = added.length === 1 ? 'dependency' : 'dependencies';
  const listed = added.filter((name) => name.length <= MAX_NAME_LENGTH && PACKAGE_NAME.test(name)).slice(0, MAX_LISTED_NAMES);
  if (listed.length === 0) return `patch release adds ${added.length} ${noun}`;
  const rest = added.length - listed.length;
  const names = rest > 0 ? `${listed.join(', ')}, and ${rest} more` : listed.join(', ');
  return `patch release adds ${added.length} ${noun}: ${names}`;
}

/**
 * Tells whether the publisher released no version with an earlier publish date.
 * Returns false when the dates or earlier publishers are missing.
 * @param {Record<string, any>} versions
 * @param {Record<string, string>} time
 * @param {string} version
 * @param {string} publisher
 */
function isFirstTimePublisher(versions, time, version, publisher) {
  const own = Object.hasOwn(time, version) ? Date.parse(time[version]) : NaN;
  if (!Number.isFinite(own)) return false;
  let earlier = 0;
  for (const [other, manifest] of Object.entries(versions)) {
    if (other === version || !Object.hasOwn(time, other)) continue;
    const when = Date.parse(time[other]);
    // A release with the same publish time counts as earlier.
    if (!Number.isFinite(when) || when > own || typeof manifest?.publisher !== 'string') continue;
    if (manifest.publisher === publisher) return false;
    earlier++;
  }
  return earlier > 0;
}

/**
 * Tells whether a version came out within RECENT_DAYS of `now`. A missing or future date counts as not recent.
 * @param {Record<string, string>} time
 * @param {string} version
 * @param {number} now
 */
function isRecent(time, version, now) {
  const at = Object.hasOwn(time, version) ? Date.parse(time[version]) : NaN;
  return Number.isFinite(at) && at <= now && now - at <= RECENT_DAYS * DAY_MS;
}

/**
 * Returns the release findings for a version and its previous release, in rule order.
 * An added install script counts at any age. The weak signs count only for a recent version.
 * A hostile release seldom stays on the registry for a year, so an older change carries little weight.
 * @param {Record<string, any>} versions
 * @param {Record<string, string>} time
 * @param {string} version
 * @param {number} now The scan time, in milliseconds.
 * @returns {Finding[]}
 */
export function releaseFindings(versions, time, version, now) {
  const previous = previousRelease(versions, version);
  if (previous === null) return [];
  const current = versions[version];
  const before = versions[previous];
  if (!current || typeof current !== 'object' || !before || typeof before !== 'object') return [];

  /** @type {Finding[]} */
  const findings = [];
  const script = current.installScripts;
  const priorScript = before.installScripts;
  if (typeof script === 'string' && priorScript === null) {
    findings.push(warn(SCRIPT_ADDED_POINTS, SCRIPT_ADDED_REASON));
  }
  if (!isRecent(time, version, now)) return findings;
  if (typeof script === 'string' && typeof priorScript === 'string' && script !== priorScript) {
    findings.push(warn(WEAK_POINTS, SCRIPT_CHANGED_REASON));
  }

  const { publisher } = current;
  const trusted = publisher === TRUSTED_PUBLISHER && current.provenance === true;
  if (typeof publisher === 'string' && !trusted && isFirstTimePublisher(versions, time, version, publisher)) {
    findings.push(warn(WEAK_POINTS, NEW_PUBLISHER_REASON));
  }

  if (samePatchLine(version, previous) && Array.isArray(current.dependencies) && Array.isArray(before.dependencies)) {
    const prior = new Set(before.dependencies);
    const added = current.dependencies.filter((/** @type {unknown} */ name) => typeof name === 'string' && !prior.has(name));
    if (added.length > 0) findings.push(warn(WEAK_POINTS, dependencyReason(added)));
  }

  const size = current.unpackedSize;
  const priorSize = before.unpackedSize;
  if (typeof size === 'number' && typeof priorSize === 'number' && size > SIZE_FACTOR * priorSize && size - priorSize > SIZE_GROWTH_BYTES) {
    findings.push(warn(WEAK_POINTS, SIZE_JUMP_REASON));
  }
  return findings;
}

/**
 * Creates the release-behaviour check. It reads the packument that the registry client already caches.
 * @param {{ registry: RegistryClient, now?: () => Date }} options
 * @returns {Check}
 */
export function createReleaseBehaviourCheck({ registry, now = () => new Date() }) {
  return {
    ecosystems: NPM_ONLY,
    id: CHECK_ID,

    /**
     * Returns the release findings for one entry. A registry failure gives none, as the identity check reports it.
     * @param {PackageVersion} pkg
     * @returns {Promise<Finding[]>}
     */
    async run(pkg) {
      if (skipReason(pkg) !== null) return [];
      let packument;
      try {
        packument = await registry.packument(pkg.name);
      } catch {
        return [];
      }
      const versions = packument?.found ? packument.versions : undefined;
      if (!versions || typeof versions !== 'object' || !Object.hasOwn(versions, pkg.version)) return [];
      const time = packument.time && typeof packument.time === 'object' ? packument.time : {};
      return releaseFindings(versions, time, pkg.version, now().getTime());
    },
  };
}
