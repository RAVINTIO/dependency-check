// A one-hour disk cache for tokenless registry GET reads (ADR-0082).
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

/** How long an entry stays fresh. */
export const CACHE_TTL_MS = 60 * 60 * 1000;

/** The largest body the cache stores. */
export const MAX_ENTRY_BYTES = 16 * 1024 * 1024;

/** Headers the cache never stores, as the stored body is already decoded and whole. */
const DROPPED_HEADERS = new Set(['content-encoding', 'content-length', 'transfer-encoding', 'set-cookie', 'connection']);

/**
 * Gives the default cache folder from the environment, or undefined when none applies.
 * @param {Record<string, string | undefined>} env
 * @returns {string | undefined}
 */
export function cacheDirFor(env) {
  if (env.XDG_CACHE_HOME) return path.join(env.XDG_CACHE_HOME, 'dependency-check');
  if (env.LOCALAPPDATA) return path.join(env.LOCALAPPDATA, 'dependency-check');
  if (env.HOME) return path.join(env.HOME, '.cache', 'dependency-check');
  return undefined;
}

/**
 * Wraps a fetch with the disk cache. Only a GET with no body and no
 * `Authorization` or `Cookie` header can use the cache. Only a 200 answer with a
 * body up to MAX_ENTRY_BYTES is stored. Any cache fault falls back to the network.
 * @param {{ fetch: typeof globalThis.fetch, dir: string, now?: () => number, ttlMs?: number, fs?: typeof fs }} options
 * @returns {typeof globalThis.fetch}
 */
export function createCachedFetch({ fetch, dir, now = Date.now, ttlMs = CACHE_TTL_MS, fs: files = fs }) {
  /** @type {Promise<boolean> | undefined} */
  let ready;
  const usable = () => (ready ??= prepare(files, dir));

  return async (input, init = {}) => {
    const url = cacheableUrl(input, init);
    if (url === null || !(await usable())) return fetch(input, init);
    const file = path.join(dir, `${createHash('sha256').update(url).digest('hex')}.json`);
    const hit = await readEntry(files, file, url, now(), ttlMs);
    if (hit) return hit;
    const response = await fetch(input, init);
    if (response.status !== 200) return response;
    const declared = Number(response.headers.get('content-length'));
    if (Number.isFinite(declared) && declared > MAX_ENTRY_BYTES) return response;
    const read = await readCapped(response);
    /** @type {Record<string, string>} */
    const headers = {};
    response.headers.forEach((value, name) => {
      if (!DROPPED_HEADERS.has(name)) headers[name] = value;
    });
    if (read.overflow) return new Response(read.stream, { status: response.status, statusText: response.statusText, headers });
    const body = read.body;
    await writeEntry(files, dir, file, { url, storedAt: now(), status: 200, headers, body: body.toString('base64') });
    return new Response(body, { status: response.status, statusText: response.statusText, headers });
  };
}

/**
 * Reads a body up to MAX_ENTRY_BYTES. Past the cap it stops reading and gives a
 * stream of the chunks read so far followed by the rest of the original body.
 * @param {Response} response
 * @returns {Promise<{ overflow: false, body: Buffer } | { overflow: true, stream: ReadableStream<Uint8Array> }>}
 */
async function readCapped(response) {
  if (!response.body) return { overflow: false, body: Buffer.alloc(0) };
  const reader = response.body.getReader();
  /** @type {Uint8Array[]} */
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return { overflow: false, body: Buffer.concat(chunks, total) };
    chunks.push(value);
    total += value.byteLength;
    if (total > MAX_ENTRY_BYTES) break;
  }
  const stream = new ReadableStream({
    async pull(controller) {
      const next = chunks.shift();
      if (next) return controller.enqueue(next);
      try {
        const { done, value } = await reader.read();
        if (done) controller.close();
        else controller.enqueue(value);
      } catch (error) {
        controller.error(error);
      }
    },
    cancel(reason) {
      return reader.cancel(reason);
    },
  });
  return { overflow: true, stream };
}

/**
 * Gives the URL of a cacheable read, or null.
 * @param {Request | string | URL} input
 * @param {RequestInit} init
 * @returns {string | null}
 */
function cacheableUrl(input, init) {
  const request = input instanceof Request ? input : null;
  const method = (init.method ?? request?.method ?? 'GET').toUpperCase();
  if (method !== 'GET' || init.body != null) return null;
  const headers = new Headers(request?.headers);
  new Headers(init.headers).forEach((value, name) => headers.set(name, value));
  if (headers.has('authorization') || headers.has('cookie')) return null;
  return request ? request.url : String(input);
}

/**
 * Makes the folder with mode 0700. Tells whether the cache can use it: the
 * current user must own it and no other user may write to it.
 * @param {typeof fs} files
 * @param {string} dir
 * @returns {Promise<boolean>}
 */
async function prepare(files, dir) {
  try {
    await files.mkdir(dir, { recursive: true, mode: 0o700 });
    const info = await files.stat(dir);
    if (!info.isDirectory()) return false;
    if ((info.mode & 0o022) !== 0) return false;
    if (typeof process.getuid === 'function' && info.uid !== process.getuid()) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Reads a fresh entry for the URL, or null.
 * @param {typeof fs} files
 * @param {string} file
 * @param {string} url
 * @param {number} at
 * @param {number} ttlMs
 * @returns {Promise<Response | null>}
 */
async function readEntry(files, file, url, at, ttlMs) {
  try {
    const entry = JSON.parse(await files.readFile(file, 'utf8'));
    if (entry.url !== url || entry.status !== 200 || typeof entry.body !== 'string') return null;
    if (!(typeof entry.storedAt === 'number' && at - entry.storedAt < ttlMs && at >= entry.storedAt)) return null;
    return new Response(Buffer.from(entry.body, 'base64'), { status: 200, headers: entry.headers ?? {} });
  } catch {
    return null;
  }
}

/**
 * Writes an entry to a temporary file with mode 0600, then renames it into place.
 * A failed write leaves no entry and raises nothing.
 * @param {typeof fs} files
 * @param {string} dir
 * @param {string} file
 * @param {object} entry
 */
async function writeEntry(files, dir, file, entry) {
  const temp = path.join(dir, `.${randomBytes(8).toString('hex')}.tmp`);
  try {
    await files.writeFile(temp, JSON.stringify(entry), { mode: 0o600, flag: 'wx' });
    await files.rename(temp, file);
  } catch {
    await files.rm(temp, { force: true }).catch(() => {});
  }
}
