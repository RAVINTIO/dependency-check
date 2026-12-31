// npm tarball reader that downloads one tarball per name and version, checks its sha512,
// and lists its files in memory. It keeps a cache for one run and never writes to the disk (REQ-037).

import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';

import { discardBody } from './body.mjs';
import { campaignOf } from './campaigns.mjs';
import { CAPABILITIES, findCapabilities, hidesPayload, isCodeFile, redirectsPage, sendsSecrets } from './capabilities.mjs';
import { REGISTRY_URL } from './registry.mjs';

/** The time a tarball download may take, in milliseconds. */
export const TIMEOUT_MS = 60000;
/** The largest tarball the client downloads, in bytes. */
export const MAX_TARBALL_BYTES = 64_000_000;
/** The largest tar the client unzips, in bytes. */
export const MAX_UNPACKED_BYTES = 256_000_000;
/** A code file over this many bytes adds its size but feeds no capability scan. */
export const MAX_SCANNED_FILE_BYTES = 5_000_000;

const OCTET_MEDIA_TYPE = 'application/octet-stream';
const BLOCK = 512;

/**
 * A failed tarball read. `kind` says why: `hash` when the digest differs, `size` past a cap,
 * `format` for a corrupt gzip or tar, `status` for an HTTP error, and `network` when no answer arrived.
 */
export class TarballError extends Error {
  /**
   * @param {'hash' | 'size' | 'format' | 'status' | 'network'} kind
   * @param {string} message The reason, never the URL or a tarball path.
   * @param {number | null} [status] The HTTP status, or null if none applies.
   */
  constructor(kind, message, status = null) {
    super(message);
    this.name = 'TarballError';
    this.kind = kind;
    /** @type {number | null} */
    this.status = status;
  }
}

/**
 * @typedef {object} TarballClientOptions
 * @property {typeof globalThis.fetch} [fetch]
 * @property {string} [url] The registry base. A trailing slash is stripped.
 * @property {number} [maxBytes] The download cap, MAX_TARBALL_BYTES by default.
 * @property {number} [maxUnpackedBytes] The unzip cap, MAX_UNPACKED_BYTES by default.
 */

/**
 * @typedef {object} TarballClient
 * @property {(name: string, version: string, sha512Hex: string) => Promise<string[]>} files
 * @property {(name: string, version: string, sha512Hex: string) => Promise<TarballSummary>} summary
 */

/**
 * Encodes a package name for the path. A scope keeps its `@` and its slash becomes `%2F`.
 * @param {string} name
 */
const encodeName = (name) => encodeURIComponent(name).replace(/^%40/, '@');

/**
 * Returns the name without its scope, as the tarball file name uses it.
 * @param {string} name
 */
const unscopedName = (name) => (name.startsWith('@') ? name.slice(name.indexOf('/') + 1) : name);

/**
 * A 429 or a 5xx means the registry is unwell, so the whole run stops.
 * @param {number} status
 */
const isRunWideStatus = (status) => status === 429 || (status >= 500 && status <= 599);

/** @param {string} message */
const formatError = (message) => new TarballError('format', message);

/**
 * Reads a NUL-terminated text field.
 * @param {Uint8Array} bytes
 * @param {number} start
 * @param {number} length
 */
function readString(bytes, start, length) {
  const field = bytes.subarray(start, start + length);
  const end = field.indexOf(0);
  return Buffer.from(end === -1 ? field : field.subarray(0, end)).toString('utf8');
}

/**
 * Reads a numeric field, in octal or in base-256 when the top bit is set.
 * @param {Uint8Array} bytes
 * @param {number} start
 * @param {number} length
 */
function readNumber(bytes, start, length) {
  if (bytes[start] & 0x80) {
    let value = bytes[start] & 0x7f;
    for (let i = start + 1; i < start + length; i += 1) value = value * 256 + bytes[i];
    if (!Number.isSafeInteger(value)) throw formatError('tar size is too large');
    return value;
  }
  const text = readString(bytes, start, length).trim();
  if (text === '') return 0;
  if (!/^[0-7]+$/.test(text)) throw formatError('tar number field is not octal');
  return parseInt(text, 8);
}

/**
 * Checks a header checksum: the sum of its bytes with the checksum field read as spaces.
 * @param {Uint8Array} header
 */
function checksumMatches(header) {
  let expected;
  try {
    expected = readNumber(header, 148, 8);
  } catch {
    return false;
  }
  let unsigned = 0;
  let signed = 0;
  for (let i = 0; i < BLOCK; i += 1) {
    const byte = i >= 148 && i < 156 ? 0x20 : header[i];
    unsigned += byte;
    signed += byte > 127 ? byte - 256 : byte;
  }
  return expected === unsigned || expected === signed;
}

