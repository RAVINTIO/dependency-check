// npm registry client that fetches one packument per package name.
// It keeps a cache for one run and sends no credentials (ADR-0015).

import { createHash } from 'node:crypto';
import { BodyError, MAX_BODY_BYTES, discardBody, readJson } from './body.mjs';
import { cleanLicence } from './licence.mjs';

export const REGISTRY_URL = 'https://registry.npmjs.org';
export const TIMEOUT_MS = 30000;

const JSON_MEDIA_TYPE = 'application/json';
const NOT_OBJECT = 'npm registry returned a body that is not a JSON object';

/**
 * A failed registry lookup. `runWide` marks a failure that stops every later lookup in the run.
 */
export class RegistryError extends Error {
  /**
   * @param {string} message The reason, never the URL.
   * @param {number | null} status The HTTP status, or null if no answer arrived.
   * @param {boolean} runWide True when the failure applies to the whole run.
   */
  constructor(message, status, runWide) {
    super(message);
    this.name = 'RegistryError';
    /** @type {number | null} */
    this.status = status;
    /** @type {boolean} */
    this.runWide = runWide;
  }
}

/**
 * @typedef {{ found: true, versions: Record<string, unknown>, time: Record<string, unknown>,
 *   maintainers: number | null } | { found: false }} Packument
 */

/**
 * @typedef {object} RegistryClientOptions
 * @property {typeof globalThis.fetch} [fetch]
 * @property {string} [url] The registry base, with no trailing slash.
 */

/**
 * @typedef {object} RegistryClient
 * @property {(name: string) => Promise<Packument>} packument
 */

/** @param {unknown} value */
/** @param {unknown} value @returns {value is Record<string, any>} */
const isPlainObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Encodes a package name for the path. A scope keeps its `@` and its slash becomes `%2F`.
 * @param {string} name
 */
const encodeName = (name) => encodeURIComponent(name).replace(/^%40/, '@');

/**
 * A 429 or a 5xx means the registry is unwell, so the whole run stops.
 * @param {number} status
 */
const isRunWideStatus = (status) => status === 429 || (status >= 500 && status <= 599);

/** The SLSA provenance predicate types that npm marks in `dist.attestations`. */
export const SLSA_PREDICATE_TYPES = ['https://slsa.dev/provenance/v1', 'https://slsa.dev/provenance/v0.2'];

/**
 * @typedef {{ dist: { integrity?: string, shasum?: string }, provenance: boolean, repository: string | null,
 *   directory: string | null, deprecated: boolean, installScripts: string | null, publisher: string | null,
 *   unpackedSize: number | null, dependencies: string[], standalone: boolean, license: string | null, main: string | null,
 *   exportsEntries: string[] }} SlimVersion
 */

/**
 * Tells whether a version's `dist` marks an SLSA provenance attestation.
 * @param {unknown} dist
 * @returns {boolean}
 */
function hasProvenance(dist) {
  const attestations = isPlainObject(dist) ? /** @type {any} */ (dist).attestations : undefined;
  const type = isPlainObject(attestations) && isPlainObject(attestations.provenance) ? attestations.provenance.predicateType : undefined;
  return typeof type === 'string' && SLSA_PREDICATE_TYPES.includes(type);
}

/**
 * Reads a manifest `repository` field as a string, or its `url` property.
 * @param {unknown} repository
 * @returns {string | null}
 */
function repositoryUrl(repository) {
  if (typeof repository === 'string') return repository;
  const url = isPlainObject(repository) ? /** @type {any} */ (repository).url : undefined;
  return typeof url === 'string' ? url : null;
}

/**
 * Tells whether a manifest `deprecated` field marks the version as deprecated: a non-empty string.
 * @param {unknown} deprecated
 */
function isDeprecated(deprecated) {
  return typeof deprecated === 'string' && deprecated.trim() !== '';
}

/** The scripts that npm runs when it installs a package. */
const INSTALL_SCRIPTS = ['preinstall', 'install', 'postinstall'];
const MAX_NAME_LENGTH = 214;

/**
 * Returns a sha256 hex digest of a manifest's install scripts, or null when it has none.
 * The cache keeps the digest only, as the scripts are publisher text.
 * @param {unknown} scripts
 * @returns {string | null}
 */
function installScriptsDigest(scripts) {
  if (!isPlainObject(scripts)) return null;
  const record = /** @type {Record<string, unknown>} */ (scripts);
  const kept = INSTALL_SCRIPTS.map((name) => {
    const value = Object.hasOwn(record, name) ? record[name] : undefined;
    return typeof value === 'string' && value.trim() !== '' ? value : null;
  });
  if (kept.every((value) => value === null)) return null;
  return createHash('sha256').update(JSON.stringify(kept)).digest('hex');
}

/**
 * Reads the publisher name of a manifest `_npmUser` field, or null.
 * @param {unknown} user
 * @returns {string | null}
 */
