// Opt-in incremental cache for the mutation runner.
// A cached outcome is reused only when the mutant key and every test file hash match.

import { createHash } from 'node:crypto';
import { constants } from 'node:fs';
import { lstat, mkdir, open, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export const CACHE_VERSION = 1;
export const CACHE_DIR = '.mutate';
export const CACHE_FILE = 'incremental.json';

/** Largest cache file we read, in bytes. */
export const MAX_CACHE_BYTES = 50 * 1024 * 1024;

/** Characters of context kept on each side of the replaced range. */
export const CONTEXT = 40;

const OUTCOMES = new Set(['killed', 'survived', 'timedOut', 'invalid', 'noCoverage']);
const HEX64 = /^[0-9a-f]{64}$/;

/**
 * @typedef {{ outcome: string, tests: Record<string, string> }} Entry
 * @typedef {{ version: number, entries: Record<string, Entry> }} Cache
 */

/** @param {string | Buffer} data */
const sha256 = (data) => createHash('sha256').update(data).digest('hex');

/**
 * Stable key for one mutant. Edits more than CONTEXT characters away keep the key.
 * @param {string} modulePath
 * @param {string} original
 * @param {number} start
 * @param {number} end
 * @param {string} to
 * @param {string} mutator
 * @returns {string}
 */
export function mutantKey(modulePath, original, start, end, to, mutator) {
  const before = original.slice(Math.max(0, start - CONTEXT), start);
  const after = original.slice(end, end + CONTEXT);
  return sha256(JSON.stringify([modulePath, mutator, original.slice(start, end), to, before, after]));
}

/**
 * Hash each file's bytes.
 * @param {string} root
 * @param {string[]} paths relative to root
 * @returns {Promise<Record<string, string>>}
 */
export async function hashFiles(root, paths) {
  /** @type {Record<string, string>} */
  const out = Object.create(null);
  for (const p of paths) out[p] = sha256(await readFile(join(root, p)));
  return out;
}

/** @returns {Cache} */
const empty = () => ({ version: CACHE_VERSION, entries: Object.create(null) });

/** @param {unknown} v */
const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * @param {unknown} raw
 * @returns {Entry | undefined}
 */
function cleanEntry(raw) {
  if (!isObject(raw)) return undefined;
  const { outcome, tests } = /** @type {any} */ (raw);
  if (typeof outcome !== 'string' || !OUTCOMES.has(outcome) || !isObject(tests)) return undefined;
  /** @type {Record<string, string>} */
  const clean = Object.create(null);
  for (const [k, h] of Object.entries(tests)) {
    if (typeof h !== 'string' || !HEX64.test(h)) return undefined;
    clean[k] = h;
  }
  return { outcome, tests: clean };
}

/**
 * Read the cache. Any problem yields an empty cache.
 * @param {string} root
 * @returns {Promise<Cache>}
 */
export async function loadCache(root) {
  let text;
  try {
    const fh = await open(join(root, CACHE_DIR, CACHE_FILE), constants.O_RDONLY | constants.O_NOFOLLOW);
    try {
      const st = await fh.stat();
      if (!st.isFile() || st.size > MAX_CACHE_BYTES) return empty();
      text = await fh.readFile('utf8');
    } finally {
      await fh.close();
    }
  } catch {
    return empty();
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return empty();
  }
  if (!isObject(data) || data.version !== CACHE_VERSION || !isObject(data.entries)) return empty();
  const cache = empty();
  for (const [key, raw] of Object.entries(data.entries)) {
    const entry = cleanEntry(raw);
    if (entry) cache.entries[key] = entry;
  }
  return cache;
}

/**
 * Stored outcome when the test hashes match exactly.
 * @param {Cache} cache
 * @param {string} key
 * @param {Record<string, string>} testHashes
 * @returns {string | undefined}
 */
export function lookup(cache, key, testHashes) {
  if (!Object.hasOwn(cache.entries, key)) return undefined;
  const entry = cache.entries[key];
  const stored = Object.keys(entry.tests);
  const wanted = Object.keys(testHashes);
  if (stored.length !== wanted.length) return undefined;
  for (const k of wanted) {
    if (!Object.hasOwn(entry.tests, k) || entry.tests[k] !== testHashes[k]) return undefined;
  }
  return entry.outcome;
}

/**
 * @param {Cache} cache
 * @param {string} key
 * @param {string} outcome
 * @param {Record<string, string>} testHashes
 */
export function record(cache, key, outcome, testHashes) {
  cache.entries[key] = { outcome, tests: { ...testHashes } };
}

/**
 * @param {string} path
 * @returns {Promise<import('node:fs').Stats | undefined>}
 */
async function lstatOrNone(path) {
  try {
    return await lstat(path);
  } catch (err) {
    if (/** @type {NodeJS.ErrnoException} */ (err).code === 'ENOENT') return undefined;
    throw err;
  }
}

/**
 * Write the cache atomically. Refuses symlinks.
 * @param {string} root
 * @param {Cache} cache
 */
export async function saveCache(root, cache) {
  const dir = join(root, CACHE_DIR);
  // `recursive` lets two runs create the folder at once without EEXIST.
  if (!(await lstatOrNone(dir))) await mkdir(dir, { recursive: true });
  const st = await lstat(dir);
  if (st.isSymbolicLink()) throw new Error(`Refusing to write cache: ${dir} is a symlink`);
  if (!st.isDirectory()) throw new Error(`Refusing to write cache: ${dir} is not a directory`);
  const target = join(dir, CACHE_FILE);
  const tst = await lstatOrNone(target);
  if (tst?.isSymbolicLink()) throw new Error(`Refusing to write cache: ${target} is a symlink`);
  const tmp = join(dir, `${CACHE_FILE}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`);
  // Merge what another run saved since this one loaded, so parallel runs keep each other's entries.
  const entries = Object.assign(Object.create(null), (await loadCache(root)).entries, cache.entries);
  try {
    await writeFile(tmp, JSON.stringify({ version: CACHE_VERSION, entries }), { flag: 'wx' });
    await rename(tmp, target);
  } catch (err) {
    await rm(tmp, { force: true });
    throw err;
  }
}
