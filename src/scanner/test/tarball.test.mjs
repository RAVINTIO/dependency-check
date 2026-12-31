// Covers the tarball reader: hash check, size caps, tar names, and run-wide failures (REQ-037).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';

import {
  MAX_TARBALL_BYTES,
  MAX_UNPACKED_BYTES,
  TIMEOUT_MS,
  TarballError,
  createTarballClient,
  MAX_SCANNED_FILE_BYTES,
  listTar,
} from '../lib/tarball.mjs';
import { REGISTRY_URL } from '../lib/registry.mjs';

const BASE = 'https://registry.example.test';
const FIXTURE = new URL('./fixtures/tarball/sigstore-3.0.0.tgz', import.meta.url);

/**
 * @typedef {object} Call
 * @property {URL} url
 * @property {RequestInit} init
 */

/**
 * Returns a fake fetch that records each call and answers through a router.
 * @param {(call: Call) => Response | Promise<Response>} route
 */
function fakeFetch(route) {
  /** @type {Call[]} */
  const calls = [];
  const fetch = async (/** @type {any} */ input, init = {}) => {
    const call = { url: new URL(String(input)), init };
    calls.push(call);
    return route(call);
  };
  return { fetch, calls };
}

/** @param {Uint8Array} bytes */
const sha512 = (bytes) => createHash('sha512').update(bytes).digest('hex');

/** @param {Uint8Array} bytes */
const ok = (bytes) => new Response(bytes, { status: 200 });

/** @param {number} status */
const statusOnly = (status) => new Response('nope', { status });

/**
 * Writes an octal number into a header field, NUL-terminated.
 * @param {Buffer} header
 * @param {number} offset
 * @param {number} length
 * @param {number} value
 */
function writeOctal(header, offset, length, value) {
  header.write(value.toString(8).padStart(length - 1, '0') + '\0', offset, length, 'ascii');
}

/**
 * @typedef {object} Entry
 * @property {string} name
 * @property {string | Buffer} [body]
 * @property {string} [type] The typeflag, '0' by default.
 * @property {string} [prefix] The ustar prefix.
 * @property {boolean} [badChecksum]
 * @property {number} [size] A size to write in place of the body length.
 */

/**
 * Builds one 512-byte tar header.
 * @param {Entry} entry
 * @param {number} size
 */
function header(entry, size) {
  const block = Buffer.alloc(512);
  block.write(entry.name, 0, 100, 'utf8');
  writeOctal(block, 100, 8, 0o644);
  writeOctal(block, 108, 8, 0);
  writeOctal(block, 116, 8, 0);
  writeOctal(block, 124, 12, size);
  writeOctal(block, 136, 12, 0);
  block.write(entry.type ?? '0', 156, 1, 'ascii');
  block.write('ustar\0', 257, 6, 'ascii');
  block.write('00', 263, 2, 'ascii');
  if (entry.prefix) block.write(entry.prefix, 345, 155, 'utf8');
  block.fill(0x20, 148, 156);
  let sum = 0;
  for (const byte of block) sum += byte;
  if (entry.badChecksum) sum += 1;
  writeOctal(block, 148, 7, sum);
  block[155] = 0x20;
  return block;
}

/**
 * Builds a tar archive from entries, with two zero blocks at the end.
 * @param {Entry[]} entries
 */
function buildTar(entries) {
  /** @type {Buffer[]} */
  const parts = [];
  for (const entry of entries) {
    const body = Buffer.from(entry.body ?? '');
    parts.push(header(entry, entry.size ?? body.length));
    parts.push(body);
    const pad = (512 - (body.length % 512)) % 512;
    parts.push(Buffer.alloc(pad));
  }
  parts.push(Buffer.alloc(1024));
  return Buffer.concat(parts);
}

/**
 * Builds one pax record, whose length counts itself.
 * @param {string} key
 * @param {string} value
 */
function paxRecord(key, value) {
  const rest = ` ${key}=${value}\n`;
  let length = rest.length + 1;
  while (String(length).length + rest.length !== length) length += 1;
  return `${length}${rest}`;
}

/**
 * Returns a client over one tar archive, with the digest of its gzip.
 * @param {Buffer} tar
 * @param {object} [options]
 */