/**
 * Reads the `path` from a pax extended header body.
 * @param {Uint8Array} body
 * @returns {string | null}
 */
function paxPath(body) {
  const bytes = Buffer.from(body);
  let path = null;
  let offset = 0;
  // Each record is `{length} {key}={value}\n`, and its length counts bytes, not characters.
  while (offset < bytes.length) {
    const space = bytes.indexOf(0x20, offset);
    if (space === -1) break;
    const length = Number(bytes.toString('ascii', offset, space));
    if (!Number.isInteger(length) || length <= space - offset || offset + length > bytes.length) {
      throw formatError('pax record is corrupt');
    }
    const record = bytes.toString('utf8', space + 1, offset + length);
    offset += length;
    const equals = record.indexOf('=');
    if (equals === -1) continue;
    if (record.slice(0, equals) === 'path') path = record.slice(equals + 1).replace(/\n$/, '');
  }
  return path;
}

/**
 * Removes the top folder, such as `package/`, and drops empty and `.` segments, as npm's extract does.
 * The rest stays as given text, so `..` comes back as text.
 * @param {string} path
 * @returns {string} The path, or '' for an entry with no top folder, which npm drops.
 */
const stripTop = (path) => {
  const segments = path.split('/').filter((segment) => segment !== '' && segment !== '.');
  return segments.slice(1).join('/');
};

/**
 * Lists the regular files in a tar archive held in memory. It never writes to the disk
 * and never resolves a path against it, so `../x` comes back as text.
 * @param {Uint8Array} tar
 * @returns {string[]} The sorted, de-duplicated paths, with the top folder removed.
 * @throws {TarballError} With kind `format` for an entry past the end or a corrupt pax record.
 */
export function listTar(tar) {
  /** @type {Set<string>} */
  const files = new Set();
  walkTar(tar, (path) => files.add(path));
  return [...files].sort();
}

/**
 * Calls `visit` with the path and bytes of each regular file in a tar archive held in memory.
 * The path has its top folder removed. An entry with no path past the top folder is skipped.
 * @param {Uint8Array} tar
 * @param {(path: string, body: Uint8Array) => void} visit
 * @param {{ keepTop?: boolean }} [options] `keepTop` keeps the top folder, for an archive with none such as a `.gem`.
 * @throws {TarballError} With kind `format` for an entry past the end or a corrupt pax record.
 */
export function walkTar(tar, visit, { keepTop = false } = {}) {
  /** @type {string | null} */
  let nextName = null;
  let offset = 0;
  while (offset + BLOCK <= tar.length) {
    const header = tar.subarray(offset, offset + BLOCK);
    if (header.every((byte) => byte === 0)) {
      const next = tar.subarray(offset + BLOCK, offset + 2 * BLOCK);
      if (next.length < BLOCK || next.every((byte) => byte === 0)) break;
      offset += BLOCK;
      continue;
    }
    // npm's tar warns on a bad header block, skips it, and reads on. The scanner does the same.
    if (!checksumMatches(header)) {
      offset += BLOCK;
      continue;
    }
    const size = readNumber(header, 124, 12);
    const start = offset + BLOCK;
    if (start + size > tar.length) throw formatError('tar entry runs past the end');
    const body = tar.subarray(start, start + size);
    offset = start + Math.ceil(size / BLOCK) * BLOCK;

    const type = String.fromCharCode(header[156]);
    if (type === 'L') {
      nextName = readString(body, 0, body.length);
      continue;
    }
    if (type === 'x') {
      nextName = paxPath(body) ?? nextName;
      continue;
    }
    if (type === 'g') continue;

    let name = readString(header, 0, 100);
    const ustar = readString(header, 257, 6) === 'ustar';
    const prefix = ustar ? readString(header, 345, 155) : '';
    if (prefix !== '') name = `${prefix}/${name}`;
    if (nextName !== null) name = nextName;
    nextName = null;

    if (type !== '0' && type !== '\0' && type !== '7') continue;
    const path = keepTop ? name.split('/').filter((segment) => segment !== '' && segment !== '.').join('/') : stripTop(name);
    if (path !== '') visit(path, body);
  }
}

/**
 * @typedef {{ files: string[], capabilities: import('./capabilities.mjs').Capability[], codeBytes: number, unscanned: number, redirectFiles: string[], campaignFiles: string[], hiddenInstallFiles: string[], exfiltratingInstallFiles: string[] }} TarballSummary
 */

/**
 * Summarises a tar archive held in memory: its files, the capabilities its code files use, and their bytes.
 * A code file over MAX_SCANNED_FILE_BYTES adds its bytes but no capability. The summary keeps no contents.
 * @param {Uint8Array} tar
 * @returns {TarballSummary}
 */
