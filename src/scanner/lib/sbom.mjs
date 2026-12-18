// Builds and writes one CycloneDX 1.5 JSON SBOM per scanned repo (ADR-0023).
import { randomBytes, randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

import { APPROVED_LICENCES, REVIEW_LICENCES, parseLicence } from './licence.mjs';
import { linkNew, removeQuietly, writeExclusive } from './report.mjs';

/** @typedef {import('./report.mjs').RepoEntry} RepoEntry */
/** @typedef {import('./report.mjs').ScanReport} ScanReport */

/** The longest slug a repo name gives. */
import { MAVEN, adapterForEcosystem } from './ecosystems.mjs';

export const MAX_SLUG_CHARS = 100;

/** The highest suffix an SBOM name gets when its name exists. */
const MAX_NAME_SUFFIX = 99;

/** Each integrity algorithm the SBOM keeps, with its CycloneDX name and digest length in bytes. */
const HASH_ALGORITHMS = new Map([
  ['sha512', { alg: 'SHA-512', bytes: 64 }],
  ['sha384', { alg: 'SHA-384', bytes: 48 }],
  ['sha256', { alg: 'SHA-256', bytes: 32 }],
  ['sha1', { alg: 'SHA-1', bytes: 20 }],
]);

const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;
const KNOWN_IDS = new Set([...APPROVED_LICENCES, ...REVIEW_LICENCES]);

/**
 * Turns a repo name into a file name part: letters, digits, dots, and hyphens.
 * @param {string} fullName
 * @returns {string}
 */
export function sbomSlug(fullName) {
  const slug = fullName
    .replace(/[^A-Za-z0-9.-]+/g, '-')
    .replace(/^[.-]+/, '')
    .slice(0, MAX_SLUG_CHARS)
    .replace(/[.-]+$/, '');
  return slug === '' ? 'repo' : slug;
}

/**
 * Builds the package URL of a package version, with the type its adapter names.
 * @param {string} name
 * @param {string} version
 * @param {string} [ecosystem]
 */
export function purlOf(name, version, ecosystem) {
  // A Maven name `group:artifact` becomes the purl namespace and name.
  const parts = name.split(ecosystem === MAVEN ? ':' : '/').map(encodeURIComponent).join('/');
  return `pkg:${adapterForEcosystem(ecosystem).purlType}/${parts}@${encodeURIComponent(version)}`;
}

/**
 * Turns an integrity list into CycloneDX hashes in hex. It drops any entry it cannot read.
 * @param {unknown} integrity
 * @returns {{ alg: string, content: string }[]}
 */
function hashesOf(integrity) {
  if (typeof integrity !== 'string') return [];
  /** @type {{ alg: string, content: string }[]} */
  const hashes = [];
  for (const item of integrity.trim().split(/\s+/)) {
    const cut = item.indexOf('-');
    const known = cut > 0 ? HASH_ALGORITHMS.get(item.slice(0, cut)) : undefined;
    const digest = item.slice(cut + 1).replace(/\?.*$/, '');
    if (!known || !BASE64.test(digest)) continue;
    const bytes = Buffer.from(digest, 'base64');
    const content = bytes.toString('hex');
    const repeat = hashes.some((hash) => hash.alg === known.alg && hash.content === content);
    if (bytes.length === known.bytes && !repeat) hashes.push({ alg: known.alg, content });
  }
  return hashes;
}

/**
 * Turns a licence into a CycloneDX licence choice, or null when the entry has none.
 * @param {unknown} licence
 */
function licencesOf(licence) {
  if (typeof licence !== 'string' || licence === '') return null;
  const tree = parseLicence(licence);
  if (tree === null) return [{ license: { name: licence } }];
  if ('id' in tree && tree.id === licence) {
    return KNOWN_IDS.has(licence) ? [{ license: { id: licence } }] : [{ license: { name: licence } }];
  }
  // SPDX operators are upper case. The parser takes any case, so the SBOM writes them in upper case.
  return [{ expression: licence.replace(/(^|[\s()])(and|or|with)(?=[\s()]|$)/gi, (_, lead, op) => lead + op.toUpperCase()) }];
}

/**
 * Builds the CycloneDX 1.5 SBOM of one scanned repo.
 * @param {RepoEntry} repo
 * @param {ScanReport} report
 */
export function buildSbom(repo, report) {
  /** @type {Map<string, object>} */
  const components = new Map();
  for (const pkg of repo.packages) {
    const purl = purlOf(pkg.name, pkg.version, /** @type {any} */ (pkg).ecosystem);
    if (components.has(purl)) continue;
    const hashes = hashesOf(/** @type {any} */ (pkg).integrity);
    const licenses = licencesOf(/** @type {any} */ (pkg).license);
    components.set(purl, {
      type: 'library',
      'bom-ref': purl,
      name: pkg.name,
      version: pkg.version,
      purl,
      ...(hashes.length > 0 ? { hashes } : {}),
      ...(licenses ? { licenses } : {}),
    });
  }
  return {
    bomFormat: 'CycloneDX',
    specVersion: '1.5',
    serialNumber: `urn:uuid:${randomUUID()}`,
    version: 1,
    metadata: {
      timestamp: report.generatedAt,
      tools: { components: [{ type: 'application', name: report.tool.name, version: report.tool.version }] },
      component: { type: 'application', name: repo.fullName, 'bom-ref': `repo:${repo.fullName}` },
    },
    components: [...components.values()],
  };
}

/**
 * Writes one SBOM file per scanned repo as `{stem}-sbom-{slug}.cdx.json`.
 * Each file goes to a temporary file with mode 0600, then to a hard link at its
 * name. A link never replaces a file, so a clash moves the name to `-1` to `-99`.
 * If a write fails, the call removes every SBOM it made and throws.
 * @param {ScanReport} report
 * @param {string} outDir
 * @param {string} stem The report file name without its extension.
 * @param {{ fs?: typeof fs }} [options] Replaces the file system calls in tests.
 * @returns {Promise<string[]>} The path of each SBOM, in repo order.
 */
export async function writeSboms(report, outDir, stem, { fs: files = fs } = {}) {
  /** @type {string[]} */
  const written = [];
  try {
    for (const repo of report.repos) {
      if (repo.status !== 'scanned') continue;
      const base = `${stem}-sbom-${sbomSlug(repo.fullName)}`;
      const temp = path.join(outDir, `.${base}.${randomBytes(8).toString('hex')}.tmp`);
      try {
        await writeExclusive(files, temp, `${JSON.stringify(buildSbom(repo, report), null, 2)}\n`);
        written.push(await linkFree(files, temp, outDir, base));
      } finally {
        await removeQuietly(files, temp);
      }
    }
  } catch (error) {
    for (const file of written) await removeQuietly(files, file);
    throw error;
  }
  return written;
}

/**
 * Links the temporary file to the first free SBOM name.
 * @param {typeof fs} files
 * @param {string} temp
 * @param {string} outDir
 * @param {string} base
 * @returns {Promise<string>}
 */
async function linkFree(files, temp, outDir, base) {
  for (let n = 0; n <= MAX_NAME_SUFFIX; n += 1) {
    const target = path.join(outDir, `${n === 0 ? base : `${base}-${n}`}.cdx.json`);
    if (await linkNew(files, temp, target)) return target;
  }
  throw new Error(`Every SBOM name from ${base} to ${base}-${MAX_NAME_SUFFIX} exists in ${outDir}.`);
}