function clientFor(tar, options = {}) {
  const gz = gzipSync(tar);
  const { fetch, calls } = fakeFetch(() => ok(gz));
  const client = createTarballClient({ fetch, url: BASE, ...options });
  return { client, calls, digest: sha512(gz) };
}

describe('REQ-037 tarball reader', () => {
  it('exports the limits', () => {
    assert.equal(TIMEOUT_MS, 60000);
    assert.equal(MAX_TARBALL_BYTES, 64_000_000);
    assert.equal(MAX_UNPACKED_BYTES, 256_000_000);
  });

  it('AC-1: lists the 9 files of the real sigstore 3.0.0 tarball', async () => {
    const bytes = await readFile(FIXTURE);
    const { fetch, calls } = fakeFetch(() => ok(bytes));
    const client = createTarballClient({ fetch, url: BASE });
    const files = await client.files('sigstore', '3.0.0', sha512(bytes));
    assert.deepEqual(files, [
      'LICENSE',
      'README.md',
      'dist/config.d.ts',
      'dist/config.js',
      'dist/index.d.ts',
      'dist/index.js',
      'dist/sigstore.d.ts',
      'dist/sigstore.js',
      'package.json',
    ]);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url.href, `${BASE}/sigstore/-/sigstore-3.0.0.tgz`);
  });

  it('AC-2: rejects a wrong digest with kind hash, and a later call sends no request', async () => {
    const bytes = await readFile(FIXTURE);
    const { fetch, calls } = fakeFetch(() => ok(bytes));
    const client = createTarballClient({ fetch, url: BASE });
    const wrong = '0'.repeat(128);
    await assert.rejects(client.files('sigstore', '3.0.0', wrong), (error) => {
      assert.ok(error instanceof TarballError);
      assert.equal(error.kind, 'hash');
      return true;
    });
    await assert.rejects(client.files('sigstore', '3.0.0', wrong), { kind: 'hash' });
    assert.equal(calls.length, 1);
  });

  it('AC-3: lists a pax long name and a ../ path as text', async () => {
    const longPath = `package/${'a'.repeat(60)}/${'b'.repeat(60)}/${'c'.repeat(17)}.js`;
    assert.equal(longPath.length, 150);
    const tar = buildTar([
      { name: 'PaxHeader', type: 'x', body: paxRecord('path', longPath) },
      { name: 'package/truncated-name', body: 'x' },
      { name: 'package/../evil.js', body: 'y' },
      { name: 'package/index.js', body: 'z' },
    ]);
    const { client, digest } = clientFor(tar);
    const files = await client.files('hostile', '1.0.0', digest);
    assert.deepEqual(files, ['../evil.js', longPath.slice('package/'.length), 'index.js'].sort());
  });

  it('AC-3: rejects a gzip past the unzip cap with kind size', async () => {
    const tar = buildTar([{ name: 'package/big.bin', body: Buffer.alloc(4096) }]);
    const { client, digest } = clientFor(tar, { maxUnpackedBytes: 2048 });
    await assert.rejects(client.files('bomb', '1.0.0', digest), { name: 'TarballError', kind: 'size' });
  });

  it('builds the URL for a scoped name and sends only Accept', async () => {
    const tar = buildTar([{ name: 'package/index.js', body: 'x' }]);
    const gz = gzipSync(tar);
    const { fetch, calls } = fakeFetch(() => ok(gz));
    const client = createTarballClient({ fetch, url: `${BASE}/` });
    await client.files('@scope/pkg', '1.0.0-beta+1', sha512(gz));
    assert.equal(calls[0].url.href, `${BASE}/@scope%2Fpkg/-/pkg-1.0.0-beta%2B1.tgz`);
    assert.deepEqual(calls[0].init.headers, { Accept: 'application/octet-stream' });
    assert.ok(calls[0].init.signal instanceof AbortSignal);
    assert.deepEqual(Object.keys(calls[0].init).sort(), ['headers', 'method', 'signal']);
  });

  it('uses the npm registry by default', async () => {
    const tar = buildTar([{ name: 'package/index.js', body: 'x' }]);
    const gz = gzipSync(tar);
    const { fetch, calls } = fakeFetch(() => ok(gz));
    const client = createTarballClient({ fetch });
    await client.files('left-pad', '1.3.0', sha512(gz));
    assert.equal(calls[0].url.href, `${REGISTRY_URL}/left-pad/-/left-pad-1.3.0.tgz`);
  });

  it('reads a GNU long name', () => {
    const long = `package/${'d'.repeat(120)}/file.js`;
    const tar = buildTar([
      { name: '././@LongLink', type: 'L', body: `${long}\0` },
      { name: 'package/short', body: 'x' },
    ]);
    assert.deepEqual(listTar(tar), [long.slice('package/'.length)]);
  });

  it('joins a ustar prefix and name, and strips any top folder', () => {
    const tar = buildTar([
      { name: 'lib/a.js', prefix: 'other', body: 'x' },
      { name: 'other/b.js', body: 'x' },
      { name: 'other/lib/', type: '5' },
      { name: 'other/link', type: '2' },
      { name: 'other/old.js', type: '\0', body: 'x' },
      { name: 'other/b.js', body: 'x' },
    ]);
    assert.deepEqual(listTar(tar), ['b.js', 'lib/a.js', 'old.js']);
  });

  it('ignores a pax global header', () => {
    const tar = buildTar([
      { name: 'pax_global_header', type: 'g', body: paxRecord('path', 'package/global.js') },
      { name: 'package/a.js', body: 'x' },
    ]);
    assert.deepEqual(listTar(tar), ['a.js']);
  });

  it('reads a base-256 size', () => {
    const tar = buildTar([{ name: 'package/a.js', body: 'hello' }, { name: 'package/b.js', body: 'x' }]);
    // Rewrite the first size as base-256 and fix the checksum.
    tar.fill(0, 124, 136);
    tar[124] = 0x80;
    tar[135] = 5;
    tar.fill(0x20, 148, 156);
    let sum = 0;
    for (let i = 0; i < 512; i += 1) sum += tar[i];
    writeOctal(tar, 148, 7, sum);
    tar[155] = 0x20;
    assert.deepEqual(listTar(tar), ['a.js', 'b.js']);
  });

  it('skips a lone header with a bad checksum, as npm does', async () => {
    const tar = buildTar([{ name: 'package/a.js', body: 'x', badChecksum: true }]);
    assert.deepEqual(listTar(tar), []);
    const { client, digest } = clientFor(tar);
    assert.deepEqual(await client.files('bad', '1.0.0', digest), []);
  });

  it('rejects a size past the end with kind format', () => {
    const tar = buildTar([{ name: 'package/a.js', body: 'x', size: 100_000 }]);
    assert.throws(() => listTar(tar), { name: 'TarballError', kind: 'format' });
  });

  it('rejects bytes that are not gzip with kind format', async () => {
    const bytes = Buffer.from('not a gzip');
    const { fetch } = fakeFetch(() => ok(bytes));
    const client = createTarballClient({ fetch, url: BASE });
    await assert.rejects(client.files('junk', '1.0.0', sha512(bytes)), { kind: 'format' });
  });

  it('fails the run on a 503, and keeps serving cached answers', async () => {
    const tar = buildTar([{ name: 'package/a.js', body: 'x' }]);
    const gz = gzipSync(tar);
    const { fetch, calls } = fakeFetch(({ url }) => (url.pathname.startsWith('/down') ? statusOnly(503) : ok(gz)));
    const client = createTarballClient({ fetch, url: BASE });
    assert.deepEqual(await client.files('good', '1.0.0', sha512(gz)), ['a.js']);
    await assert.rejects(client.files('down', '1.0.0', sha512(gz)), { kind: 'status', status: 503 });
    await assert.rejects(client.files('other', '1.0.0', sha512(gz)), { kind: 'status', status: 503 });
    assert.deepEqual(await client.files('good', '1.0.0', sha512(gz)), ['a.js']);
    assert.equal(calls.length, 2);
  });

  it('fails the run on a network error', async () => {
    let count = 0;
    const fetch = async () => {
      count += 1;
      throw new TypeError('fetch failed');
    };
    const client = createTarballClient({ fetch, url: BASE });
    await assert.rejects(client.files('a', '1.0.0', 'x'), { kind: 'network', status: null });
    await assert.rejects(client.files('b', '1.0.0', 'x'), { kind: 'network' });
    assert.equal(count, 1);
  });

  it('rejects a 404 for that key only', async () => {
    const tar = buildTar([{ name: 'package/a.js', body: 'x' }]);
    const gz = gzipSync(tar);
    const { fetch, calls } = fakeFetch(({ url }) => (url.pathname.startsWith('/gone') ? statusOnly(404) : ok(gz)));
    const client = createTarballClient({ fetch, url: BASE });
    await assert.rejects(client.files('gone', '1.0.0', sha512(gz)), { kind: 'status', status: 404 });
    await assert.rejects(client.files('gone', '1.0.0', sha512(gz)), { kind: 'status', status: 404 });
    assert.deepEqual(await client.files('here', '1.0.0', sha512(gz)), ['a.js']);
    assert.equal(calls.length, 2);
  });

  it('shares one request between concurrent calls', async () => {
    const tar = buildTar([{ name: 'package/a.js', body: 'x' }]);
    const gz = gzipSync(tar);
    const { fetch, calls } = fakeFetch(() => ok(gz));
    const client = createTarballClient({ fetch, url: BASE });
    const [first, second] = await Promise.all([
      client.files('pkg', '1.0.0', sha512(gz)),
      client.files('pkg', '1.0.0', sha512(gz)),
    ]);
    assert.deepEqual(first, ['a.js']);
    assert.deepEqual(second, ['a.js']);
    assert.equal(calls.length, 1);
  });

  it('rejects a download past the cap with kind size', async () => {
    const bytes = Buffer.alloc(5000);
    const { fetch } = fakeFetch(() => ok(bytes));
    const client = createTarballClient({ fetch, url: BASE, maxBytes: 1000 });
    await assert.rejects(client.files('huge', '1.0.0', sha512(bytes)), { kind: 'size' });
  });

  it('rejects a declared length past the cap with kind size', async () => {
    const bytes = Buffer.alloc(5000);
    const { fetch } = fakeFetch(() => new Response(bytes, { status: 200, headers: { 'content-length': '5000' } }));
    const client = createTarballClient({ fetch, url: BASE, maxBytes: 1000 });
    await assert.rejects(client.files('huge', '1.0.0', sha512(bytes)), { kind: 'size' });
  });
});

