// Covers the hpack reader, the snapshot lookup, the verified fetch, and the scan wiring (REQ-107, REQ-108).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { createRemoteReader, readHpackDependencies, parseSnapshotVersions, SNAPSHOT_PREFIX } from '../lib/stackage.mjs';
import { parseStackLock } from '../lib/hackage-lock.mjs';
import { adapterForFile } from '../lib/ecosystems.mjs';

const HPACK = `name: myapp
description: |
  dependencies:
  - notreal
dependencies:
- base >= 4.7 && < 5
- aeson
- text >=2
library:
  source-dirs: src
  dependencies: containers, mtl
when:
- condition: os(windows)
  then:
    dependencies:
    - Win32
executables:
  myapp-exe:
    dependencies:
      bytestring: '>= 0.11'
      myapp: {}
tests:
  spec:
    dependencies:
    - hspec
    - aeson
`;

const SNAPSHOT = `flags:
  aeson:
    ordered-keymap: true
packages:
- hackage: aeson-2.2.3.0@sha256:aa,6024
  pantry-tree:
    sha256: bb
    size: 1
- hackage: containers-0.7@sha256:cc,10
- hackage: mtl-2.3.1@sha256:dd,10
- hackage: hspec-2.11.9@sha256:ee,10
- hackage: bytestring-0.12.1.0@sha256:ff,10
- hackage: Win32-2.14.0.0@sha256:ab,10
resolver:
  compiler: ghc-9.10.3
`;

const sha = (/** @type {string} */ text) => createHash('sha256').update(text).digest('hex');
const URL_OK = `${SNAPSHOT_PREFIX}lts/24/65.yaml`;

/** @param {{ url?: string, hash?: string, size?: number }} [o] */
const lock = ({ url = URL_OK, hash = sha(SNAPSHOT), size = Buffer.byteLength(SNAPSHOT) } = {}) => `packages:
- completed:
    hackage: text-2.1.2@sha256:12,3
    pantry-tree:
      sha256: 34
      size: 5
  original:
    hackage: text-2.1.2
snapshots:
- completed:
    sha256: ${hash}
    size: ${size}
    url: ${url}
  original: lts-24.65
`;

const at = (/** @type {any[]} */ list) => list.map((p) => `${p.name}@${p.version}${p.direct ? ' direct' : ''}${p.dev ? ' dev' : ''} d${p.depth}`).sort();

describe('REQ-107 Snapshot records', () => {
  it('AC-1 gives direct records at extra-dep or snapshot versions', () => {
    const parsed = parseStackLock(lock(), { manifest: readHpackDependencies(HPACK), remote: { text: SNAPSHOT } });
    assert.deepEqual(at(parsed.packages), [
      'Win32@2.14.0.0 direct d1',
      'aeson@2.2.3.0 direct d1',
      'bytestring@0.12.1.0 direct d1',
      'containers@0.7 direct d1',
      'hspec@2.11.9 direct dev d1',
      'mtl@2.3.1 direct d1',
      'text@2.1.2 direct d1',
    ]);
    assert.deepEqual(parsed.rootDependencies.sort(), ['Win32', 'aeson', 'bytestring', 'containers', 'mtl', 'text']);
  });

  it('AC-2 counts names outside the snapshot, and skips the own name', () => {
    const parsed = parseStackLock(lock(), { manifest: readHpackDependencies(HPACK), remote: { text: SNAPSHOT } });
    assert.match(String(parsed.note), /1 direct name outside the snapshot/);
    assert.ok(!parsed.packages.some((p) => p.name === 'base' || p.name === 'myapp'));
  });

  it('AC-3 reads every dependencies form and skips block scalars', () => {
    const deps = readHpackDependencies(HPACK);
    assert.equal(deps.name, 'myapp');
    assert.deepEqual([...deps.runtime].sort(), ['Win32', 'aeson', 'base', 'bytestring', 'containers', 'mtl', 'myapp', 'text']);
    assert.deepEqual([...deps.dev], ['hspec']);
    assert.deepEqual([...parseSnapshotVersions(SNAPSHOT).entries()].slice(0, 2), [['aeson', '2.2.3.0'], ['containers', '0.7']]);
    assert.equal(adapterForFile('stack.yaml.lock')?.manifestFor('stack.yaml.lock', ''), 'package.yaml');
    assert.equal(adapterForFile('cabal.project.freeze')?.manifestFor('cabal.project.freeze', ''), null);
  });
});

/**
 * A fake fetch that serves one body and counts calls.
 * @param {string} body
 * @param {any[]} calls
 * @returns {typeof globalThis.fetch}
 */
const serve = (body, calls) => async (url, init) => {
  calls.push({ url: String(url), headers: init?.headers ?? null });
  return new Response(body, { status: 200 });
};

describe('REQ-108 Verified snapshot', () => {
  const adapter = /** @type {any} */ (adapterForFile('stack.yaml.lock'));

  it('AC-1 fetches the pinned snapshot once with no token', async () => {
    const calls = /** @type {any[]} */ ([]);
    const read = createRemoteReader({ fetch: serve(SNAPSHOT, calls) });
    const spec = adapter.remoteFor('stack.yaml.lock', lock());
    assert.deepEqual(await read(spec), { text: SNAPSHOT });
    await read(spec);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, URL_OK);
    assert.equal(calls[0].headers, null);
  });

  it('AC-2 refuses another host, a wrong size, or a wrong hash', async () => {
    const calls = /** @type {any[]} */ ([]);
    const read = createRemoteReader({ fetch: serve(SNAPSHOT, calls) });
    const off = await read(adapter.remoteFor('stack.yaml.lock', lock({ url: 'https://evil.example/lts.yaml' })));
    assert.equal(off.text, null);
    assert.equal(calls.length, 0);
    assert.match(String((await read(adapter.remoteFor('stack.yaml.lock', lock({ size: 1 })))).reason), /size/);
    assert.match(String((await read(adapter.remoteFor('stack.yaml.lock', lock({ hash: 'a'.repeat(64) })))).reason), /SHA-256/);
    const parsed = parseStackLock(lock(), { manifest: readHpackDependencies(HPACK), remote: { text: null, reason: 'snapshot SHA-256 differs from the lockfile' } });
    assert.deepEqual(at(parsed.packages), ['text@2.1.2 direct d1']);
    assert.match(String(parsed.note), /SHA-256/);
  });

  it('AC-3 wires the snapshot into a local scan', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'stackage-'));
    await writeFile(path.join(dir, 'stack.yaml.lock'), lock());
    await writeFile(path.join(dir, 'package.yaml'), HPACK);
    const { runScan } = await import('../lib/scan.mjs');
    const { DEFAULT_CHECKS } = await import('../lib/score.mjs');
    const calls = /** @type {any[]} */ ([]);
    const report = await runScan({ path: dir, checks: DEFAULT_CHECKS, osvFetch: serve(SNAPSHOT, calls) });
    const names = report.repos[0].packages.map((p) => p.name).sort();
    assert.deepEqual(names, ['Win32', 'aeson', 'bytestring', 'containers', 'hspec', 'mtl', 'text']);
  });
});
