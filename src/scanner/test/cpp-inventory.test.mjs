// Covers the Conan and vcpkg readers, the port client, and the C++ checks (REQ-104 to REQ-106).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { LockfileError } from '../lib/lockfile.mjs';
import { adapterForFile } from '../lib/ecosystems.mjs';
import { parseConanLock, parseConanfileTxt, parseVcpkgJson } from '../lib/cpp-manifests.mjs';

const CONAN2 = JSON.stringify({
  version: '0.5',
  requires: ['zlib/1.3.1#f52e03ae3d251dec704634230cd806a2%1708593606.497', 'openssl/3.2.1@acme/stable#abc%1'],
  build_requires: ['cmake/3.28.1#ab12%2'],
  python_requires: [],
});

const CONAN1 = JSON.stringify({
  graph_lock: { nodes: { 0: { options: '' }, 1: { ref: 'fmt/10.1.1#ab12', requires: [] }, 2: { ref: 'spdlog/1.12.0' } } },
  version: '0.4',
});

const TXT = `[requires]
zlib/1.3.1
boost/[>=1.80 <2]

[tool_requires]
cmake/3.28.1

[generators]
CMakeDeps
`;

const VCPKG = JSON.stringify({
  name: 'app',
  'builtin-baseline': '1600ce2ba1b6b621bfc5a31a785c4963b817a1c7',
  dependencies: ['fmt', { name: 'zlib', 'version>=': '1.3' }, { name: 'vcpkg-cmake', host: true }, 'botan'],
  overrides: [{ name: 'fmt', version: '12.1.0' }],
});

const at = (/** @type {any[]} */ list) => list.map((p) => `${p.name}@${p.version}${p.dev ? ' dev' : ''}`);

describe('REQ-104 C++ inventory', () => {
  it('AC-1 reads Conan refs, and counts range refs in the note', () => {
    assert.deepEqual(at(parseConanLock(CONAN2).packages), ['zlib@1.3.1', 'openssl@3.2.1', 'cmake@3.28.1 dev']);
    assert.deepEqual(at(parseConanLock(CONAN1).packages), ['fmt@10.1.1', 'spdlog@1.12.0']);
    const txt = parseConanfileTxt(TXT);
    assert.deepEqual(at(txt.packages), ['zlib@1.3.1', 'cmake@3.28.1 dev']);
    assert.match(String(txt.note), /1 range ref/);
    assert.ok(parseConanLock(CONAN2).packages.every((p) => !p.direct && p.depth === 2 && p.integrity === null));
  });

  it('AC-2 picks vcpkg versions from overrides, minimums, then the baseline', () => {
    const parsed = parseVcpkgJson(VCPKG);
    assert.deepEqual(at(parsed.packages), ['fmt@12.1.0', 'zlib@1.3', 'vcpkg-cmake@baseline-1600ce2ba1b6 dev', 'botan@baseline-1600ce2ba1b6']);
    assert.deepEqual(at(parseVcpkgJson(JSON.stringify({ dependencies: ['fmt'] })).packages), ['fmt@unpinned']);
    assert.deepEqual(parseVcpkgJson('{}').packages, []);
  });

  it('AC-3 refuses other forms with no input text, and gives purl types', async () => {
    const secret = (/** @type {Function} */ fn, /** @type {string} */ text) =>
      assert.throws(() => fn(text), (e) => e instanceof LockfileError && !String(e.message).includes('secret'));
    secret(parseConanLock, JSON.stringify({ requires: ['secretpkg'] }));
    secret(parseConanLock, 'secret');
    secret(parseConanfileTxt, '[requires]\nsecret pkg/1\n');
    secret(parseVcpkgJson, JSON.stringify({ dependencies: [{ secret: 1 }] }));
    secret(parseVcpkgJson, JSON.stringify({ dependencies: ['Secret Pkg'] }));
    for (const [name, text, id] of [['conan.lock', CONAN2, 'conan'], ['conanfile.txt', TXT, 'conan'], ['vcpkg.json', VCPKG, 'vcpkg']]) {
      const adapter = /** @type {any} */ (adapterForFile(name));
      assert.equal(adapter.id, id);
      assert.ok(adapter.parse(text, { name }).packages.every((/** @type {any} */ p) => p.ecosystem === id));
    }
    const { buildSbom } = await import('../lib/sbom.mjs');
    const repo = /** @type {any} */ ({ fullName: 'a/r', packages: [
      { name: 'zlib', version: '1.3.1', ecosystem: 'conan', integrity: null, license: null },
      { name: 'fmt', version: '12.1.0', ecosystem: 'vcpkg', integrity: null, license: null },
    ] });
    const sbom = /** @type {any} */ (buildSbom(repo, /** @type {any} */ ({ generatedAt: 'x', tool: { name: 't', version: '1' }, repos: [repo] })));
    assert.deepEqual(sbom.components.map((/** @type {any} */ c) => c.purl), ['pkg:conan/zlib@1.3.1', 'pkg:generic/fmt@12.1.0']);
  });
});

/**
 * A fake fetch that serves raw files by path.
 * @param {Record<string, string>} files
 * @param {string[]} [seen]
 * @returns {typeof globalThis.fetch}
 */
function rawFetch(files, seen = []) {
  return async (url) => {
    const path = new URL(String(url)).pathname;
    seen.push(path);
    return Object.hasOwn(files, path) ? new Response(files[path], { status: 200 }) : new Response('', { status: 404 });
  };
}

