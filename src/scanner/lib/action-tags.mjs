// Reads the tags of commit-pinned actions from git's ref advertisement, and sets each pin's version (ADR-0051).
// The reader sends no token. Notes hold counts and fixed causes, never response text.

import { readText } from './body.mjs';

const MAX_REFS_BYTES = 5_000_000;
const TIMEOUT_MS = 30_000;
const COMMIT = /^[0-9a-f]{40}$/;
const ACTION_NAME = /^[a-z0-9-]+\/[a-z0-9._-]+$/;
const VERSION_TAG = /^v?(\d+(?:\.\d+)*)$/;
const REF_LINE = /^([0-9a-f]{40}) refs\/tags\/([^\s^]+)(\^\{\})?$/;

/**
 * Parses a smart HTTP ref advertisement into the tag names on each commit.
 * An annotated tag maps to the commit on its peeled line.
 * @param {string} text
 * @returns {Map<string, string[]>}
 */
export function parseRefAdvertisement(text) {
  /** @type {Map<string, string>} */
  const commitByTag = new Map();
  /** @type {string[]} */
  const order = [];
  for (const raw of text.split('\n')) {
    // Each line starts with a 4-digit pkt-line length, and the first ref line carries capabilities after a NUL.
    const line = raw.replace(/^(?:0000)*[0-9a-f]{4}/, '').split('\0')[0];
    const match = REF_LINE.exec(line);
    if (!match) continue;
    const [, commit, tag, peeled] = /** @type {[string, string, string, string | undefined]} */ (/** @type {unknown} */ (match));
    if (!commitByTag.has(tag)) order.push(tag);
    if (peeled || !commitByTag.has(tag)) commitByTag.set(tag, commit);
  }
  /** @type {Map<string, string[]>} */
  const tagsByCommit = new Map();
  for (const tag of order) {
    const commit = /** @type {string} */ (commitByTag.get(tag));
    tagsByCommit.set(commit, [...(tagsByCommit.get(commit) ?? []), tag]);
  }
  return tagsByCommit;
}

/**
 * Picks the highest version tag. On equal numbers, the tag with more parts wins, so `v4.1.1` beats `v4`.
 * @param {string[]} tags
 * @returns {string | null}
 */
export function highestTag(tags) {
  let best = null;
  /** @type {number[]} */
  let bestParts = [];
  for (const tag of tags) {
    const match = VERSION_TAG.exec(tag);
    if (!match) continue;
    const parts = /** @type {string} */ (match[1]).split('.').map(Number);
    if (best === null || compareParts(parts, bestParts) > 0) {
      best = tag;
      bestParts = parts;
    }
  }
  return best;
}

/**
 * @param {number[]} a
 * @param {number[]} b
 */
function compareParts(a, b) {
  for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
    if (a[i] !== b[i]) return /** @type {number} */ (a[i]) - /** @type {number} */ (b[i]);
  }
  return a.length - b.length;
}

/**
 * Creates a reader that fetches each action repo's refs once, with no credentials.
 * @param {{ fetch?: typeof globalThis.fetch }} [options]
 * @returns {(name: string) => Promise<{ tags: Map<string, string[]> | null, reason?: string }>}
 */
export function createActionTagReader({ fetch = globalThis.fetch } = {}) {
  /** @type {Map<string, Promise<{ tags: Map<string, string[]> | null, reason?: string }>>} */
  const cache = new Map();

  /** @param {string} name */
  async function fetchOne(name) {
    if (!ACTION_NAME.test(name) || name.split('/').some((part) => part === '.' || part === '..')) return { tags: null, reason: 'action name not allowed' };
    try {
      const response = await fetch(`https://github.com/${name}.git/info/refs?service=git-upload-pack`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!response.ok) return { tags: null, reason: `tag read failed: HTTP ${response.status}` };
      return { tags: parseRefAdvertisement(await readText(response, { maxBytes: MAX_REFS_BYTES })) };
    } catch {
      return { tags: null, reason: 'tag read failed' };
    }
  }

  return (name) => {
    let pending = cache.get(name);
    if (!pending) {
      pending = fetchOne(name);
      cache.set(name, pending);
    }
    return pending;
  };
}

/** @param {number} n @param {string} one @param {string} many */
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/**
 * Sets each commit pin's version from the tags on its commit.
 * A comment that a tag on the commit carries stays. Any other pin keeps its version when no version tag applies.
 * @template {{ name: string, version: string, path: string, resolved?: string | null }} T
 * @param {T[]} packages
 * @param {(name: string) => Promise<{ tags: Map<string, string[]> | null, reason?: string }>} readTags
 * @returns {Promise<{ packages: T[], note?: string }>}
 */
export async function resolveActionPins(packages, readTags) {
  let fromTags = 0;
  let replaced = 0;
  let unread = 0;
  let firstReason = '';
  /** @type {Map<string, T>} */
  const byKey = new Map();
  for (const pkg of packages) {
    const commit = pkg.resolved?.split('#')[1] ?? '';
    let version = pkg.version;
    if (COMMIT.test(commit)) {
      const { tags, reason } = await readTags(pkg.name);
      if (!tags) {
        unread += 1;
        firstReason ||= reason ?? 'tag read failed';
      } else {
        const onCommit = tags.get(commit) ?? [];
        const tag = highestTag(onCommit);
        const commented = version !== commit;
        if (tag !== null && !commented) {
          version = tag;
          fromTags += 1;
        } else if (tag !== null && !onCommit.includes(version)) {
          version = tag;
          replaced += 1;
        }
      }
    }
    const key = `${pkg.name}@${version}`;
    if (!byKey.has(key)) byKey.set(key, { ...pkg, version, path: key });
  }
  const parts = [];
  if (fromTags > 0) parts.push(`${plural(fromTags, 'commit pin', 'commit pins')} read ${fromTags === 1 ? 'its version' : 'their versions'} from tags.`);
  if (replaced > 0) parts.push(`${plural(replaced, 'tag comment', 'tag comments')} named no tag on ${replaced === 1 ? 'its commit, so the tag version replaced it' : 'their commits, so the tag versions replaced them'}.`);
  if (unread > 0) parts.push(`Tags not read for ${plural(unread, 'action', 'actions')}: ${firstReason}.`);
  return parts.length > 0 ? { packages: [...byKey.values()], note: parts.join(' ') } : { packages: [...byKey.values()] };
}