describe('REQ-037 tarball reader review fixes', () => {
  it('drops empty and dot segments as npm does', () => {
    const tar = buildTar([
      { name: 'package/lib/./evil.js', body: 'x' },
      { name: 'package//lib/other.js', body: 'x' },
      { name: 'package/./install.js', body: 'x' },
    ]);
    assert.deepEqual(listTar(tar), ['install.js', 'lib/evil.js', 'lib/other.js']);
  });

  it('skips a header block with a bad checksum and reads the entries after it', () => {
    const tar = buildTar([
      { name: 'package/lib/index.js', body: 'x' },
      { name: 'package/junk', body: '', badChecksum: true },
      { name: 'package/lib/evil.js', body: 'y' },
    ]);
    assert.deepEqual(listTar(tar), ['lib/evil.js', 'lib/index.js']);
  });

  it('lists a contiguous file entry of type 7', () => {
    assert.deepEqual(listTar(buildTar([{ name: 'package/lib/evil.js', type: '7', body: 'x' }])), ['lib/evil.js']);
  });

  it('reads pax records by byte length, so a non-ASCII path parses', () => {
    const body = paxBytes([['path', 'package/lib/é.js'], ['mtime', '1700000000']]);
    const tar = buildTar([
      { name: 'PaxHeader', type: 'x', body },
      { name: 'package/short', body: 'x' },
    ]);
    assert.deepEqual(listTar(tar), ['lib/é.js']);
  });

  it('drops an entry with no top folder, as npm does', () => {
    assert.deepEqual(listTar(buildTar([{ name: 'index.js', body: 'x' }, { name: 'package/a.js', body: 'x' }])), ['a.js']);
  });

  it('keys the cache by the expected digest, so a wrong digest never hides a right one', async () => {
    const tar = buildTar([{ name: 'package/a.js', body: 'x' }]);
    const { client, digest } = clientFor(tar);
    await assert.rejects(client.files('a', '1.0.0', 'f'.repeat(128)), { kind: 'hash' });
    assert.deepEqual(await client.files('a', '1.0.0', digest), ['a.js']);
  });
});

