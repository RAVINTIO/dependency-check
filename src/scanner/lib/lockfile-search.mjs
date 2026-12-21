// The lockfile search (ADR-0026). It finds every lockfile in a GitHub tree or a local folder.
import { opendir } from 'node:fs/promises';
import path from 'node:path';

import { LOCKFILE_NAMES, adapterForPath } from './ecosystems.mjs';
import { MAX_WALK_ENTRIES } from './imports.mjs';
import { withoutModulePoms } from './maven-tree.mjs';
import { withoutModuleBuilds } from './sbt-classpath.mjs';

/** The most lockfiles the scan reads in one repo. The rest record a skip. */
export const MAX_LOCKFILES = 100;

const NODE_MODULES = 'node_modules';

/**
 * @typedef {object} LockfileList
 * @property {string[]} lockfiles The paths to read, shallowest first, then in path order.
 * @property {string[]} overflow The paths past MAX_LOCKFILES, which record a skip.
 */

/**
 * True for a relative path whose base name an adapter reads, outside `node_modules`,
 * with no empty, `.`, or `..` segment.
 * @param {string} relative
 * @returns {boolean}
 */
function isLockfilePath(relative) {
  const segments = relative.split('/');
  if (segments.some((segment) => segment === '' || segment === '.' || segment === '..' || segment === NODE_MODULES)) return false;
  return adapterForPath(relative) !== null;
}

/**
 * Orders paths shallowest first, then by code point, so the root lockfile leads.
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
function byDepthThenPath(a, b) {
  const depth = a.split('/').length - b.split('/').length;
  if (depth !== 0) return depth;
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Picks the lockfile paths from a list of repo paths, and splits off those past the limit.
 * @param {readonly string[]} paths
 * @returns {LockfileList}
 */
export function findLockfiles(paths) {
  // A module `pom.xml` drops out, as its root project resolves it (ADR-0037).
  // A module `build.sbt`, or one beside `build.sbt.lock`, drops out too (ADR-0063).
  const found = withoutModuleBuilds(withoutModulePoms([...new Set(paths.filter(isLockfilePath))])).sort(byDepthThenPath);
  return { lockfiles: found.slice(0, MAX_LOCKFILES), overflow: found.slice(MAX_LOCKFILES) };
}

/**
 * Walks a local folder for lockfile paths. It never descends a link or a `node_modules` or `.git` folder.
 * An entry with a lockfile name counts whatever its type, so the read can name a link loop or a folder.
 * The walk reports itself incomplete when it passes the entry limit or can't open a folder.
 * @param {string} dir
 * @param {{ maxEntries?: number }} [options]
 * @returns {Promise<LockfileList & { manifests: string[], complete: boolean }>}
 */
export async function walkLockfiles(dir, { maxEntries = MAX_WALK_ENTRIES } = {}) {
  /** @type {string[]} */
  const found = [];
  /** @type {string[]} */
  const manifests = [];
  /** @type {string[]} */
  const pending = [''];
  let entries = 0;
  let complete = true;
  walk: while (pending.length > 0) {
    const relative = /** @type {string} */ (pending.pop());
    let folder;
    try {
      folder = await opendir(path.join(dir, relative));
    } catch {
      complete = false;
      continue;
    }
    for await (const entry of folder) {
      entries += 1;
      if (entries > maxEntries) {
        complete = false;
        break walk;
      }
      const child = relative === '' ? entry.name : `${relative}/${entry.name}`;
      if (entry.name === 'package.json' && entry.isFile()) manifests.push(child);
      if (LOCKFILE_NAMES.includes(entry.name) || (entry.isFile() && adapterForPath(child) !== null)) found.push(child);
      else if (entry.isDirectory() && entry.name !== NODE_MODULES && entry.name !== '.git') pending.push(child);
    }
  }
  return { ...findLockfiles(found), manifests, complete };
}
