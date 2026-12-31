/**
 * Checks each lockfile entry against the npm registry for existence, hash,
 * tarball URL, and age. See ADR-0015.
 */

import { unhashedSource } from '../score.mjs';
import { mapLimit } from '../limit.mjs';
import { IDENTITY_ECOSYSTEMS } from '../ecosystems.mjs';

/** @typedef {import('../score.mjs').PackageVersion} PackageVersion */
/** @typedef {import('../score.mjs').Finding} Finding */
/** @typedef {import('../score.mjs').Severity} Severity */
/** @typedef {import('../score.mjs').Check} Check */
/**
 * The packument the registry client gives for one name.
 * @typedef {{ found: false, versions?: undefined, time?: undefined, maintainers?: undefined }
 *   | { found: true, versions: Record<string, any>, time: Record<string, any>, maintainers?: number | null }} Packument
 */
/**
 * @typedef {object} RegistryClient
 * @property {(name: string) => Promise<Packument>} packument Rejects with an Error whose message holds no URL.
 */

export const CHECK_ID = 'registry-identity';

/** A version under this many days old gets a warn (REQ-027). */
export const NEW_VERSION_DAYS = 7;

/** A package first published under this many days ago gets a warn (REQ-027). */
export const NEW_PACKAGE_DAYS = 30;

/** Hosts that count as the npm registry. An entry on any other host sends no request. */
export const REGISTRY_HOSTS = ['registry.npmjs.org', 'registry.yarnpkg.com'];

/** Most registry calls in flight at once in the prepare step. */
export const REGISTRY_CONCURRENCY = 8;

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_ERROR_LENGTH = 200;

/** Hash algorithms from strongest to weakest. */
const ALGORITHMS = ['sha512', 'sha384', 'sha256', 'sha1'];

const SRI_TOKEN = /^(sha1|sha256|sha384|sha512)-([A-Za-z0-9+/]+={0,2})$/;
const SHASUM = /^[0-9a-f]{40}$/i;

/** The skip reason for an entry on a host other than the npm registry. */
export const OTHER_HOST_REASON = 'resolved from another registry host: identity not checked';
const NO_URL_REASON = 'no resolved URL: identity not checked, as the registry is unknown';
/** The reason of the hidden install payload block (ADR-0104). */
export const HIDDEN_INSTALL_REASON = 'install script decodes and runs hidden code that loads child_process or the network';
/** The reason of the young gem content block (ADR-0107). */
export const GEM_CONTENT_REASON = `gem under ${NEW_PACKAGE_DAYS} days old downloads and runs code from extconf.rb or rubygems_plugin.rb`;
/** The reason of the young PyPI content block (ADR-0106). */
export const PYPI_CONTENT_REASON = `package under ${NEW_PACKAGE_DAYS} days old downloads and runs code from setup.py or runs code from a .pth file`;
/** The reason of the install exfiltration block (ADR-0105). */
export const EXFILTRATION_REASON = 'install script sends environment data, command output, or a credential file to the network';
/** The reason of the campaign block (ADR-0108). */
export const CAMPAIGN_REASON = `package under ${NEW_PACKAGE_DAYS} days old copies the code of a known malware campaign`;

/** The reason of the young npm redirect block (ADR-0099). */
export const YOUNG_REDIRECT_REASON = `package under ${NEW_PACKAGE_DAYS} days old with 1 maintainer sends the browser to an outside URL from its entry file`;

/** The reason of the young npm malware block (ADR-0088). */
export const YOUNG_MALWARE_REASON = `package under ${NEW_PACKAGE_DAYS} days old with 1 maintainer runs an install script in a version under ${NEW_VERSION_DAYS} days old`;
const COPIES_DIFFER_REASON = 'copies of this version in the lockfile carry different hashes or URLs';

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
 * Parses a URL, or returns null when it does not parse.
 * @param {string} value
 * @returns {URL | null}
 */