/**
 * Builds pax records whose lengths count UTF-8 bytes.
 * @param {Array<[string, string]>} records
 */
function paxBytes(records) {
  return Buffer.concat(
    records.map(([key, value]) => {
      const rest = Buffer.byteLength(` ${key}=${value}\n`);
      let length = rest + 1;
      while (String(length).length + rest !== length) length += 1;
      return Buffer.from(`${length} ${key}=${value}\n`);
    }),
  );
}

describe('REQ-048 tarball capabilities: summary', () => {
  it('AC-2 keeps the capabilities and code bytes of code files only', async () => {
    const index = "const https = require('https');";
    const tar = buildTar([
      { name: 'package/index.js', body: index },
      { name: 'package/README.md', body: "require('fs')" },
      { name: 'package/package.json', body: '{"name":"a"}' },
    ]);
    const { client, digest } = clientFor(tar);
    const summary = await client.summary('a', '1.0.0', digest);
    assert.deepEqual(summary, {
      files: ['README.md', 'index.js', 'package.json'],
      capabilities: ['network'],
      codeBytes: Buffer.byteLength(index),
      unscanned: 0,
      redirectFiles: [],
      campaignFiles: [],
      hiddenInstallFiles: [],
      exfiltratingInstallFiles: [],
    });
  });

  it('AC-3 serves files() and summary() from one download', async () => {
    const tar = buildTar([{ name: 'package/index.js', body: 'eval(x)' }]);
    const { client, calls, digest } = clientFor(tar);
    const [files, summary] = await Promise.all([client.files('a', '1.0.0', digest), client.summary('a', '1.0.0', digest)]);
    assert.deepEqual(files, ['index.js']);
    assert.deepEqual(summary.capabilities, ['dynamic-code']);
    assert.equal(calls.length, 1);
  });

  it('counts the bytes of a code file over the scan cap but finds nothing in it', async () => {
    const big = `eval(x);${' '.repeat(MAX_SCANNED_FILE_BYTES)}`;
    const tar = buildTar([{ name: 'package/big.js', body: big }]);
    const { client, digest } = clientFor(tar);
    const summary = await client.summary('a', '1.0.0', digest);
    assert.deepEqual(summary.capabilities, []);
    assert.equal(summary.codeBytes, Buffer.byteLength(big));
    assert.equal(summary.unscanned, 1);
  });

  it('reads the last copy of a duplicate entry, as npm installs it', async () => {
    const tar = buildTar([
      { name: 'package/a.js', body: 'plain' },
      { name: 'package/a.js', body: "require('child_process')" },
    ]);
    const { client, digest } = clientFor(tar);
    const summary = await client.summary('a', '1.0.0', digest);
    assert.deepEqual(summary.files, ['a.js']);
    assert.deepEqual(summary.capabilities, ['child-process']);
    assert.equal(summary.codeBytes, Buffer.byteLength("require('child_process')"));
  });

  it('drops an earlier copy of a duplicate entry', async () => {
    const tar = buildTar([
      { name: 'package/a.js', body: "require('child_process')" },
      { name: 'package/a.js', body: 'plain' },
    ]);
    const { client, digest } = clientFor(tar);
    const summary = await client.summary('a', '1.0.0', digest);
    assert.deepEqual(summary.capabilities, []);
    assert.equal(summary.codeBytes, 5);
    assert.equal(summary.unscanned, 0);
  });

  it('keeps no file contents in the summary', async () => {
    const tar = buildTar([{ name: 'package/index.js', body: 'const secret = "evil.example"; eval(secret);' }]);
    const { client, digest } = clientFor(tar);
    const summary = await client.summary('a', '1.0.0', digest);
    assert.ok(!JSON.stringify(summary).includes('evil'));
  });
});
