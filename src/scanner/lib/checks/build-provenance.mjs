// The build-provenance check: verifies npm provenance and flags a version that drops it.
// See ADR-0017 for each rule.
import { mapLimit } from '../limit.mjs';
import { verifyBundle } from '../sigstore.mjs';
import { TRUST_ROOT } from '../trust-root.mjs';
import { REGISTRY_CONCURRENCY, skipReason } from './registry-identity.mjs';
import { NPM_ONLY } from '../ecosystems.mjs';

/** @typedef {import('../score.mjs').PackageVersion} PackageVersion */
/** @typedef {import('../score.mjs').Finding} Finding */
/** @typedef {import('../score.mjs').Check} Check */
/** @typedef {import('./registry-identity.mjs').RegistryClient} RegistryClient */
/** @typedef {{ provenance(name: string, version: string): Promise<{ found: boolean, bundle?: unknown }> }} AttestationClient */
/** @typedef {{ status: 'ok' | 'signature' | 'trust' | 'malformed', statement: any, repo: string | null }} Verdict */
/** @typedef {(bundle: unknown, options: { root: unknown }) => Verdict} Verify */

export const CHECK_ID = 'build-provenance';

export const FORGERY_POINTS = 100;
export const SIGNER_POINTS = 80;
export const GAP_POINTS = 40;

const MAX_ERROR_LENGTH = 200;

export const VERIFIED_REASON = 'npm provenance verified';
export const DROPPED_REASON =
  'version has no npm provenance, but an earlier stable version of its release line has it: possible publish outside CI';
export const MISSING_REASON = 'npm lists provenance for this version, but the bundle is missing or unreadable';
export const SUBJECT_REASON = 'provenance subject differs from this package version or its sha512 hash';
export const SIGNATURE_REASON = 'provenance signature does not verify';
export const TRUST_REASON = 'provenance does not chain to the Sigstore trust root';
export const SIGNER_REASON = 'provenance signing certificate names another repo than the provenance';
export const UNKNOWN_SIGNER_REASON = 'provenance signer is not a GitHub Actions workflow with a known source repo';
export const REPO_REASON = 'provenance source repo differs from the repository field of this version';

const SRI_SHA512 = /^sha512-([A-Za-z0-9+/]+={0,2})$/;
const NAME_PART = /^[A-Za-z0-9_.-]+$/;

/**
 * @param {Finding['severity']} severity
 * @param {number} points
 * @param {string} reason
 * @returns {Finding}
 */
function finding(severity, points, reason) {
  return { checkId: CHECK_ID, severity, points, reason };
}

/**
 * @param {unknown} error
 * @returns {string}
 */
function errorMessage(error) {
  return String(/** @type {any} */ (error)?.message ?? error).slice(0, MAX_ERROR_LENGTH);
}

/**
 * @param {string} owner
 * @param {string} repo
 * @returns {string | null}
 */
function github(owner, repo) {
  const name = repo.replace(/\.git$/i, '');
  if (!NAME_PART.test(owner) || !NAME_PART.test(name) || name === '') return null;
  return `https://github.com/${owner}/${name}`.toLowerCase();
}

/**
 * Normalises a GitHub repo reference to `https://github.com/{owner}/{repo}` in lower case.
 * It reads URLs, `git@github.com:` paths, and `github:` or bare `owner/repo` shorthands.
 * @param {unknown} value
 * @returns {string | null} The URL, or null for another host or an unreadable value.
 */