const RECIPE = `class ZlibConan(ConanFile):
    name = "zlib"
    url = "https://github.com/conan-io/conan-center-index"
    homepage = "https://zlib.net"
    license = "Zlib"
`;

const FILES = {
  '/conan-io/conan-center-index/master/recipes/zlib/config.yml': 'versions:\n  "1.3.1":\n    folder: all\n',
  '/conan-io/conan-center-index/master/recipes/zlib/all/conanfile.py': RECIPE,
  '/microsoft/vcpkg/master/ports/fmt/vcpkg.json': JSON.stringify({ name: 'fmt', license: 'MIT', homepage: 'https://github.com/fmtlib/fmt' }),
  '/microsoft/vcpkg/master/ports/qt/vcpkg.json': JSON.stringify({ name: 'qt', license: 'LGPL-3.0-only' }),
  '/microsoft/vcpkg/master/ports/bare/vcpkg.json': JSON.stringify({ name: 'bare' }),
};

describe('REQ-105 C++ licence and upkeep', async () => {
  const { createCppPortsClient } = await import('../lib/cpp-ports.mjs');
  const { createLicenceCheck } = await import('../lib/checks/licence.mjs');
  const { createMaintenanceHealthCheck, ARCHIVED_REASON } = await import('../lib/checks/maintenance-health.mjs');
  const pkg = (/** @type {string} */ ecosystem, /** @type {string} */ name, version = '1.3.1') => ({ name, version, ecosystem, integrity: null, resolved: null, license: null });

  it('AC-1 reads recipe and port metadata, and refuses unsafe names', async () => {
    /** @type {string[]} */
    const seen = [];
    const ports = createCppPortsClient({ fetch: rawFetch(FILES, seen) });
    assert.deepEqual(await ports.port(pkg('conan', 'zlib')), { found: true, license: 'Zlib', homepage: 'https://zlib.net' });
    assert.deepEqual(await ports.port(pkg('vcpkg', 'fmt')), { found: true, license: 'MIT', homepage: 'https://github.com/fmtlib/fmt' });
    assert.deepEqual(await ports.port(pkg('vcpkg', 'gone')), { found: false, license: null, homepage: null });
    const before = seen.length;
    assert.deepEqual(await ports.port(pkg('vcpkg', '../x')), { found: false, license: null, homepage: null });
    assert.equal(seen.length, before);
  });

  it('AC-2 judges C++ licences', async () => {
    const check = createLicenceCheck({ registry: /** @type {any} */ ({}), ports: createCppPortsClient({ fetch: rawFetch(FILES) }) });
    assert.ok(check.ecosystems.includes('conan') && check.ecosystems.includes('vcpkg'));
    assert.deepEqual(await check.run(/** @type {any} */ (pkg('vcpkg', 'fmt'))), []);
    assert.equal((await check.run(/** @type {any} */ (pkg('vcpkg', 'qt'))))[0]?.points, 10);
    assert.match(String((await check.run(/** @type {any} */ (pkg('vcpkg', 'bare'))))[0]?.reason), /no licence/);
  });

  it('AC-3 reads the Scorecard of a GitHub homepage', async () => {
    const depsdev = { project: async () => ({ found: true, scorecard: { date: '2026-12-01', overall: 7, maintainedScore: 0, archived: true } }) };
    const check = createMaintenanceHealthCheck({ registry: /** @type {any} */ ({}), depsdev: /** @type {any} */ (depsdev), ports: createCppPortsClient({ fetch: rawFetch(FILES) }), now: () => new Date('2026-12-14T00:00:00Z') });
    assert.ok(check.ecosystems.includes('vcpkg'));
    const findings = await check.run(/** @type {any} */ (pkg('vcpkg', 'fmt')));
    assert.deepEqual(findings.map((f) => f.reason), [ARCHIVED_REASON]);
    assert.deepEqual(await check.run(/** @type {any} */ (pkg('conan', 'zlib'))), []);
  });
});

describe('REQ-106 Not-assessed mark', async () => {
  const { DEFAULT_CHECKS, decide, integrityMissing, notAssessed, scorePackage } = await import('../lib/score.mjs');

  it('AC-1 marks C++ records only', async () => {
    assert.ok(DEFAULT_CHECKS.includes(notAssessed));
    assert.deepEqual(notAssessed.ecosystems, ['conan', 'vcpkg']);
    const [finding] = notAssessed.run(/** @type {any} */ ({ name: 'zlib', version: '1', ecosystem: 'conan' }));
    assert.equal(finding?.checkId, 'vulnerability-not-assessed');
    assert.equal(finding?.severity, 'warn');
    assert.equal(finding?.points, 0);
    const npm = await scorePackage(/** @type {any} */ ({ name: 'a', version: '1', ecosystem: 'npm', integrity: 'sha512-x' }));
    assert.equal(npm.decision, 'allow');
  });

  it('AC-2 lifts allow to warn', () => {
    const [finding] = notAssessed.run(/** @type {any} */ ({ name: 'fmt', version: '1', ecosystem: 'vcpkg' }));
    assert.equal(decide([/** @type {any} */ (finding)]).decision, 'warn');
    assert.equal(decide([/** @type {any} */ (finding)], 100).decision, 'warn');
  });

  it('AC-3 gives a 0-point info hash finding', () => {
    const [finding] = integrityMissing.run(/** @type {any} */ ({ name: 'zlib', version: '1', ecosystem: 'conan', integrity: null, resolved: null }));
    assert.equal(finding?.severity, 'info');
    assert.equal(finding?.points, 0);
  });
});
