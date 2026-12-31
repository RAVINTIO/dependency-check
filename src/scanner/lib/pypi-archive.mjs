// Reads PyPI release files in memory and lists their install signals (ADR-0106).
// It verifies each file against its PyPI sha256, reads `.tar.gz` and `.whl` files, and runs no Python.
import { createHash } from 'node:crypto';
import { inflateRawSync } from 'node:zlib';
import { downloadsAndRuns, pthRunsHiddenCode } from './content-signals.mjs';
import { MAX_TARBALL_BYTES, MAX_UNPACKED_BYTES, MAX_SCANNED_FILE_BYTES, TIMEOUT_MS, TarballError, gunzip, readBytes, walkTar } from './tarball.mjs';
import { discardBody } from './body.mjs';

/** The only host the reader downloads from. */
export const FILES_HOST = 'files.pythonhosted.org';

/** @typedef {{ installDownloadFiles: string[], hiddenPthFiles: string[] }} PypiFileSummary */

/**
 * Reads the entries of a zip archive held in memory. Each entry is stored or deflated.
 * @param {Uint8Array} bytes
 * @param {number} maxUnpackedBytes The cap on all entries together.
 * @returns {Map<string, Buffer>}
 */
export function readZip(bytes, maxUnpackedBytes) {
  const buf = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.length);
  const invalid = () => new TarballError('format', 'file is not a valid zip');
  let end = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65_557); i -= 1) {
    if (buf.readUInt32LE(i) === 0x06054b50) { end = i; break; }
  }
  if (end < 0) throw invalid();
  const count = buf.readUInt16LE(end + 10);
  let at = buf.readUInt32LE(end + 16);
  /** @type {Map<string, Buffer>} */
  const out = new Map();
  let total = 0;
  for (let k = 0; k < count; k += 1) {
    if (at + 46 > buf.length || buf.readUInt32LE(at) !== 0x02014b50) throw invalid();
    const method = buf.readUInt16LE(at + 10);
    const packed = buf.readUInt32LE(at + 20);
    const size = buf.readUInt32LE(at + 24);
    const nameLength = buf.readUInt16LE(at + 28);
    const name = buf.toString('utf8', at + 46, at + 46 + nameLength);
    const local = buf.readUInt32LE(at + 42);
    at += 46 + nameLength + buf.readUInt16LE(at + 30) + buf.readUInt16LE(at + 32);
    if (name.endsWith('/')) continue;
    if (local + 30 > buf.length || buf.readUInt32LE(local) !== 0x04034b50) throw invalid();
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    if (start + packed > buf.length) throw invalid();
    total += size;
    if (total > maxUnpackedBytes) throw new TarballError('size', `zip unpacks past ${maxUnpackedBytes} bytes`);
    const data = buf.subarray(start, start + packed);
    if (method === 0) out.set(name, data);
    else if (method === 8) {
      try {
        out.set(name, inflateRawSync(data, { maxOutputLength: Math.max(1, size) }));
      } catch {
        throw invalid();
      }
    } else throw invalid();
  }
  return out;
}

/**
 * Lists the install signals of one release file: a top-level `setup.py` that downloads and runs code, and each
 * top-level `.pth` file that runs code (REQ-186). Another file type gives empty lists.
 * @param {string} filename
 * @param {Uint8Array} bytes
 * @returns {PypiFileSummary}
 */
export function summarisePypiFile(filename, bytes) {
  /** @type {Map<string, Buffer>} */
  let entries = new Map();
  if (/\.(?:tar\.gz|tgz)$/i.test(filename)) {
    const tar = gunzip(Buffer.from(bytes.buffer, bytes.byteOffset, bytes.length), MAX_UNPACKED_BYTES);
    walkTar(tar, (path, body) => {
      if (!path.includes('/')) entries.set(path, /** @type {Buffer} */ (body));
    });
  } else if (/\.(?:whl|zip)$/i.test(filename)) {
    entries = readZip(bytes, MAX_UNPACKED_BYTES);
  }
  /** @type {PypiFileSummary} */
  const out = { installDownloadFiles: [], hiddenPthFiles: [] };
  for (const [path, body] of entries) {
    if (path.includes('/') || body.length > MAX_SCANNED_FILE_BYTES) continue;
    const text = body.toString('latin1');
    if (path === 'setup.py' && downloadsAndRuns(text)) out.installDownloadFiles.push(path);
    if (path.endsWith('.pth') && pthRunsHiddenCode(text)) out.hiddenPthFiles.push(path);
  }
  out.installDownloadFiles.sort();
  out.hiddenPthFiles.sort();
  return out;
}

/**
 * Creates the PyPI release file reader, with a cache for one run keyed by sha256.
 * @param {{ fetch?: typeof globalThis.fetch }} [options]
 */
export function createPypiArchiveClient({ fetch = globalThis.fetch } = {}) {
  /** @type {Map<string, Promise<PypiFileSummary>>} */
  const cache = new Map();

  /** @param {{ url: string, filename: string, sha256: string }} file */
  async function read(file) {
    let url;
    try {
      url = new URL(file.url);
    } catch {
      throw new TarballError('format', `file URL is not on ${FILES_HOST}`);
    }
    if (url.protocol !== 'https:' || url.hostname !== FILES_HOST) throw new TarballError('format', `file URL is not on ${FILES_HOST}`);
    let response;
    try {
      response = await fetch(url.href, { method: 'GET', signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch (error) {
      throw new TarballError('network', `PyPI file request failed: ${error instanceof Error ? error.name : 'Error'}`);
    }
    if (!response.ok) {
      await discardBody(response);
      throw new TarballError('status', `PyPI file request failed with status ${response.status}`, response.status);
    }
    const bytes = await readBytes(response, MAX_TARBALL_BYTES);
    if (createHash('sha256').update(bytes).digest('hex') !== file.sha256.toLowerCase()) throw new TarballError('hash', 'PyPI file sha256 differs');
    return summarisePypiFile(file.filename, bytes);
  }

  return {
    /**
     * Returns the summary of one release file. A rejection stays cached for its key.
     * @param {{ url: string, filename: string, sha256: string }} file
     * @returns {Promise<PypiFileSummary>}
     */
    summary(file) {
      const key = String(file.sha256).toLowerCase();
      const cached = cache.get(key);
      if (cached) return cached;
      const pending = read(file);
      pending.catch(() => {});
      cache.set(key, pending);
      return pending;
    },
  };
}
