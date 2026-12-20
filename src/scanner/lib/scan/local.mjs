// Local lockfile discovery and reading: the O_NOFOLLOW read, skip helpers, companions, and workspaces.

import { constants } from 'node:fs';
import { open, stat } from 'node:fs/promises';

import { LockfileError, MAX_LOCKFILE_CHARS } from '../lockfile.mjs';
import { ADAPTERS, adapterForPath } from '../ecosystems.mjs';
import { ManifestError, parseManifest } from '../manifest.mjs';
import { matchWorkspaces, mergeWorkspaces } from '../workspaces.mjs';

const LOCKFILE_NAME = 'package-lock.json';
export const TOO_LARGE = `lockfile is larger than ${MAX_LOCKFILE_CHARS} bytes`;

/** The reason a repo with no lockfile records. The gate ignores it (ADR-0026). */
export const NO_LOCKFILE = 'no lockfile';
/** The reason a truncated GitHub tree records for the lockfiles it may hide. */
export const TREE_TRUNCATED = 'file list truncated';
/** The reason an incomplete local walk records for the lockfiles it may hide. */
export const WALK_INCOMPLETE = 'folder walk incomplete';
/** The reason a root `pom.xml` records when the scan runs without `--maven` (ADR-0037). */
export const MAVEN_OFF = 'pom.xml needs the Maven resolver: pass --maven to run it';

/** @param {string} relative */
export const isPomPath = (relative) => relative === 'pom.xml' || relative.endsWith('/pom.xml');

/** @param {string} relative */
export const isSbtPath = (relative) => relative === 'build.sbt' || relative.endsWith('/build.sbt');
/** The reason each lockfile of a repo records when a rate limit stops the scan before its read. */
export const RATE_LIMITED = 'rate limit reached before the read';
/** The reason each lockfile past the per-repo limit records. */
export const LIMIT_REACHED = 'lockfile limit reached';
/** The reason a lockfile that is a symbolic link records. The scan never follows it out of the root. */
export const SYMLINK = 'is a symbolic link';

/** Open errors that a retry cannot fix. Each one skips the repo (ADR-0014). */
const LASTING_OPEN_ERRORS = new Set(['ELOOP', 'EACCES', 'EPERM', 'ENAMETOOLONG', 'ENOTDIR']);

/**
 * Names the skip reason for a lockfile that fails to open, or returns null for an
 * error that a retry may fix, such as EMFILE. That error stops the scan with exit 2.
 * @param {string | undefined} code
 * @returns {string | null}
 */
export function openFailureReason(code, name = LOCKFILE_NAME) {
  return code !== undefined && LASTING_OPEN_ERRORS.has(code) ? `${name} could not be opened (${code})` : null;
}

/**
 * Reads one lockfile in a local folder. It opens the file once without blocking,
 * without following a link, then checks the type and size on that handle. A FIFO, a directory, or a huge
 * file never reaches a read, even if the path changes after the check.
 * @param {string} file The absolute path.
 * @param {string} name The path from the folder root, for the reason.
 * @returns {Promise<LockfileRead>}
 */
