// Reads the companion package.json beside an npm 6 lockfile or a yarn.lock (ADR-0027).

/** The longest package.json the reader takes, in characters. */
export const MAX_MANIFEST_CHARS = 5_000_000;

/** The companion file name. */
export const MANIFEST_NAME = 'package.json';

/**
 * @typedef {object} Manifest
 * @property {string[]} runtime The names in `dependencies`.
 * @property {string[]} dev The names in `devDependencies`.
 * @property {string[]} optional The names in `optionalDependencies`.
 * @property {string[]} peer The names in `peerDependencies`.
 * @property {Record<string, string>} ranges The declared range of each name, from the first field in runtime, optional, dev, and peer order.
 * @property {boolean} workspaces True when the manifest declares at least one workspace.
 * @property {string | null} name The package name, or null when the manifest has none.
 * @property {string[]} workspaceGlobs The workspace globs the manifest declares.
 */

/** A package.json that the reader can't use. The message is a short reason for the lockfile note. */
export class ManifestError extends Error {
  /** @param {string} message */
  constructor(message) {
    super(message);
    this.name = 'ManifestError';
  }
}

/**
 * True for a JSON object that is not an array.
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Lists the keys of a dependency field, or none when the field is not an object.
 * @param {unknown} field
 * @returns {string[]}
 */
function namesOf(field) {
  return isPlainObject(field) ? Object.keys(field) : [];
}

/**
 * True when `workspaces` lists at least one entry, as a list or as `{ packages: [...] }`.
 * @param {unknown} workspaces
 * @returns {boolean}
 */
function hasWorkspaces(workspaces) {
  const list = isPlainObject(workspaces) ? workspaces.packages : workspaces;
  return Array.isArray(list) && list.length > 0;
}

/**
 * The string globs of a `workspaces` field, as a list or as `{ packages: [...] }` (ADR-0048).
 * @param {unknown} workspaces
 * @returns {string[]}
 */
function workspaceGlobsOf(workspaces) {
  const list = isPlainObject(workspaces) ? workspaces.packages : workspaces;
  return Array.isArray(list) ? list.filter((glob) => typeof glob === 'string').slice(0, 100) : [];
}

/** The dependency fields, in the order that sets each name's range. */
const RANGE_FIELDS = ['dependencies', 'optionalDependencies', 'devDependencies', 'peerDependencies'];

/**
 * Collects the declared range of each name. A range that is not a string is skipped.
 * @param {Record<string, unknown>} manifest
 * @returns {Record<string, string>}
 */
function rangesOf(manifest) {
  /** @type {Record<string, string>} */
  const ranges = {};
  for (const field of RANGE_FIELDS) {
    const value = manifest[field];
    if (!isPlainObject(value)) continue;
    for (const [name, range] of Object.entries(value)) {
      // defineProperty keeps a `__proto__` key an own field, never the prototype.
      if (typeof range === 'string' && !Object.hasOwn(ranges, name)) {
        Object.defineProperty(ranges, name, { value: range, enumerable: true, writable: true, configurable: true });
      }
    }
  }
  return ranges;
}

/**
 * Parses package.json text into its dependency names.
 * @param {string} text
 * @returns {Manifest}
 * @throws {ManifestError} If the text is too long, isn't JSON, or isn't an object.
 */
export function parseManifest(text) {
  if (text.length > MAX_MANIFEST_CHARS) throw new ManifestError(`longer than ${MAX_MANIFEST_CHARS} characters`);
  let value;
  try {
    value = JSON.parse(text.startsWith('﻿') ? text.slice(1) : text);
  } catch {
    throw new ManifestError('not valid JSON');
  }
  if (!isPlainObject(value)) throw new ManifestError('not a JSON object');
  return {
    runtime: namesOf(value.dependencies),
    dev: namesOf(value.devDependencies),
    optional: namesOf(value.optionalDependencies),
    peer: namesOf(value.peerDependencies),
    ranges: rangesOf(value),
    workspaces: hasWorkspaces(value.workspaces),
    name: typeof value.name === 'string' ? value.name : null,
    workspaceGlobs: workspaceGlobsOf(value.workspaces),
  };
}
