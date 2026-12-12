// Popular names client. It downloads the npm-high-impact list once per run.
// It reads the file as text and never runs it.

import { BodyError, discardBody, readText } from './body.mjs';

export const POPULAR_URL = 'https://raw.githubusercontent.com/wooorm/npm-high-impact/main/lib/top.js';
export const TIMEOUT_MS = 30000;
export const MAX_LIST_BYTES = 5_000_000;
export const TOP_COUNT = 5000;

const PREFIX = 'popular package list';
const QUOTED = /'([^'\\\n]*)'/g;
const NAME_PART = /^[a-z0-9-~][a-z0-9-._~]*$/;
const MAX_NAME_LENGTH = 214;

/**
 * A popular list that the client could not load. The message never holds the URL.
 */
export class PopularListError extends Error {
  /**
   * @param {string} message The reason, never the URL.
   * @param {number | null} status The HTTP status, or null if no answer arrived.
   */
  constructor(message, status) {
    super(message);
    this.name = 'PopularListError';
    /** @type {number | null} */
    this.status = status;
  }
}

/**
 * @typedef {object} PopularList
 * @property {Set<string>} all Every valid name in the file.
 * @property {string[]} top The first TOP_COUNT unscoped names in file order, each once.
 */

/**
 * @typedef {object} PopularClientOptions
 * @property {typeof globalThis.fetch} [fetch]
 * @property {string} [url]
 */

/**
 * @typedef {object} PopularClient
 * @property {() => Promise<PopularList>} load
 */

/**
 * Checks a string against the npm name rules the list needs.
 * @param {string} name
 * @returns {boolean}
 */
function isValidName(name) {
  if (name.length < 1 || name.length > MAX_NAME_LENGTH) return false;
  if (name.startsWith('@')) {
    const parts = name.slice(1).split('/');
    return parts.length === 2 && parts.every((part) => NAME_PART.test(part));
  }
  return NAME_PART.test(name);
}

/**
 * Reads every single-quoted valid name from the file text.
 * @param {string} text
 * @returns {PopularList}
 */
function parseList(text) {
  /** @type {Set<string>} */
  const all = new Set();
  /** @type {string[]} */
  const top = [];
  for (const [, name] of text.matchAll(QUOTED)) {
    if (!isValidName(name) || all.has(name)) continue;
    all.add(name);
    if (!name.startsWith('@') && top.length < TOP_COUNT) top.push(name);
  }
  return { all, top };
}

/**
 * Creates a popular names client with a cache for one run.
 * @param {PopularClientOptions} [options]
 * @returns {PopularClient}
 */
export function createPopularClient({ fetch = globalThis.fetch, url = POPULAR_URL } = {}) {
  /** @type {Promise<PopularList> | null} */
  let list = null;

  /**
   * Sends one GET for the list and reads its names.
   * @returns {Promise<PopularList>}
   */
  async function download() {
    let response;
    try {
      response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'text/plain' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      const errorName = error instanceof Error ? error.name : 'Error';
      throw new PopularListError(`${PREFIX} request failed: ${errorName}`, null);
    }

    const { status } = response;
    if (!response.ok) {
      await discardBody(response);
      throw new PopularListError(`${PREFIX} request failed with status ${status}`, status);
    }

    let text;
    try {
      text = await readText(response, { maxBytes: MAX_LIST_BYTES });
    } catch (error) {
      const reason = error instanceof BodyError ? error.message : 'body read failed';
      throw new PopularListError(`${PREFIX} ${reason}`, status);
    }

    const parsed = parseList(text);
    if (parsed.all.size === 0) throw new PopularListError(`${PREFIX} holds no package names`, status);
    return parsed;
  }

  /**
   * Loads the list. Concurrent and later calls share one request.
   * A failed download stays failed for the run, so later calls reject with the same error.
   * Each call gets its own copy, so a caller can't change the cache.
   * @returns {Promise<PopularList>}
   */
  function load() {
    list ??= download();
    return list.then(({ all, top }) => ({ all: new Set(all), top: [...top] }));
  }

  return { load };
}