export async function readLocalLockfile(file, name) {
  const notAFile = { text: null, reason: `${name} is not a file` };
  let handle;
  try {
    handle = await open(file, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  } catch (error) {
    const code = /** @type {NodeJS.ErrnoException} */ (error).code;
    // O_NOFOLLOW fails with ELOOP on a link, or EMLINK on some BSDs.
    if (code === 'ELOOP' || code === 'EMLINK') return { text: null, reason: `${name} ${SYMLINK}` };
    if (code === 'ENOENT') return { text: null, reason: `${name} could not be opened (ENOENT)`, missing: true };
    if (code === 'EISDIR') return notAFile;
    const reason = openFailureReason(code, name);
    if (reason === null) throw error;
    return { text: null, reason };
  }
  try {
    const info = await handle.stat();
    if (!info.isFile()) return notAFile;
    if (info.size > MAX_LOCKFILE_CHARS) return { text: null, reason: TOO_LARGE };
    // Read one byte past the stat size. A file that grew after the stat then skips.
    const buffer = Buffer.alloc(info.size + 1);
    let length = 0;
    for (;;) {
      const { bytesRead } = await handle.read(buffer, length, buffer.length - length, length);
      if (bytesRead === 0) break;
      length += bytesRead;
      if (length > info.size) return { text: null, reason: `${name} changed during the read` };
    }
    return { text: buffer.toString('utf8', 0, length) };
  } finally {
    await handle.close();
  }
}

/**
 * @typedef {object} LockfileRead
 * @property {string | null} text The lockfile text, or null when the read failed.
 * @property {string} [reason] Why the read failed.
 * @property {true} [missing] Set when the file does not exist, so a companion note can say `not found`.
 */

/**
 * @typedef {object} LockfileItem
 * @property {string} path The path from the repo root.
 * @property {import('../ecosystems.mjs').Adapter} adapter
 * @property {() => Promise<LockfileRead>} read Reads the text on demand, so the scan holds one lockfile at a time.
 * @property {(name: string) => Promise<LockfileRead>} readSibling Reads a file in the lockfile's folder, such as its package.json.
 * @property {() => string[]} [listPaths] Lists the repo's package.json paths, for workspace members (ADR-0048).
 */

/**
 * @typedef {object} UnreadLockfile
 * @property {string} path A path, or a `**` pattern for lockfiles a search could not reach.
 * @property {string} ecosystem
 * @property {string} reason
 */

/**
 * @typedef {object} LockfileSource
 * @property {string} fullName
 * @property {boolean} archived
 * @property {LockfileItem[]} lockfiles The lockfiles to read, shallowest first.
 * @property {UnreadLockfile[]} unread The lockfiles the search found or may hide but the scan won't read.
 * @property {() => Promise<import('../imports.mjs').ImportResult>} [readImports] Reads the source imports of the repo.
 * @property {() => Promise<void>} [cleanup] Removes the repo's scratch folder, if the scan made one (ADR-0052).
 */

/**
 * The unread entries for every lockfile name that a failed or partial search may hide.
 * @param {string} reason
 * @returns {UnreadLockfile[]}
 */
export function searchSkips(reason) {
  return ADAPTERS.flatMap((adapter) => [
    ...adapter.lockfileNames.map((name) => ({ path: `**/${name}`, ecosystem: adapter.id, reason })),
    ...(adapter.searchGlob ? [{ path: adapter.searchGlob, ecosystem: adapter.id, reason }] : []),
  ]);
}

/**
 * The unread entries for the lockfiles past the per-repo limit.
 * @param {string[]} overflow
 * @returns {UnreadLockfile[]}
 */
export function overflowSkips(overflow) {
  return overflow.map((path) => ({ path, ecosystem: adapterOf(path).id, reason: LIMIT_REACHED }));
}

/**
 * The adapter for a path that the search kept, by its base name.
 * @param {string} relative
 * @returns {import('../ecosystems.mjs').Adapter}
 */
export function adapterOf(relative) {
  return /** @type {import('../ecosystems.mjs').Adapter} */ (adapterForPath(relative));
}

/**
 * The path of a file in the same folder as a lockfile.
 * @param {string} lockfilePath
 * @param {string} name
 * @returns {string}
 */
export function siblingPath(lockfilePath, name) {
  return `${lockfilePath.slice(0, lockfilePath.lastIndexOf('/') + 1)}${name}`;
}

/**
 * Rewords a lockfile read reason for a companion file, so the note never blames the lockfile.
 * @param {string | undefined} reason
 * @returns {string}
 */
function companionReason(reason) {
  if (reason === TOO_LARGE) return `larger than ${MAX_LOCKFILE_CHARS} bytes`;
  return (reason ?? 'read failed').replace(/^lockfile fetch failed: /, 'fetch failed: ');
}

/**
 * Reads the companion manifest that a lockfile needs (ADR-0027).
 * A missing or unusable manifest gives a note and no manifest, so no package reads direct or dev.
 * @param {LockfileItem} item
 * @param {string} name
 * @returns {Promise<{ manifest: any, note?: string }>}
 */
export async function readCompanion(item, name) {
  const { text, reason, missing } = await item.readSibling(name);
  // An optional companion that does not exist leaves the lockfile's own note in place (ADR-0059).
  if (text === null && missing && item.adapter.optionalManifest?.(name)) return { manifest: null, note: undefined };
  if (text === null) return { manifest: null, note: `${name} not read: ${missing ? 'not found' : companionReason(reason)}` };
  try {
    return { manifest: item.adapter.readManifest ? item.adapter.readManifest(name, text) : parseManifest(text) };
  } catch (error) {
    if (!(error instanceof ManifestError) && !(error instanceof LockfileError)) throw error;
    return { manifest: null, note: `${name} not read: ${error.message}` };
  }
}

/**
 * Reads the Yarn workspace member manifests and merges them into the root (ADR-0048).
 * Any unread member keeps the root, so the lockfile keeps its dev-flags-unknown note.
 * @param {LockfileItem} item
 * @param {any} root
 * @returns {Promise<{ manifest: any, note?: string }>}
 */
export async function expandWorkspaces(item, root) {
  const base = item.path.slice(0, item.path.lastIndexOf('/') + 1);
  const { paths, overflow } = matchWorkspaces(root.workspaceGlobs, item.listPaths?.() ?? [], base);
  if (overflow || paths.length === 0) return { manifest: root };
  const members = [];
  for (const member of paths) {
    const { text } = await item.readSibling(member.slice(base.length));
    if (text === null) return { manifest: root };
    try {
      members.push(parseManifest(text));
    } catch (error) {
      if (!(error instanceof ManifestError)) throw error;
      return { manifest: root };
    }
  }
  return { manifest: mergeWorkspaces(root, members, true), note: `${members.length} workspace manifests read` };
}

/**
 * Checks that the --path value names a folder that exists.
 * An empty value counts as missing.
 * @param {string} dir
 * @returns {Promise<void>}
 * @throws {Error} If the folder is missing or is not a folder.
 */
export async function checkLocalFolder(dir) {
  const missing = new Error(`--path folder not found: ${dir}`);
  if (dir === '') throw missing;
  let info;
  try {
    info = await stat(dir);
  } catch (error) {
    const code = /** @type {NodeJS.ErrnoException} */ (error).code;
    if (code === 'ENOENT' || code === 'ENOTDIR') throw missing;
    throw error;
  }
  if (!info.isDirectory()) throw new Error(`--path is not a folder: ${dir}`);
}
