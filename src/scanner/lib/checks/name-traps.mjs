/**
 * Flags a name that imitates a popular package, and a private-host name with a public twin.
 * See ADR-0016.
 */

import { unhashedSource } from '../score.mjs';
import { mapLimit } from '../limit.mjs';
import { OTHER_HOST_REASON, REGISTRY_CONCURRENCY, hashVerdict, skipReason } from './registry-identity.mjs';
import { NPM_ONLY } from '../ecosystems.mjs';

/** @typedef {import('../score.mjs').PackageVersion} PackageVersion */
/** @typedef {import('../score.mjs').Finding} Finding */
/** @typedef {import('../score.mjs').Severity} Severity */
/** @typedef {import('../score.mjs').Check} Check */
/** @typedef {import('./registry-identity.mjs').RegistryClient} RegistryClient */
/**
 * The popular names. `all` holds every name and `top` the typosquat targets in rank order.
 * @typedef {{ all: Set<string>, top: string[] }} PopularList
 */
/**
 * @typedef {object} PopularClient
 * @property {() => Promise<PopularList>} load Rejects with an Error whose message is safe to show.
 */
/**
 * The lookup tables for one popular list.
 * @typedef {object} PopularIndex
 * @property {Map<string, number[]>} stripped Top indexes by name without separators.
 * @property {Map<number, number[]>} byLength Top indexes by name length.
 */

export const CHECK_ID = 'name-traps';

/** A name or target under this many characters never matches (REQ-030). */
export const MIN_NAME_LENGTH = 4;

/** Points for a typosquat warn (REQ-030). */
export const TYPOSQUAT_POINTS = 40;

/** Points for a dependency confusion warn (REQ-031). */
export const CONFUSION_POINTS = 40;

const MAX_ERROR_LENGTH = 200;

const NOT_PUBLIC_REASON =
  'name is not on the public npm registry: use a scope you own or publish a placeholder, to block dependency confusion';
const SCOPED_NOT_PUBLIC_REASON =
  'name is not on the public npm registry: claim the scope on the public npm registry, to block dependency confusion';
const CONFUSION_REASON = 'name also exists on the public npm registry with other content: dependency confusion risk';

/** @type {WeakMap<PopularList, PopularIndex>} */
const indexes = new WeakMap();

/**
 * Builds one finding of this check.
 * @param {Severity} severity
 * @param {number} points
 * @param {string} reason
 * @returns {Finding}
 */
function finding(severity, points, reason) {
  return { checkId: CHECK_ID, severity, points, reason };
}

/**
 * Gives the message of an error, cut to a safe length.
 * @param {any} error
 * @returns {string}
 */
function errorMessage(error) {
  return String(error?.message ?? error).slice(0, MAX_ERROR_LENGTH);
}

/**
 * True when the two strings sit exactly one edit apart. An edit is one insert, delete,
 * substitution, or swap of two adjacent characters. It runs in linear time.
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
export function oneEdit(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  let i = 0;
  while (i < short.length && short[i] === long[i]) i += 1;
  if (short.length !== long.length) return short.slice(i) === long.slice(i + 1);
  if (short.slice(i + 1) === long.slice(i + 1)) return true;
  return short[i] === long[i + 1] && short[i + 1] === long[i] && short.slice(i + 2) === long.slice(i + 2);
}

/**
 * Drops every `-`, `_`, and `.` from a name.
 * @param {string} name
 * @returns {string}
 */
export function stripSeparators(name) {
  return name.replace(/[-_.]/g, '');
}

/**
 * Builds the lookup tables for a popular list once, and caches them by list.
 * @param {PopularList} popular
 * @returns {PopularIndex}
 */
function indexOf(popular) {
  const cached = indexes.get(popular);
  if (cached) return cached;
  /** @type {PopularIndex} */
  const index = { stripped: new Map(), byLength: new Map() };
  popular.top.forEach((target, rank) => {
    if (target.length < MIN_NAME_LENGTH) return;
    const key = stripSeparators(target);
    if (!index.stripped.has(key)) index.stripped.set(key, []);
    index.stripped.get(key)?.push(rank);
    if (!index.byLength.has(target.length)) index.byLength.set(target.length, []);
    index.byLength.get(target.length)?.push(rank);
  });
  indexes.set(popular, index);
  return index;
}

/**
 * Returns the popular name that a name imitates, or null. A name on the full list,
 * a scoped name, or a name under MIN_NAME_LENGTH never matches. The first match in
 * `top` order wins.
 * @param {string} name
 * @param {PopularList} popular
 * @returns {string | null}
 */