export function repoUrl(value) {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  const short = /^(?:github:)?([^/:@\s]+)\/([^/:@\s]+)$/.exec(text);
  if (short) return github(short[1], short[2]);
  const scp = /^[^@/\s]+@github\.com:([^/\s]+)\/([^/\s]+)$/i.exec(text);
  if (scp) return github(scp[1], scp[2]);
  let url;
  try {
    url = new URL(text.replace(/^git\+/i, ''));
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  if (host !== 'github.com' && host !== 'www.github.com') return null;
  const [owner, repo] = url.pathname.split('/').filter(Boolean);
  if (!owner || !repo) return null;
  try {
    return github(decodeURIComponent(owner), decodeURIComponent(repo).split('@')[0]);
  } catch {
    return null;
  }
}

/**
 * Reads the source repo from an SLSA provenance predicate, v1 or v0.2.
 * @param {any} statement
 * @returns {string | null}
 */
export function provenanceRepo(statement) {
  const predicate = statement?.predicate;
  const v1 = predicate?.buildDefinition?.externalParameters?.workflow?.repository;
  if (typeof v1 === 'string') return repoUrl(v1);
  const v02 = predicate?.invocation?.configSource?.uri;
  return typeof v02 === 'string' ? repoUrl(v02) : null;
}

/**
 * Returns the hex sha512 digests of an SRI string.
 * @param {unknown} integrity
 * @returns {string[]}
 */
export function sha512Hex(integrity) {
  if (typeof integrity !== 'string') return [];
  const digests = [];
  for (const token of integrity.trim().split(/\s+/)) {
    const match = SRI_SHA512.exec(token);
    if (match) digests.push(Buffer.from(match[1], 'base64').toString('hex'));
  }
  return digests;
}

/**
 * Tells whether the statement names this package version with its sha512 hash.
 * The hash comes from the lockfile, or from the registry when the lockfile holds no sha512.
 * @param {any} statement
 * @param {PackageVersion} pkg
 * @param {any} manifest
 * @returns {boolean | null} Null when the purl matches but neither side holds a sha512 hash.
 */
export function subjectMatches(statement, pkg, manifest) {
  const lockfile = sha512Hex(pkg.integrity);
  const expected = lockfile.length > 0 ? lockfile : sha512Hex(manifest?.dist?.integrity);
  const purl = `pkg:npm/${pkg.name}@${pkg.version}`;
  const subjects = Array.isArray(statement?.subject) ? statement.subject : [];
  const subject = subjects.find((/** @type {any} */ entry) => {
    if (typeof entry?.name !== 'string') return false;
    try {
      return decodeURIComponent(entry.name) === purl;
    } catch {
      return false;
    }
  });
  if (!subject) return false;
  if (expected.length === 0) return null;
  const digest = subject.digest?.sha512;
  if (typeof digest !== 'string') return false;
  return expected.every((hex) => hex === digest.toLowerCase());
}

const STABLE = /^(\d+)\.(\d+)\.\d+(?:\+.*)?$/;

/**
 * Returns the release line of a stable version: its major, or its major and minor under major 0.
 * @param {string} version
 * @returns {string | null} Null for a prerelease or an unreadable version.
 */
function releaseLine(version) {
  const match = STABLE.exec(version);
  if (!match) return null;
  return match[1] === '0' ? `0.${match[2]}` : match[1];
}

/**
 * Tells whether a stable version of the same release line, published before this one, carries provenance.
 * Backports on an older major and prereleases often come from another workflow, so they never count.
 * @param {any} packument
 * @param {string} version
 * @returns {boolean}
 */
export function droppedProvenance(packument, version) {
  const line = releaseLine(version);
  const time = packument?.time ?? {};
  const own = Object.hasOwn(time, version) ? Date.parse(time[version]) : NaN;
  if (line === null || Number.isNaN(own)) return false;
  for (const [other, manifest] of Object.entries(packument.versions ?? {})) {
    if (other === version || manifest?.provenance !== true || releaseLine(other) !== line) continue;
    if (!Object.hasOwn(time, other)) continue;
    const when = Date.parse(time[other]);
    if (!Number.isNaN(when) && when < own) return true;
  }
  return false;
}

/**
 * Returns the findings for one verified bundle.
 * @param {Verdict} verdict
 * @param {PackageVersion} pkg
 * @param {any} manifest
 * @returns {Finding[]}
 */
export function bundleFindings(verdict, pkg, manifest) {
  if (verdict.status === 'malformed') return [finding('warn', GAP_POINTS, MISSING_REASON)];
  if (verdict.status === 'signature') return [finding('block', FORGERY_POINTS, SIGNATURE_REASON)];
  if (subjectMatches(verdict.statement, pkg, manifest) === false) {
    return [finding('block', FORGERY_POINTS, SUBJECT_REASON)];
  }
  if (verdict.status === 'trust') return [finding('warn', GAP_POINTS, TRUST_REASON)];
  // The signer repo comes from the Fulcio certificate, so it outranks any repo the statement claims.
  const signer = verdict.repo;
  if (signer === null) return [finding('warn', GAP_POINTS, UNKNOWN_SIGNER_REASON)];
  const source = provenanceRepo(verdict.statement);
  if (source !== null && source !== signer) return [finding('block', SIGNER_POINTS, SIGNER_REASON)];
  const declared = repoUrl(manifest?.repository);
  if (declared !== null && declared !== signer) {
    return [finding('warn', GAP_POINTS, REPO_REASON)];
  }
  return [finding('info', 0, VERIFIED_REASON)];
}

/**
 * Creates the check. It gets its clients by injection.
 * @param {{ registry: RegistryClient, attestations: AttestationClient, root?: unknown, verify?: Verify }} options
 * @returns {Check}
 */
export function createBuildProvenanceCheck({ registry, attestations, root = TRUST_ROOT, verify = /** @type {Verify} */ (verifyBundle) }) {
  /**
   * Returns the packument version entry, or null when the registry lacks it or the lookup fails.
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

  return {
    ecosystems: NPM_ONLY,
    id: CHECK_ID,

    /**
     * Fetches the bundles of attested versions, with at most REGISTRY_CONCURRENCY calls in flight.
     * It never throws.
     * @param {PackageVersion[]} packages
     */
    async prepare(packages) {
      const checked = packages.filter((pkg) => skipReason(pkg) === null);
      try {
        const found = await mapLimit(checked, REGISTRY_CONCURRENCY, lookup);
        const keys = new Map();
        checked.forEach((pkg, index) => {
          if (found[index]?.manifest?.provenance === true) keys.set(`${pkg.name}@${pkg.version}`, pkg);
        });
        await mapLimit([...keys.values()], REGISTRY_CONCURRENCY, (pkg) =>
          attestations.provenance(pkg.name, pkg.version).catch(() => null),
        );
      } catch {
        // The run step reports each failure per package.
      }
    },

    /**
     * Returns the provenance findings for one entry.
     * @param {PackageVersion} pkg
     * @returns {Promise<Finding[]>}
     */
    async run(pkg) {
      if (skipReason(pkg) !== null) return [];
      const entry = await lookup(pkg);
      if (entry === null) return [];
      const { packument, manifest } = entry;
      if (manifest.provenance !== true) {
        return droppedProvenance(packument, pkg.version) ? [finding('warn', GAP_POINTS, DROPPED_REASON)] : [];
      }
      let result;
      try {
        result = await attestations.provenance(pkg.name, pkg.version);
      } catch (error) {
        return [finding('info', 0, `provenance lookup failed: ${errorMessage(error)}`)];
      }
      if (!result?.found) return [finding('warn', GAP_POINTS, MISSING_REASON)];
      return bundleFindings(verify(result.bundle, { root }), pkg, manifest);
    },
  };
}