function publisherName(user) {
  const name = isPlainObject(user) ? /** @type {any} */ (user).name : undefined;
  return typeof name === 'string' && name.length > 0 && name.length <= MAX_NAME_LENGTH ? name : null;
}

/**
 * Reads a finite unpacked size of 0 or more, or null.
 * @param {unknown} dist
 * @returns {number | null}
 */
function unpackedSizeOf(dist) {
  const size = isPlainObject(dist) ? /** @type {any} */ (dist).unpackedSize : undefined;
  return typeof size === 'number' && Number.isFinite(size) && size >= 0 ? size : null;
}

/**
 * Returns the sorted names of a manifest `dependencies` object, or an empty list.
 * @param {unknown} dependencies
 * @returns {string[]}
 */
function dependencyNames(dependencies) {
  return isPlainObject(dependencies) ? Object.keys(/** @type {object} */ (dependencies)).sort() : [];
}

/**
 * Reads the `directory` property of a manifest `repository` field, the package folder in a monorepo.
 * @param {unknown} repository
 * @returns {string | null}
 */
function repositoryDirectory(repository) {
  const directory = isPlainObject(repository) ? /** @type {any} */ (repository).directory : undefined;
  return typeof directory === 'string' ? directory : null;
}

/**
 * Keeps the string `integrity` and `shasum` of each version, its provenance and deprecation marks, and its repository URL and folder.
 * It also keeps the release fields: an install script digest, the publisher, the unpacked size, and the dependency names.
 * The cache holds no readme, manifest, or script text.
 * @param {unknown} versions
 * @returns {Record<string, SlimVersion>}
 */
function slimVersions(versions) {
  /** @type {Record<string, SlimVersion>} */
  const slim = {};
  if (!isPlainObject(versions)) return slim;
  for (const [version, manifest] of Object.entries(/** @type {Record<string, unknown>} */ (versions))) {
    if (!isPlainObject(manifest)) continue;
    const dist = /** @type {Record<string, unknown>} */ (manifest).dist;
    /** @type {{ integrity?: string, shasum?: string }} */
    const kept = {};
    if (isPlainObject(dist)) {
      const { integrity, shasum } = /** @type {Record<string, unknown>} */ (dist);
      if (typeof integrity === 'string') kept.integrity = integrity;
      if (typeof shasum === 'string') kept.shasum = shasum;
    }
    const { repository } = /** @type {any} */ (manifest);
    const value = {
      dist: kept,
      provenance: hasProvenance(dist),
      repository: repositoryUrl(repository),
      directory: repositoryDirectory(repository),
      // The cache keeps a mark only. The message is publisher text and never reaches a report.
      deprecated: isDeprecated(/** @type {any} */ (manifest).deprecated),
      installScripts: installScriptsDigest(/** @type {any} */ (manifest).scripts),
      publisher: publisherName(/** @type {any} */ (manifest)._npmUser),
      unpackedSize: unpackedSizeOf(dist),
      dependencies: dependencyNames(/** @type {any} */ (manifest).dependencies),
      standalone: isStandalone(/** @type {any} */ (manifest)),
      license: cleanLicence(/** @type {any} */ (manifest).license),
      main: entryPath(/** @type {any} */ (manifest).main),
      exportsEntries: exportsEntries(/** @type {any} */ (manifest).exports),
    };
    Object.defineProperty(slim, version, { value, enumerable: true, writable: true, configurable: true });
  }
  return slim;
}

/**
 * Tells whether a version runs on its own: a CLI with a `bin`, or a platform binary with an `os` or `cpu` list.
 * Such a package seldom has dependents (ADR-0022).
 * @param {Record<string, unknown>} manifest
 * @returns {boolean}
 */
function isStandalone(manifest) {
  const { bin, os, cpu } = manifest;
  const hasBin = (typeof bin === 'string' && bin !== '') || (isPlainObject(bin) && Object.keys(bin).length > 0);
  const listed = (/** @type {unknown} */ value) => Array.isArray(value) && value.length > 0;
  return hasBin || listed(os) || listed(cpu);
}

/** The longest `main` path the slim record keeps. */
const MAX_MAIN_LENGTH = 256;

/**
 * Keeps a manifest's `main` path when it is a short string, for the young redirect block (ADR-0099).
 * @param {unknown} main
 * @returns {string | null}
 */
function entryPath(main) {
  return typeof main === 'string' && main !== '' && main.length <= MAX_MAIN_LENGTH ? main : null;
}

/** The conditions the root export is read through, in order. A browser redirect most often sits under `browser`. */
const EXPORT_CONDITIONS = ['browser', 'import', 'require', 'node', 'default'];

/** The most entry paths the slim record keeps from `exports`. */
const MAX_EXPORT_ENTRIES = 4;

/** The deepest nesting of conditions the read follows. */
const MAX_EXPORT_DEPTH = 4;

