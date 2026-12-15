// Covers vcpkg port versions from the baseline file (REQ-113, REQ-114).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { adapterForFile } from '../lib/ecosystems.mjs';
import { parseVcpkgJson } from '../lib/cpp-manifests.mjs';
import { createRemoteReader } from '../lib/stackage.mjs';

const COMMIT = '53bef8994c541b6561884a8395ea35715ece75db';
const URL_OK = `https://raw.githubusercontent.com/microsoft/vcpkg/${COMMIT}/versions/baseline.json`;
const MANIFEST = JSON.stringify({
  name: 'app',
  'builtin-baseline': COMMIT,
  dependencies: ['fmt', { name: 'zlib', 'version>=': '1.3' }, 'boost-asio', 'gone'],
  overrides: [{ name: 'fmt', version: '9.0.0' }],
});
const BASELINE = JSON.stringify({
  default: {
    fmt: { baseline: '10.2.1', 'port-version': 0 },
    zlib: { baseline: '1.3', 'port-version': 1 },
    'boost-asio': { baseline: '1.84.0', 'port-version': 1 },
    curl: { baseline: '8.5.0', 'port-version': 0 },
  },
});
const LABEL = `baseline-${COMMIT.slice(0, 12)}`;
const at = (/** @type {any[]} */ packages) => packages.map((p) => `${p.name}@${p.version}`);

/**
 * @param {string} body
 * @param {any[]} calls
 * @returns {typeof globalThis.fetch}
 */
const serve = (body, calls) => async (url, init) => {
  calls.push({ url: String(url), headers: init?.headers ?? null });
  return new Response(body, { status: 200 });
};

describe('REQ-113 Baseline versions', () => {
  const adapter = /** @type {any} */ (adapterForFile('vcpkg.json'));

  it('AC-1 reads baseline versions with the port version above 0', () => {
    const parsed = parseVcpkgJson(MANIFEST, { remote: { text: BASELINE } });
    assert.deepEqual(at(parsed.packages), ['fmt@9.0.0', 'zlib@1.3', 'boost-asio@1.84.0#1', `gone@${LABEL}`]);
  });

  it('AC-2 names the baseline file at the commit path', () => {
    assert.deepEqual(adapter.remoteFor('vcpkg.json', MANIFEST), { url: URL_OK, sha256: null, size: null });
    assert.equal(adapter.remoteFor('vcpkg.json', JSON.stringify({ 'builtin-baseline': 'main', dependencies: [] })), null);
  });

  it('AC-3 wires the baseline into a local scan', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'vcpkg-'));
    await writeFile(path.join(dir, 'vcpkg.json'), MANIFEST);
    const calls = /** @type {any[]} */ ([]);
    const { runScan } = await import('../lib/scan.mjs');
    const [repo] = (await runScan({ path: dir, checks: [], imports: false, osvFetch: serve(BASELINE, calls) })).repos;
    assert.deepEqual(at(repo.packages), ['fmt@9.0.0', 'zlib@1.3', 'boost-asio@1.84.0#1', `gone@${LABEL}`]);
    assert.equal(calls.filter((c) => c.url === URL_OK).length, 1);
  });
});

describe('REQ-114 Safe fallback', () => {
  it('AC-1 keeps labels and names the cause on a failed read', () => {
    const parsed = parseVcpkgJson(MANIFEST, { remote: { text: null, reason: 'baseline fetch failed' } });
    assert.deepEqual(at(parsed.packages), ['fmt@9.0.0', 'zlib@1.3', `boost-asio@${LABEL}`, `gone@${LABEL}`]);
    assert.match(String(parsed.note), /Baseline not read: baseline fetch failed\./);
    const broken = parseVcpkgJson(MANIFEST, { remote: { text: '{nope' } });
    assert.match(String(broken.note), /Baseline not read: not valid JSON\./);
  });

  it('AC-2 refuses a hashless spec outside the commit path, and fetches once', async () => {
    const calls = /** @type {any[]} */ ([]);
    const read = createRemoteReader({ fetch: serve(BASELINE, calls) });
    for (const url of ['https://raw.githubusercontent.com/microsoft/vcpkg/master/versions/baseline.json', 'https://evil.example/baseline.json', `${URL_OK}?x=1`]) {
      const result = await read({ url, sha256: null, size: null });
      assert.equal(result.text, null);
    }
    assert.equal(calls.length, 0);
    assert.deepEqual(await read({ url: URL_OK, sha256: null, size: null }), { text: BASELINE });
    await read({ url: URL_OK, sha256: null, size: null });
    assert.equal(calls.length, 1);
    assert.equal(calls[0].headers, null);
  });

  it('AC-3 counts ports missing from the baseline', () => {
    const parsed = parseVcpkgJson(MANIFEST, { remote: { text: BASELINE } });
    assert.match(String(parsed.note), /1 port missing from the baseline kept its label\./);
  });
});