export function summariseTar(tar) {
  // npm writes the entries in order, so the last copy of a path is the one it installs.
  /** @type {Map<string, Buffer | null>} */
  const entries = new Map();
  walkTar(tar, (path, body) => {
    entries.delete(path);
    entries.set(path, isCodeFile(path) || path === 'package.json' ? /** @type {Buffer} */ (body) : null);
  });
  /** @type {Set<import('./capabilities.mjs').Capability>} */
  const found = new Set();
  let codeBytes = 0;
  let unscanned = 0;
  /** @type {string[]} */
  const redirectFiles = [];
  /** @type {string[]} */
  const campaignFiles = [];
  for (const [path, body] of entries) {
    if (body === null || !isCodeFile(path)) continue;
    codeBytes += body.length;
    if (body.length > MAX_SCANNED_FILE_BYTES) {
      unscanned += 1;
      continue;
    }
    const text = Buffer.from(body.buffer, body.byteOffset, body.length).toString('latin1');
    for (const capability of findCapabilities(text)) found.add(capability);
    if (redirectsPage(text)) redirectFiles.push(path);
    if (campaignOf(text) !== null) campaignFiles.push(path);
  }
  return {
    files: [...entries.keys()].sort(),
    capabilities: CAPABILITIES.filter((capability) => found.has(capability)),
    codeBytes,
    unscanned,
    redirectFiles: redirectFiles.sort(),
    campaignFiles: campaignFiles.sort(),
    ...installFindings(entries),
  };
}

/** The scripts that npm runs when it installs a package. */
const INSTALL_SCRIPTS = ['preinstall', 'install', 'postinstall'];

/** Inline code after `node -e` or `node --eval`, in double or single quotes. */
const INLINE_CODE = /\bnode\s+(?:-e|--eval)\s+(?:"((?:[^"\\]|\\.)*)"|'([^']*)')/g;

/** The file that `node` runs, as the first word after it that is not a flag. */
const NODE_FILE = /\bnode\s+(?!-)([^\s;&|'"]+)/g;

/**
 * Decodes the bytes of a scanned file as text, or returns null for a file that the summary skips.
 * @param {Buffer | null | undefined} body
 */
function textOf(body) {
  if (!body || body.length > MAX_SCANNED_FILE_BYTES) return null;
  return Buffer.from(body.buffer, body.byteOffset, body.length).toString('latin1');
}

/**
 * Returns the code that the install scripts in `package.json` run, keyed by file: each file that a script runs with
 * `node`, and `package.json` itself for inline `node -e` code. No script runs.
 * @param {Map<string, Buffer | null>} entries
 * @returns {Array<[string, string]>}
 */
function installCode(entries) {
  const manifestText = textOf(entries.get('package.json'));
  if (manifestText === null) return [];
  let scripts;
  try {
    scripts = JSON.parse(manifestText)?.scripts;
  } catch {
    return [];
  }
  if (!scripts || typeof scripts !== 'object') return [];
  /** @type {Array<[string, string]>} */
  const out = [];
  for (const name of INSTALL_SCRIPTS) {
    const script = Object.hasOwn(scripts, name) ? scripts[name] : undefined;
    if (typeof script !== 'string') continue;
    for (const m of script.matchAll(INLINE_CODE)) out.push(['package.json', (m[1] ?? m[2]).replace(/\\(.)/g, '$1')]);
    for (const m of script.matchAll(NODE_FILE)) {
      const path = m[1].replace(/^(?:\.\/)+/, '');
      const file = [path, `${path}.js`, `${path}/index.js`].find((p) => isCodeFile(p) && entries.get(p));
      const text = file === undefined ? null : textOf(entries.get(file));
      if (file !== undefined && text !== null) out.push([file, text]);
    }
  }
  return out;
}

/**
 * Lists the install files that hide a payload (REQ-184) and those that send secrets (REQ-185).
 * @param {Map<string, Buffer | null>} entries
 * @returns {{ hiddenInstallFiles: string[], exfiltratingInstallFiles: string[] }}
 */
function installFindings(entries) {
  const code = installCode(entries);
  /** @param {(text: string) => boolean} rule */
  const filesFor = (rule) => [...new Set(code.filter(([, text]) => rule(text)).map(([file]) => file))].sort();
  return { hiddenInstallFiles: filesFor((text) => hidesPayload(text)), exfiltratingInstallFiles: filesFor(sendsSecrets) };
}

/**
 * Reads a body as bytes, up to `maxBytes`. It rejects as soon as the cap is passed.
 * @param {Response} response
 * @param {number} maxBytes
 * @returns {Promise<Buffer>}
 */
export async function readBytes(response, maxBytes) {
  const tooLarge = () => new TarballError('size', `tarball is larger than ${maxBytes} bytes`);
  const declared = Number(response.headers?.get?.('content-length'));
  if (Number.isFinite(declared) && declared > maxBytes) {
    await discardBody(response);
    throw tooLarge();
  }
  if (!response.body) return Buffer.alloc(0);
  const reader = response.body.getReader();
  /** @type {Uint8Array[]} */
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => {});
      throw tooLarge();
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks, total);
}