/**
 * Lists the files of a manifest's root export, for the young redirect block (REQ-180).
 * Each path is short, starts `./`, and stays inside the package. The list drops `./` and repeats.
 * @param {unknown} exports
 * @returns {string[]}
 */
export function exportsEntries(exports) {
  /** @type {string[]} */
  const out = [];
  /** @param {unknown} target @param {number} depth */
  const visit = (target, depth) => {
    if (out.length >= MAX_EXPORT_ENTRIES) return;
    if (typeof target === 'string') {
      const path = target.replace(/^\.\//, '');
      const inside = target.startsWith('./') && !path.split('/').includes('..') && path !== '';
      if (inside && target.length <= MAX_MAIN_LENGTH && !out.includes(path)) out.push(path);
      return;
    }
    if (!isPlainObject(target) || depth >= MAX_EXPORT_DEPTH) return;
    const record = /** @type {Record<string, unknown>} */ (target);
    for (const condition of EXPORT_CONDITIONS) {
      if (Object.hasOwn(record, condition)) visit(record[condition], depth + 1);
    }
  };
  if (typeof exports === 'string') visit(exports, 0);
  else if (isPlainObject(exports)) {
    const record = /** @type {Record<string, unknown>} */ (exports);
    const keys = Object.keys(record);
    if (Object.hasOwn(record, '.')) visit(record['.'], 0);
    else if (keys.length > 0 && keys.every((key) => !key.startsWith('.'))) visit(record, 0);
  }
  return out;
}

/**
 * Keeps the string dates of a packument `time` map.
 * @param {unknown} time
 * @returns {Record<string, string>}
 */
function slimTime(time) {
  /** @type {Record<string, string>} */
  const slim = {};
  if (!isPlainObject(time)) return slim;
  for (const [key, value] of Object.entries(/** @type {Record<string, unknown>} */ (time))) {
    if (typeof value === 'string') {
      Object.defineProperty(slim, key, { value, enumerable: true, writable: true, configurable: true });
    }
  }
  return slim;
}

/**
 * Creates a registry client with a cache for one run.
 * @param {RegistryClientOptions} [options]
 * @returns {RegistryClient}
 */
export function createRegistryClient({ fetch = globalThis.fetch, url = REGISTRY_URL } = {}) {
  /**
   * The promise for each name asked so far. A per-name rejection stays here too.
   * @type {Map<string, Promise<Packument>>}
   */
  const cache = new Map();
  /**
   * The first run-wide failure. Once set, each name not in the cache rejects with it and sends no request.
   * @type {RegistryError | null}
   */
  let failure = null;

  /**
   * Fails the run with this error, or with an earlier one, and throws it.
   * @param {RegistryError} error
   * @returns {never}
   */
  function failRun(error) {
    failure ??= error;
    throw failure;
  }

  /**
   * Sends one GET for a name and reads the answer.
   * @param {string} name
   * @returns {Promise<Packument>}
   */
  async function fetchPackument(name) {
    let response;
    try {
      response = await fetch(`${url}/${encodeName(name)}`, {
        method: 'GET',
        headers: { Accept: JSON_MEDIA_TYPE },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      const errorName = error instanceof Error ? error.name : 'Error';
      failRun(new RegistryError(`npm registry request failed: ${errorName}`, null, true));
    }

    const { status } = response;
    if (status === 404) {
      await discardBody(response);
      return { found: false };
    }
    if (!response.ok) {
      await discardBody(response);
      const error = new RegistryError(`npm registry request failed with status ${status}`, status, isRunWideStatus(status));
      if (error.runWide) failRun(error);
      throw error;
    }

    let body;
    try {
      body = await readJson(response, { maxBytes: MAX_BODY_BYTES });
    } catch (error) {
      if (error instanceof BodyError && error.kind === 'read') {
        failRun(new RegistryError(`npm registry ${error.message}`, status, true));
      }
      if (error instanceof BodyError && error.kind === 'too-large') {
        throw new RegistryError(`npm registry ${error.message}`, status, false);
      }
      throw new RegistryError(NOT_OBJECT, status, false);
    }
    if (!isPlainObject(body)) throw new RegistryError(NOT_OBJECT, status, false);

    const { versions, time, maintainers } = /** @type {Record<string, unknown>} */ (body);
    return {
      found: true,
      versions: slimVersions(versions),
      time: slimTime(time),
      maintainers: Array.isArray(maintainers) ? maintainers.length : null,
    };
  }

  /**
   * Looks up the packument for one name. Calls for the same name share one request.
   * After a run-wide failure, a name asked before still gets its answer.
   * A name not asked before rejects with that failure and sends no request.
   * @param {string} name
   * @returns {Promise<Packument>}
   */
  function packument(name) {
    const cached = cache.get(name);
    if (cached !== undefined) return cached;
    if (failure !== null) return Promise.reject(failure);
    const pending = fetchPackument(name);
    cache.set(name, pending);
    return pending;
  }

  return { packument };
}