export function nearMiss(name, popular) {
  if (popular.all.has(name) || name.startsWith('@') || name.length < MIN_NAME_LENGTH) return null;
  const index = indexOf(popular);
  let best = Infinity;
  const key = stripSeparators(name);
  if (key.length >= MIN_NAME_LENGTH) {
    for (const rank of index.stripped.get(key) ?? []) {
      if (popular.top[rank] !== name) {
        best = rank;
        break;
      }
    }
  }
  for (const length of [name.length - 1, name.length, name.length + 1]) {
    for (const rank of index.byLength.get(length) ?? []) {
      if (rank >= best) break;
      if (oneEdit(name, popular.top[rank])) {
        best = rank;
        break;
      }
    }
  }
  return best === Infinity ? null : popular.top[best];
}

/**
 * Creates the check. It gets its clients by injection.
 * @param {{ popular: PopularClient, registry: RegistryClient, publicLookup?: boolean }} options
 *   With `publicLookup` false, no private-host name reaches the public registry.
 * @returns {Check}
 */
export function createNameTrapsCheck({ popular, registry, publicLookup = true }) {
  /** @type {Promise<PopularList> | null} */
  let loading = null;

  /**
   * Starts the popular list load once, and gives the same promise on every call.
   * @returns {Promise<PopularList>}
   */
  function loadPopular() {
    if (!loading) {
      loading = Promise.resolve().then(() => popular.load());
      loading.catch(() => {});
    }
    return loading;
  }

  /**
   * Returns the typosquat findings for one entry.
   * @param {PackageVersion} pkg
   * @returns {Promise<Finding[]>}
   */
  async function typosquatFindings(pkg) {
    // npm fetches a git, local, or bundled entry by its URL or path, never by name.
    if (unhashedSource(pkg) !== null) return [];
    /** @type {PopularList} */
    let list;
    try {
      list = await loadPopular();
    } catch (error) {
      return [finding('info', 0, `popular package list unavailable: ${errorMessage(error)}`)];
    }
    const target = nearMiss(pkg.name, list);
    if (target === null) return [];
    if (oneEdit(pkg.name, target)) {
      return [finding('warn', TYPOSQUAT_POINTS, `name is one edit from popular package ${target}`)];
    }
    return [finding('warn', TYPOSQUAT_POINTS, `name matches popular package ${target} without separators`)];
  }

  /**
   * Returns the dependency confusion findings for one entry.
   * @param {PackageVersion} pkg
   * @returns {Promise<Finding[]>}
   */
  async function confusionFindings(pkg) {
    if (!publicLookup || skipReason(pkg) !== OTHER_HOST_REASON) return [];
    /** @type {import('./registry-identity.mjs').Packument} */
    let result;
    try {
      result = await registry.packument(pkg.name);
    } catch (error) {
      return [finding('info', 0, `npm registry lookup failed: ${errorMessage(error)}`)];
    }
    if (!result.found) return [finding('info', 0, pkg.name.startsWith('@') ? SCOPED_NOT_PUBLIC_REASON : NOT_PUBLIC_REASON)];
    const versions = result.versions;
    const manifest =
      versions && typeof versions === 'object' && Object.hasOwn(versions, pkg.version) ? versions[pkg.version] : undefined;
    // A public copy with the same version and hash is a mirror.
    if (manifest && hashVerdict(pkg, manifest.dist) === 'match') return [];
    return [finding('warn', CONFUSION_POINTS, CONFUSION_REASON)];
  }

  return {
    ecosystems: NPM_ONLY,
    id: CHECK_ID,

    /**
     * Starts the popular list load and warms the registry cache for private-host names.
     * It never throws.
     * @param {PackageVersion[]} packages
     */
    async prepare(packages) {
      const load = loadPopular().catch(() => null);
      if (publicLookup) {
        const names = [...new Set(packages.filter((pkg) => skipReason(pkg) === OTHER_HOST_REASON).map((pkg) => pkg.name))];
        try {
          await mapLimit(names, REGISTRY_CONCURRENCY, (name) => registry.packument(name).catch(() => null));
        } catch {
          // The run step reports each failure per package.
        }
      }
      await load;
    },

    /**
     * Returns the typosquat findings, then the confusion findings, for one entry.
     * @param {PackageVersion} pkg
     * @returns {Promise<Finding[]>}
     */
    async run(pkg) {
      return [...(await typosquatFindings(pkg)), ...(await confusionFindings(pkg))];
    },
  };
}