/**
 * Unzips a tarball, up to `maxUnpackedBytes`.
 * @param {Buffer} bytes
 * @param {number} maxUnpackedBytes
 */
export function gunzip(bytes, maxUnpackedBytes) {
  try {
    return gunzipSync(bytes, { maxOutputLength: maxUnpackedBytes });
  } catch (error) {
    if (error instanceof RangeError || /** @type {any} */ (error)?.code === 'ERR_BUFFER_TOO_LARGE') {
      throw new TarballError('size', `tarball unpacks past ${maxUnpackedBytes} bytes`);
    }
    throw formatError('tarball is not valid gzip');
  }
}

/**
 * Creates a tarball client with a cache for one run. It caches a summary per tarball, not the bytes.
 * @param {TarballClientOptions} [options]
 * @returns {TarballClient}
 */
export function createTarballClient({
  fetch = globalThis.fetch,
  url = REGISTRY_URL,
  maxBytes = MAX_TARBALL_BYTES,
  maxUnpackedBytes = MAX_UNPACKED_BYTES,
} = {}) {
  const base = url.replace(/\/$/, '');
  /**
   * The promise for each name and version asked so far.
   * @type {Map<string, Promise<TarballSummary>>}
   */
  const cache = new Map();
  /**
   * The first run-wide failure. Once set, each key not in the cache rejects with it and sends no request.
   * @type {TarballError | null}
   */
  let failure = null;

  /**
   * Fails the run with this error, or with an earlier one, and throws it.
   * @param {TarballError} error
   * @returns {never}
   */
  function failRun(error) {
    failure ??= error;
    throw failure;
  }

  /**
   * Downloads, checks, and summarises one tarball.
   * @param {string} name
   * @param {string} version
   * @param {string} sha512Hex
   * @returns {Promise<TarballSummary>}
   */
  async function fetchSummary(name, version, sha512Hex) {
    const path = `${encodeName(name)}/-/${unscopedName(name)}-${encodeURIComponent(version)}.tgz`;
    let response;
    try {
      response = await fetch(`${base}/${path}`, {
        method: 'GET',
        headers: { Accept: OCTET_MEDIA_TYPE },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      const errorName = error instanceof Error ? error.name : 'Error';
      failRun(new TarballError('network', `npm tarball request failed: ${errorName}`, null));
    }

    const { status } = response;
    if (!response.ok) {
      await discardBody(response);
      const error = new TarballError('status', `npm tarball request failed with status ${status}`, status);
      if (isRunWideStatus(status)) failRun(error);
      // A 404 or any other 4xx fails this key only.
      throw error;
    }

    let bytes;
    try {
      bytes = await readBytes(response, maxBytes);
    } catch (error) {
      if (error instanceof TarballError) throw error;
      const errorName = error instanceof Error ? error.name : 'Error';
      failRun(new TarballError('network', `npm tarball read failed: ${errorName}`, null));
    }

    // Check the digest before the bytes reach the unzipper.
    const digest = createHash('sha512').update(bytes).digest('hex');
    if (digest !== String(sha512Hex).toLowerCase()) {
      throw new TarballError('hash', 'npm tarball sha512 does not match');
    }
    return summariseTar(gunzip(bytes, maxUnpackedBytes));
  }

  /**
   * Summarises one name and version. Calls for the same key share one request,
   * and a rejection stays cached for that key. After a run-wide failure, a key asked before
   * still gets its answer, and a key not asked before rejects with that failure and sends no request.
   * @param {string} name
   * @param {string} version
   * @param {string} sha512Hex The expected sha512 of the tarball, in lower-case hex.
   * @returns {Promise<TarballSummary>}
   */
  function summary(name, version, sha512Hex) {
    const key = `${name}@${version}#${sha512Hex.toLowerCase()}`;
    const cached = cache.get(key);
    if (cached !== undefined) return cached;
    if (failure !== null) return Promise.reject(failure);
    const pending = fetchSummary(name, version, sha512Hex);
    // Mark a cached rejection as handled. Each caller still sees it.
    pending.catch(() => {});
    cache.set(key, pending);
    return pending;
  }

  /**
   * Lists the files of one name and version, from the same cached summary.
   * @param {string} name
   * @param {string} version
   * @param {string} sha512Hex The expected sha512 of the tarball, in lower-case hex.
   * @returns {Promise<string[]>}
   */
  function files(name, version, sha512Hex) {
    return summary(name, version, sha512Hex).then((result) => result.files);
  }

  return { files, summary };
}