function parseUrl(value) {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

/**
 * Returns the reason the check skips an entry, or null when it checks it.
 * A git, `file:`, `link:`, bundled, or other-host entry sends no request.
 * @param {PackageVersion} pkg
 * @returns {string | null}
 */
export function skipReason(pkg) {
  const source = unhashedSource(pkg);
  if (source) return `${source} entry: identity not checked against the npm registry`;
  if (typeof pkg.resolved !== 'string') return NO_URL_REASON;
  const url = parseUrl(pkg.resolved);
  if (
    !url ||
    (url.protocol !== 'https:' && url.protocol !== 'http:') ||
    !REGISTRY_HOSTS.includes(url.hostname.replace(/\.$/, '')) ||
    url.port !== ''
  ) {
    return OTHER_HOST_REASON;
  }
  return null;
}

/**
 * Adds the SRI digests of an integrity string to a map of digest sets by algorithm.
 * Any `?opts` suffix on a token is dropped.
 * @param {unknown} integrity
 * @param {Map<string, Set<string>>} digests
 */
function addSriDigests(integrity, digests) {
  if (typeof integrity !== 'string') return;
  for (const raw of integrity.split(/\s+/)) {
    const match = SRI_TOKEN.exec(raw.split('?')[0]);
    if (!match) continue;
    const [, algorithm, digest] = match;
    if (!digests.has(algorithm)) digests.set(algorithm, new Set());
    digests.get(algorithm)?.add(digest);
  }
}

/**
 * Compares the lockfile hash with the registry `dist` fields.
 * The verdict is `match` when every shared algorithm shares a digest, `differ` when a shared
 * algorithm shares none, and `none` when the lockfile has no SRI token or no algorithm is shared.
 * @param {PackageVersion} pkg
 * @param {any} dist
 * @returns {{ verdict: 'match' | 'differ' | 'none', hashed: boolean, algorithm?: string }}
 *   `hashed` is true when the lockfile has an SRI token. `algorithm` names the first one that differs.
 */
function compareHashes(pkg, dist) {
  /** @type {Map<string, Set<string>>} */
  const lockfile = new Map();
  addSriDigests(pkg.integrity, lockfile);
  if (lockfile.size === 0) return { verdict: 'none', hashed: false };
  /** @type {Map<string, Set<string>>} */
  const registry = new Map();
  addSriDigests(dist?.integrity, registry);
  const shasum = dist?.shasum;
  if (typeof shasum === 'string' && SHASUM.test(shasum)) {
    addSriDigests(`sha1-${Buffer.from(shasum, 'hex').toString('base64')}`, registry);
  }
  const shared = ALGORITHMS.filter((algorithm) => lockfile.has(algorithm) && registry.has(algorithm));
  if (shared.length === 0) return { verdict: 'none', hashed: true };
  for (const algorithm of shared) {
    const ours = /** @type {Set<string>} */ (lockfile.get(algorithm));
    const theirs = /** @type {Set<string>} */ (registry.get(algorithm));
    // npm accepts a tarball that matches any one digest, so every lockfile digest must come from the registry.
    if (![...ours].every((digest) => theirs.has(digest))) return { verdict: 'differ', hashed: true, algorithm };
  }
  return { verdict: 'match', hashed: true };
}

/**
 * Compares the lockfile hash with the registry `dist` fields. It does no I/O.
 * It gives `match` when the registry holds every lockfile digest of each shared algorithm,
 * `differ` when it lacks one, and `none` when the lockfile has no SRI token or no algorithm is shared.
 * @param {PackageVersion} pkg
 * @param {any} dist
 * @returns {'match' | 'differ' | 'none'}
 */
export function hashVerdict(pkg, dist) {
  return compareHashes(pkg, dist).verdict;
}

/**
 * Turns the hash comparison into findings.
 * @param {PackageVersion} pkg
 * @param {any} dist
 * @returns {Finding[]}
 */
function hashFindings(pkg, dist) {
  const { verdict, hashed, algorithm } = compareHashes(pkg, dist);
  if (verdict === 'differ') return [finding('block', 100, `lockfile ${algorithm} hash differs from the npm registry`)];
  if (verdict === 'none' && hashed) return [finding('info', 0, 'no hash algorithm shared with the npm registry')];
  return [];
}

/**
 * Decodes the percent codes of a URL path, or returns it as it is when a code is not valid.
 * @param {string} pathname
 * @returns {string}
 */
function decodePath(pathname) {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

/**
 * Compares the tarball URL with the name and version of the entry.
 * @param {PackageVersion} pkg
 * @returns {Finding[]}
 */
function urlFindings(pkg) {
  if (typeof pkg.resolved !== 'string' || skipReason(pkg) !== null) return [];
  const url = /** @type {URL} */ (parseUrl(pkg.resolved));
  const base = pkg.name.startsWith('@') ? pkg.name.slice(pkg.name.indexOf('/') + 1) : pkg.name;
  const expected = `/${pkg.name}/-/${base}-${pkg.version}.tgz`;
  const actual = decodePath(url.pathname);
  /** @type {Finding[]} */
  const findings = [];
  if (actual !== expected || url.search !== '' || url.hash !== '') {
    findings.push(finding('block', 80, 'resolved URL names another package or version than the lockfile entry'));
  }
  if (url.protocol === 'http:') findings.push(finding('warn', 20, 'resolved URL uses plain HTTP'));
  return findings;
}

/**
 * Returns the age in whole days of a date in the packument, or null when it is missing or invalid.
 * A date in the future counts as 0 days.
 * @param {any} time
 * @param {string} key
 * @param {number} nowMs
 * @returns {number | null}
 */
function ageInDays(time, key, nowMs) {
  if (!time || typeof time !== 'object' || !Object.hasOwn(time, key)) return null;
  const value = time[key];
  if (typeof value !== 'string') return null;
  const published = Date.parse(value);
  if (Number.isNaN(published)) return null;
  return Math.floor(Math.max(0, nowMs - published) / DAY_MS);
}

/**
 * Formats a count of days with the singular for 1.
 * @param {number} days
 * @returns {string}
 */
function daysText(days) {
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}

/**
 * Warns on a new version or a new package.
 * @param {PackageVersion} pkg
 * @param {any} time
 * @param {number} nowMs
 * @returns {Finding[]}
 */
function ageFindings(pkg, time, nowMs) {
  /** @type {Finding[]} */
  const findings = [];
  const versionAge = ageInDays(time, pkg.version, nowMs);
  if (versionAge !== null && versionAge < NEW_VERSION_DAYS) {
    findings.push(finding('warn', 20, `version published ${daysText(versionAge)} ago, under ${NEW_VERSION_DAYS}`));
  }
  const packageAge = ageInDays(time, 'created', nowMs);
  if (packageAge !== null && packageAge < NEW_PACKAGE_DAYS) {
    findings.push(
      finding('warn', 20, `package first published ${daysText(packageAge)} ago, under ${NEW_PACKAGE_DAYS}`),
    );
  }
  return findings;
}

/**
 * Blocks a young package with 1 maintainer whose young version runs an install script (ADR-0088).
 * An unknown maintainer count gives no block.
 * @param {PackageVersion} pkg
 * @param {any} packument
 * @param {any} manifest
 * @param {number} nowMs
 * @returns {Finding[]}
 */
function youngMalwareFindings(pkg, packument, manifest, nowMs) {
  if (!manifest.installScripts || !youngSoleMaintainer(pkg, packument, nowMs)) return [];
  return [finding('block', 80, YOUNG_MALWARE_REASON)];
}

/**
 * Tells whether an npm version falls under the young single-maintainer gate of ADR-0088.
 * @param {PackageVersion} pkg
 * @param {any} packument
 * @param {number} nowMs
 */
function youngSoleMaintainer(pkg, packument, nowMs) {
  if (packument.maintainers !== 1) return false;
  const versionAge = ageInDays(packument.time, pkg.version, nowMs);
  const packageAge = ageInDays(packument.time, 'created', nowMs);
  if (versionAge === null || packageAge === null) return false;
  return versionAge < NEW_VERSION_DAYS && packageAge < NEW_PACKAGE_DAYS;
}

/**
 * Tells whether an npm package is under the package age gate with 1 maintainer, at any version age (ADR-0099).
 * A one-version malicious package keeps its signal after the version gate of ADR-0088 ends.
 * @param {any} packument
 * @param {number} nowMs
 */
function youngSolePackage(packument, nowMs) {
  if (packument.maintainers !== 1) return false;
  const packageAge = ageInDays(packument.time, 'created', nowMs);
  return packageAge !== null && packageAge < NEW_PACKAGE_DAYS;
}

/**
 * Returns the tarball paths Node may load for a `main` value, or `index.js` with none, then the exact
 * paths of the root export (ADR-0099, REQ-180).
 * @param {string | null | undefined} main
 * @param {string[] | undefined} [exportsEntries]
 * @returns {string[]}
 */
export function entryCandidates(main, exportsEntries = []) {
  let paths = ['index.js'];
  if (typeof main === 'string' && main !== '') {
    const path = main.replace(/^(?:\.\/)+/, '').replace(/\/+$/, '');
    paths = [path, `${path}.js`, `${path}/index.js`];
  }
  const extra = Array.isArray(exportsEntries) ? exportsEntries : [];
  return [...new Set([...paths, ...extra])];
}

/**
 * Returns the hex digest of the first sha512 in an SRI string, or null.
 * @param {unknown} integrity
 */
function firstSha512Hex(integrity) {
  if (typeof integrity !== 'string') return null;
  const match = /(?:^|\s)sha512-([A-Za-z0-9+/]+={0,2})(?:\s|$)/.exec(integrity);
  return match ? Buffer.from(match[1], 'base64').toString('hex') : null;
}

/**
 * Returns the identity and age findings for one entry and its packument. It does no I/O.
 * A missing name, version list, or version stops the rules early.
 * @param {PackageVersion} pkg
 * @param {Packument} packument
 * @param {number} nowMs The scan time in milliseconds.
 * @returns {Finding[]}
 */
export function identityFindings(pkg, packument, nowMs) {
  if (!packument.found) {
    // npm keeps private packages under a scope, and answers 404 to a call with no token.
    if (pkg.name.startsWith('@')) return [finding('info', 0, 'scoped package not public in the npm registry: private or missing')];
    return [finding('block', 80, 'package not found in the npm registry')];
  }
  const versions = packument.versions;
  if (!versions || typeof versions !== 'object' || Object.keys(versions).length === 0) {
    return [finding('block', 80, 'package has no versions in the npm registry')];
  }
  const manifest = Object.hasOwn(versions, pkg.version) ? versions[pkg.version] : undefined;
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    return [finding('block', 80, `version ${pkg.version} not found in the npm registry`)];
  }
  return [
    ...hashFindings(pkg, manifest.dist),
    ...urlFindings(pkg),
    ...ageFindings(pkg, packument.time, nowMs),
    ...youngMalwareFindings(pkg, packument, manifest, nowMs),
  ];
}

/** Hosts that count as PyPI for a Python record (ADR-0087). */
export const PYPI_HOSTS = ['pypi.org', 'files.pythonhosted.org'];

/** The skip reason for a Python record with no URL while public lookup is off (ADR-0087). */
const NO_LOOKUP_REASON = 'no resolved URL and public lookup off: identity not checked';

/** The skip reason for a Python record from git or another host. */
export const NOT_PYPI_REASON = 'not from PyPI: identity not checked';

/**
 * Returns why the check skips a PyPI record, or null when it reads PyPI.
 * A record with no `resolved` value counts as PyPI, as no parser records an index (ADR-0087).
 * @param {PackageVersion} pkg
 * @returns {string | null}
 */
export function pypiSkipReason(pkg) {
  if (pkg.resolved === null || pkg.resolved === undefined || pkg.resolved === '') return null;
  const url = parseUrl(pkg.resolved);
  if (!url || url.protocol !== 'https:' || !PYPI_HOSTS.includes(url.hostname)) return NOT_PYPI_REASON;
  return null;
}

/**
 * Gives the PEP 440 normal form of a version for a key match: lowercase, with no leading `v`.
 * @param {string} version
 */
const pep440Key = (version) => version.trim().toLowerCase().replace(/^v/, '');

/**
 * Returns the earliest valid upload time of a list of release files, in milliseconds, or null.
 * @param {any} files
 * @returns {number | null}
 */
function earliestUpload(files) {
  let earliest = null;
  for (const item of Array.isArray(files) ? files : []) {
    const value = item && typeof item === 'object' ? item.upload_time_iso_8601 ?? item.upload_time : undefined;
    const time = typeof value === 'string' ? Date.parse(value) : Number.NaN;
    if (!Number.isNaN(time) && (earliest === null || time < earliest)) earliest = time;
  }
  return earliest;
}

/**
 * Gives the age in whole days of a time in milliseconds. A future time counts as 0 days.
 * @param {number} time
 * @param {number} nowMs
 */
const daysSince = (time, nowMs) => Math.floor(Math.max(0, nowMs - time) / DAY_MS);

/**
 * Returns the release files of a version, matched exactly or by its PEP 440 key, or undefined.
 * @param {Record<string, any>} releases
 * @param {string} version
 * @returns {any}
 */
function versionFiles(releases, version) {
  if (Object.hasOwn(releases, version)) return releases[version];
  const key = Object.keys(releases).find((v) => pep440Key(v) === pep440Key(version));
  return key === undefined ? undefined : releases[key];
}

/**
 * Picks the release files that the content check reads: the first sdist and the first wheel (ADR-0106).
 * @param {any} files
 * @returns {{ url: string, filename: string, sha256: string }[]}
 */
export function contentFiles(files) {
  const list = (Array.isArray(files) ? files : []).filter((f) => f && typeof f.url === 'string' && typeof f.filename === 'string' && typeof f.digests?.sha256 === 'string');
  const picked = [list.find((f) => f.packagetype === 'sdist'), list.find((f) => f.packagetype === 'bdist_wheel')];
  return picked.filter((f) => f !== undefined).map((f) => ({ url: f.url, filename: f.filename, sha256: f.digests.sha256 }));
}

/**
 * Returns the identity and age findings for one PyPI record and its project JSON (ADR-0087). It does no I/O.
 * @param {PackageVersion} pkg
 * @param {{ found: false } | { found: true, releases: Record<string, any> }} project
 * @param {number} nowMs The scan time in milliseconds.
 * @returns {Finding[]}
 */
export function pypiIdentityFindings(pkg, project, nowMs) {
  if (!project.found) return [finding('block', 80, 'package not found on PyPI')];
  const releases = project.releases && typeof project.releases === 'object' ? project.releases : {};
  const files = versionFiles(releases, pkg.version);
  if (!Array.isArray(files) || files.length === 0) {
    return [finding('block', 80, `version ${pkg.version} not found on PyPI`)];
  }
  /** @type {Finding[]} */
  const findings = [];
  const versionTime = earliestUpload(files);
  if (versionTime !== null && daysSince(versionTime, nowMs) < NEW_VERSION_DAYS) {
    const days = daysSince(versionTime, nowMs);
    findings.push(finding('warn', 20, `version published ${daysText(days)} ago, under ${NEW_VERSION_DAYS}`));
  }
  const projectTime = earliestUpload(Object.values(releases).flat());
  if (projectTime !== null && daysSince(projectTime, nowMs) < NEW_PACKAGE_DAYS) {
    const days = daysSince(projectTime, nowMs);
    findings.push(finding('warn', 20, `package first published ${daysText(days)} ago, under ${NEW_PACKAGE_DAYS}`));
  }
  return findings;
}

/** Gives the ecosystem of a record. A record with none is an npm record. @param {PackageVersion} pkg @returns {string} */
const ecosystemOf = (pkg) => /** @type {any} */ (pkg).ecosystem ?? 'npm';

/**
 * Compares a non-npm lockfile hash with the hash its registry publishes (ADR-0070).
 * A client that names its `algorithms` gets no read for a record with no token of one of them (ADR-0075).
 * @param {PackageVersion} pkg
 * @param {{ source: string, comparesUrl?: boolean, algorithms?: string[], covers(pkg: any): boolean, hashes(pkg: any): Promise<{ found: boolean, integrity: string | null, url?: string }> }} data
 * @returns {Promise<Finding[]>}
 */
async function registryHashFindings(pkg, data) {
  if (!data.covers(pkg)) return [finding('info', 0, `not from ${data.source}: identity not checked`)];
  const hashed = typeof pkg.integrity === 'string' && pkg.integrity !== '';
  if (!hashed && !data.comparesUrl) return [];
  if (data.algorithms && !/** @type {string} */ (pkg.integrity).split(/\s+/).some((token) => data.algorithms?.includes(token.split('-')[0]))) return [];
  let result;
  try {
    result = await data.hashes(pkg);
  } catch (error) {
    const message = String(/** @type {any} */ (error)?.message ?? error).slice(0, MAX_ERROR_LENGTH);
    return [finding('info', 0, `${data.source} lookup failed: ${message}`)];
  }
  if (!result.found) return [finding('info', 0, `version not found on ${data.source}`)];
  if (result.url && pkg.resolved !== result.url) return [finding('block', 80, `resolved URL differs from ${data.source}`)];
  if (!hashed || !result.integrity) return [];
  const { verdict, algorithm } = compareHashes(pkg, { integrity: result.integrity });
  if (verdict === 'differ') return [finding('block', 100, `lockfile ${algorithm} hash differs from ${data.source}`)];
  if (verdict === 'none') return [finding('info', 0, `no hash algorithm shared with ${data.source}`)];
  return [];
}

/**
 * Creates the check. Its prepare step warms the client cache with one call per name.
 * A PyPI record reads the `pypi` project client when one is given (ADR-0087).
 * @param {{ client: RegistryClient, now?: () => Date, hashes?: Map<string, any>, pypi?: { project(name: string): Promise<any> } | null, publicLookup?: boolean, tarballs?: { summary(name: string, version: string, sha512Hex: string): Promise<{ redirectFiles: string[], campaignFiles?: string[], hiddenInstallFiles?: string[], exfiltratingInstallFiles?: string[] }> } | null, pypiArchives?: { summary(file: { url: string, filename: string, sha256: string }): Promise<{ installDownloadFiles: string[], hiddenPthFiles: string[] }> } | null, gemArchives?: { content(name: string, version: string): Promise<{ installDownloadFiles: string[] } | null> } | null }} options
 * @returns {Check}
 */
export function createRegistryIdentityCheck({ client, now = () => new Date(), hashes = new Map(), pypi = null, publicLookup = true, tarballs = null, pypiArchives = null, gemArchives = null }) {
  /**
   * Blocks a gem version under 30 days old whose `.gem` downloads and runs code at install (ADR-0107).
   * The client gives null for an older gem, and a failed read gives an info finding.
   * @param {PackageVersion} pkg
   * @returns {Promise<Finding[]>}
   */
  async function gemContentFindings(pkg) {
    if (!gemArchives || ecosystemOf(pkg) !== 'gem') return [];
    try {
      const summary = await gemArchives.content(pkg.name, pkg.version);
      return summary && summary.installDownloadFiles.length > 0 ? [finding('block', 100, GEM_CONTENT_REASON)] : [];
    } catch (error) {
      const message = String(/** @type {any} */ (error)?.message ?? error).slice(0, MAX_ERROR_LENGTH);
      return [finding('info', 0, `RubyGems file read failed: ${message}`)];
    }
  }

  /**
   * Blocks a PyPI version of a package under 30 days old whose sdist or first wheel holds an install signal (ADR-0106).
   * An older package reads no file, and a failed read gives an info finding.
   * @param {PackageVersion} pkg
   * @param {any} project
   * @param {number} nowMs
   * @returns {Promise<Finding[]>}
   */
  async function pypiContentFindings(pkg, project, nowMs) {
    if (!pypiArchives || !project?.found) return [];
    const releases = project.releases && typeof project.releases === 'object' ? project.releases : {};
    const firstUpload = earliestUpload(Object.values(releases).flat());
    if (firstUpload === null || daysSince(firstUpload, nowMs) >= NEW_PACKAGE_DAYS) return [];
    try {
      for (const file of contentFiles(versionFiles(releases, pkg.version))) {
        const { installDownloadFiles, hiddenPthFiles } = await pypiArchives.summary(file);
        if (installDownloadFiles.length > 0 || hiddenPthFiles.length > 0) return [finding('block', 100, PYPI_CONTENT_REASON)];
      }
    } catch (error) {
      const message = String(/** @type {any} */ (error)?.message ?? error).slice(0, MAX_ERROR_LENGTH);
      return [finding('info', 0, `PyPI file read failed: ${message}`)];
    }
    return [];
  }

  /**
   * Blocks a version whose install script runs a file that hides a payload or sends secrets, at any age (ADR-0104, ADR-0105).
   * It reads the tarball only for a version with an install script, and a failed read gives an info finding.
   * @param {PackageVersion} pkg
   * @param {Packument} packument
   * @returns {Promise<Finding[]>}
   */
  async function hiddenInstallFindings(pkg, packument) {
    if (!tarballs || !packument.found || !packument.versions || !Object.hasOwn(packument.versions, pkg.version)) return [];
    const manifest = /** @type {any} */ (packument.versions)[pkg.version];
    if (!manifest || typeof manifest !== 'object' || !manifest.installScripts) return [];
    const digest = firstSha512Hex(manifest.dist?.integrity);
    if (!digest) return [];
    try {
      const { hiddenInstallFiles = [], exfiltratingInstallFiles = [] } = await tarballs.summary(pkg.name, pkg.version, digest);
      return [
        ...(hiddenInstallFiles.length > 0 ? [finding('block', 100, HIDDEN_INSTALL_REASON)] : []),
        ...(exfiltratingInstallFiles.length > 0 ? [finding('block', 100, EXFILTRATION_REASON)] : []),
      ];
    } catch (error) {
      const message = String(/** @type {any} */ (error)?.message ?? error).slice(0, MAX_ERROR_LENGTH);
      return [finding('info', 0, `tarball read failed: ${message}`)];
    }
  }

  /**
   * Blocks a version of a package under 30 days old whose tarball copies a seeded campaign shape (ADR-0108).
   * A failed read gives an info finding only when no other tarball rule reads this version, so it shows once.
   * @param {PackageVersion} pkg
   * @param {Packument} packument
   * @param {number} nowMs
   * @returns {Promise<Finding[]>}
   */
  async function campaignFindings(pkg, packument, nowMs) {
    if (!tarballs || !packument.found || !packument.versions || !Object.hasOwn(packument.versions, pkg.version)) return [];
    const manifest = /** @type {any} */ (packument.versions)[pkg.version];
    if (!manifest || typeof manifest !== 'object') return [];
    const packageAge = ageInDays(packument.time, 'created', nowMs);
    if (packageAge === null || packageAge >= NEW_PACKAGE_DAYS) return [];
    const digest = firstSha512Hex(manifest.dist?.integrity);
    if (!digest) return [];
    try {
      const { campaignFiles = [] } = await tarballs.summary(pkg.name, pkg.version, digest);
      return campaignFiles.length > 0 ? [finding('block', 100, CAMPAIGN_REASON)] : [];
    } catch (error) {
      if (manifest.installScripts || youngSolePackage(packument, nowMs)) return [];
      const message = String(/** @type {any} */ (error)?.message ?? error).slice(0, MAX_ERROR_LENGTH);
      return [finding('info', 0, `tarball read failed: ${message}`)];
    }
  }

  /**
   * Blocks a young single-maintainer version with no install script whose entry file redirects the page (ADR-0099).
   * It reads the tarball only inside the gate, and a failed read gives an info finding.
   * @param {PackageVersion} pkg
   * @param {Packument} packument
   * @param {number} nowMs
   * @returns {Promise<Finding[]>}
   */
  async function youngRedirectFindings(pkg, packument, nowMs) {
    if (!tarballs || !packument.found || !packument.versions || !Object.hasOwn(packument.versions, pkg.version)) return [];
    const manifest = /** @type {any} */ (packument.versions)[pkg.version];
    if (!manifest || typeof manifest !== 'object' || manifest.installScripts) return [];
    if (!youngSolePackage(packument, nowMs)) return [];
    const digest = firstSha512Hex(manifest.dist?.integrity);
    if (!digest) return [];
    try {
      const { redirectFiles } = await tarballs.summary(pkg.name, pkg.version, digest);
      const entry = entryCandidates(manifest.main, manifest.exportsEntries);
      return redirectFiles.some((file) => entry.includes(file)) ? [finding('block', 80, YOUNG_REDIRECT_REASON)] : [];
    } catch (error) {
      const message = String(/** @type {any} */ (error)?.message ?? error).slice(0, MAX_ERROR_LENGTH);
      return [finding('info', 0, `tarball read failed: ${message}`)];
    }
  }

  /**
   * Returns why the check skips a PyPI record, or null. With public lookup off, a record with no URL may be private.
   * @param {PackageVersion} pkg
   */
  function pypiSkip(pkg) {
    if (!publicLookup && !pkg.resolved) return NO_LOOKUP_REASON;
    return pypiSkipReason(pkg);
  }

  /**
   * Returns the PyPI findings of one record, or an info finding when the read fails.
   * @param {PackageVersion} pkg
   * @returns {Promise<Finding[]>}
   */
  async function pypiFindings(pkg) {
    const skip = pypiSkip(pkg);
    if (skip) return [finding('info', 0, skip)];
    if (!pypi) return [finding('info', 0, 'no PyPI client: identity not checked')];
    try {
      const project = await pypi.project(pkg.name);
      const nowMs = now().getTime();
      return [...pypiIdentityFindings(pkg, project, nowMs), ...(await pypiContentFindings(pkg, project, nowMs))];
    } catch (error) {
      const message = String(/** @type {any} */ (error)?.message ?? error).slice(0, MAX_ERROR_LENGTH);
      return [finding('info', 0, `PyPI lookup failed: ${message}`)];
    }
  }

  return {
    ecosystems: IDENTITY_ECOSYSTEMS,
    id: CHECK_ID,

    /**
     * Fetches each checked name once, with at most REGISTRY_CONCURRENCY calls in flight.
     * It never throws.
     * @param {PackageVersion[]} packages
     */
    async prepare(packages) {
      const npmish = packages.filter((pkg) => ecosystemOf(pkg) !== 'pypi');
      const names = [...new Set(npmish.filter((pkg) => !hashes.has(ecosystemOf(pkg)) && skipReason(pkg) === null).map((pkg) => pkg.name))];
      const pypiNames = pypi
        ? [...new Set(packages.filter((pkg) => ecosystemOf(pkg) === 'pypi' && pypiSkip(pkg) === null).map((pkg) => pkg.name))]
        : [];
      try {
        await mapLimit(names, REGISTRY_CONCURRENCY, (name) => client.packument(name).catch(() => null));
        await mapLimit(pypiNames, REGISTRY_CONCURRENCY, (name) => /** @type {Promise<any>} */ (pypi?.project(name).catch(() => null)));
      } catch {
        // The run step reports each failure per package.
      }
    },

    /**
     * Returns the findings for one entry, or an info finding when the lookup fails.
     * @param {PackageVersion} pkg
     * @returns {Promise<Finding[]>}
     */
    async run(pkg) {
      // A forged copy blocks whatever its source, as the lockfile alone shows it.
      const copies = pkg.copiesDiffer === true ? [finding('block', 100, COPIES_DIFFER_REASON)] : [];
      if (ecosystemOf(pkg) === 'pypi') return [...copies, ...(await pypiFindings(pkg))];
      const data = hashes.get(ecosystemOf(pkg));
      if (data) {
        const found = await registryHashFindings(pkg, data);
        return [...copies, ...found, ...(data.covers(pkg) ? await gemContentFindings(pkg) : [])];
      }
      const skip = skipReason(pkg);
      if (skip) return [...copies, finding('info', 0, skip)];
      /** @type {Packument} */
      let result;
      try {
        result = await client.packument(pkg.name);
      } catch (error) {
        const message = String(/** @type {any} */ (error)?.message ?? error).slice(0, MAX_ERROR_LENGTH);
        return [...copies, finding('info', 0, `npm registry lookup failed: ${message}`)];
      }
      const nowMs = now().getTime();
      return [...copies, ...identityFindings(pkg, result, nowMs), ...(await youngRedirectFindings(pkg, result, nowMs)), ...(await hiddenInstallFindings(pkg, result)), ...(await campaignFindings(pkg, result, nowMs))];
    },
  };
}
