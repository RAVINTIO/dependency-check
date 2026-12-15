// Expands classic Yarn workspace globs over repo paths, and merges member manifests into the root (ADR-0048).
// The matcher compares path segments and builds no regex from input.

/** The most member manifests the scan reads for one lockfile. */
export const MAX_WORKSPACE_MEMBERS = 500;

const MANIFEST = 'package.json';

/**
 * Matches one path segment against one glob segment, where `*` stands for any run of characters.
 * @param {string} glob
 * @param {string} segment
 */
function segmentMatches(glob, segment) {
  if (segment.startsWith('.') && !glob.startsWith('.')) return false;
  const parts = glob.split('*');
  if (parts.length === 1) return glob === segment;
  const first = /** @type {string} */ (parts[0]);
  const last = /** @type {string} */ (parts.at(-1));
  if (!segment.startsWith(first) || !segment.endsWith(last) || segment.length < first.length + last.length) return false;
  let at = first.length;
  const end = segment.length - last.length;
  for (const part of parts.slice(1, -1)) {
    const found = segment.indexOf(part, at);
    if (found === -1 || found + part.length > end) return false;
    at = found + part.length;
  }
  return true;
}

/**
 * Matches folder segments against glob segments, where `**` stands for zero or more segments.
 * @param {string[]} globs
 * @param {string[]} segments
 * @returns {boolean}
 */
function pathMatches(globs, segments) {
  if (globs.length === 0) return segments.length === 0;
  const [head, ...rest] = globs;
  if (head === '**') {
    for (let skip = 0; skip <= segments.length; skip += 1) {
      if (segments.slice(0, skip).some((segment) => segment.startsWith('.'))) break;
      if (pathMatches(rest, segments.slice(skip))) return true;
    }
    return false;
  }
  return segments.length > 0 && segmentMatches(/** @type {string} */ (head), /** @type {string} */ (segments[0])) && pathMatches(rest, segments.slice(1));
}

/** @param {string} glob */
const segmentsOf = (glob) => glob.replace(/^\.\//, '').replace(/\/+$/, '').split('/').filter((part) => part !== '' && part !== '.');

/**
 * Picks the member manifest paths that a `workspaces` field names, below the lockfile folder.
 * @param {unknown} workspaces A list of globs, or `{ packages: [...] }`.
 * @param {string[]} paths Repo-relative paths of every `package.json`.
 * @param {string} base The lockfile folder, empty or ending in `/`.
 * @returns {{ paths: string[], overflow: boolean }}
 */
export function matchWorkspaces(workspaces, paths, base) {
  const list = Array.isArray(workspaces) ? workspaces : workspaces && typeof workspaces === 'object' ? /** @type {any} */ (workspaces).packages : [];
  const globs = (Array.isArray(list) ? list : []).filter((glob) => typeof glob === 'string');
  const include = globs.filter((glob) => !glob.startsWith('!')).map(segmentsOf);
  const exclude = globs.filter((glob) => glob.startsWith('!')).map((glob) => segmentsOf(glob.slice(1)));
  const picked = [];
  for (const file of paths) {
    if (!file.startsWith(base) || !file.endsWith(`/${MANIFEST}`)) continue;
    const segments = file.slice(base.length, -(MANIFEST.length + 1)).split('/');
    if (segments.includes('node_modules') || segments.includes('..')) continue;
    if (!include.some((glob) => pathMatches(glob, segments))) continue;
    if (exclude.some((glob) => pathMatches(glob, segments))) continue;
    picked.push(file);
  }
  return picked.length > MAX_WORKSPACE_MEMBERS ? { paths: [], overflow: true } : { paths: picked, overflow: false };
}

/**
 * Merges member manifests into the root. Only a full read clears the workspace flag.
 * @param {ReturnType<typeof import('./manifest.mjs').parseManifest>} root
 * @param {ReturnType<typeof import('./manifest.mjs').parseManifest>[]} members
 * @param {boolean} complete True when every member read.
 */
export function mergeWorkspaces(root, members, complete) {
  const own = new Set([root.name, ...members.map((member) => member.name)].filter((name) => typeof name === 'string'));
  const all = [root, ...members];
  const union = (/** @type {'runtime' | 'dev' | 'optional' | 'peer'} */ field) =>
    [...new Set(all.flatMap((manifest) => manifest[field]))].filter((name) => !own.has(name));
  /** @type {Record<string, string>} */
  const ranges = {};
  for (const manifest of all) {
    for (const [name, range] of Object.entries(manifest.ranges)) {
      if (!Object.hasOwn(ranges, name)) Object.defineProperty(ranges, name, { value: range, enumerable: true, writable: true, configurable: true });
    }
  }
  return {
    ...root,
    runtime: union('runtime'),
    dev: union('dev'),
    optional: union('optional'),
    peer: union('peer'),
    ranges,
    workspaces: complete ? false : root.workspaces,
  };
}
