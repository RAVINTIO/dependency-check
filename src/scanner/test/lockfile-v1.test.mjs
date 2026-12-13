// Covers npm 6 lockfiles, lockfileVersion 1 (REQ-065).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { LockfileError, parseLockfile } from '../lib/lockfile.mjs';

const manifestOf = (/** @type {Partial<import('../lib/manifest.mjs').Manifest>} */ fields) =>
  ({ runtime: [], dev: [], optional: [], peer: [], workspaces: false, ...fields });

const v1 = (/** @type {Record<string, unknown>} */ dependencies) =>
  JSON.stringify({ name: 'app', version: '1.0.0', lockfileVersion: 1, requires: true, dependencies });

const tree = v1({
  ms: { version: '2.1.3', resolved: 'https://registry.npmjs.org/ms/-/ms-2.1.3.tgz', integrity: 'sha512-AA==' },
  debug: {
    version: '2.6.9',
    resolved: 'https://registry.npmjs.org/debug/-/debug-2.6.9.tgz',
    integrity: 'sha512-BB==',
    dev: true,
    requires: { ms: '2.0.0' },
    dependencies: {
      ms: { version: '2.0.0', resolved: 'https://registry.npmjs.org/ms/-/ms-2.0.0.tgz', integrity: 'sha512-CC==', dev: true },
    },
  },
  inner: { version: '1.0.0', bundled: true },
});

describe('req-065-npm-v1: AC-1 tree', () => {
  it('gives each package its path, depth, dev, and bundle flags', () => {
    const lockfile = parseLockfile(tree);
    assert.equal(lockfile.lockfileVersion, 1);
    assert.deepEqual(lockfile.packages.map(({ name, version, path, depth, dev, inBundle }) => [name, version, path, depth, dev, inBundle]), [
      ['ms', '2.1.3', 'node_modules/ms', 1, false, false],
      ['debug', '2.6.9', 'node_modules/debug', 1, true, false],
      ['inner', '1.0.0', 'node_modules/inner', 1, false, true],
      ['ms', '2.0.0', 'node_modules/debug/node_modules/ms', 2, true, false],
    ]);
    assert.deepEqual(lockfile.packages[0], {
      name: 'ms',
      version: '2.1.3',
      path: 'node_modules/ms',
      integrity: 'sha512-AA==',
      license: null,
      resolved: 'https://registry.npmjs.org/ms/-/ms-2.1.3.tgz',
      direct: false,
      dev: false,
      inBundle: false,
      depth: 1,
    });
  });

  it('merges copies of one name and version, and flags copies that differ', () => {
    const lockfile = parseLockfile(v1({
      a: { version: '1.0.0', integrity: 'sha512-AA==', dependencies: { b: { version: '1.0.0', integrity: 'sha512-XX==' } } },
      b: { version: '1.0.0', integrity: 'sha512-YY==' },
    }));
    const b = lockfile.packages.find((p) => p.name === 'b');
    assert.equal(b?.path, 'node_modules/b');
    assert.equal(b?.copiesDiffer, true);
    assert.equal(lockfile.packages.length, 2);
  });

  it('reads an alias version as the real name', () => {
    const lockfile = parseLockfile(v1({ 'string-width-cjs': { version: 'npm:string-width@4.2.3', integrity: 'sha512-AA==' } }));
    assert.deepEqual(lockfile.packages.map((p) => [p.name, p.version, p.path]), [['string-width', '4.2.3', 'node_modules/string-width-cjs']]);
  });

  it('reads a lockfile with no dependencies as empty', () => {
    assert.deepEqual(parseLockfile(JSON.stringify({ lockfileVersion: 1 })).packages, []);
  });

  it('reads a deeply nested tree without a stack overflow', () => {
    let text = '{"lockfileVersion":1,"dependencies":';
    for (let i = 0; i < 20_000; i += 1) text += `{"a":{"version":"1.0.${i}","dependencies":`;
    text += `{}${'}}'.repeat(20_000)}}`;
    assert.equal(parseLockfile(text).packages.length, 20_000);
  });
});

describe('req-065-npm-v1: AC-2 direct', () => {
  it('marks a top-level package direct when the manifest declares it', () => {
    const lockfile = parseLockfile(tree, { manifest: manifestOf({ runtime: ['ms'], dev: ['debug'] }) });
    assert.deepEqual(lockfile.packages.map((p) => [p.name, p.version, p.direct]), [
      ['ms', '2.1.3', true],
      ['debug', '2.6.9', true],
      ['inner', '1.0.0', false],
      ['ms', '2.0.0', false],
    ]);
    assert.deepEqual(lockfile.rootDependencies, ['ms']);
  });

  it('marks nothing direct with no manifest', () => {
    const lockfile = parseLockfile(tree);
    assert.ok(lockfile.packages.every((p) => !p.direct));
    assert.deepEqual(lockfile.rootDependencies, []);
  });

  it('reads the version 1 fixture', () => {
    const text = readFileSync(new URL('./fixtures/lockfile/v1.json', import.meta.url), 'utf8');
    assert.deepEqual(parseLockfile(text).packages.map((p) => `${p.name}@${p.version}`), ['left-pad@1.3.0']);
  });
});

describe('req-065-npm-v1: AC-3 odd versions', () => {
  it('skips a file: entry and keeps its nested tree', () => {
    const lockfile = parseLockfile(v1({
      local: { version: 'file:../local', dependencies: { x: { version: '1.0.0' } } },
      y: { version: '1.0.0' },
    }));
    assert.deepEqual(lockfile.packages.map((p) => p.name), ['y', 'x']);
  });

  it('fails a git entry and names it', () => {
    assert.throws(
      () => parseLockfile(v1({ g: { version: 'github:user/g#abc123', from: 'github:user/g' } })),
      (error) => error instanceof LockfileError && /node_modules\/g has a version that is not a plain version/.test(error.message),
    );
  });

  it('fails a malformed entry, name, or dependencies map', () => {
    const cases = [
      [v1({ a: 'x' }), /node_modules\/a is not an object/],
      [v1({ a: {} }), /node_modules\/a has no version/],
      [v1({ '../a': { version: '1.0.0' } }), /not an npm package name/],
      [v1({ a: { version: '1.0.0', dependencies: [] } }), /dependencies of node_modules\/a is not an object/],
      [JSON.stringify({ lockfileVersion: 1, dependencies: [] }), /lockfile dependencies is not an object/],
      [v1({ a: { version: 'npm:@@1' } }), /alias that is not an npm package/],
    ];
    for (const [text, pattern] of cases) {
      assert.throws(() => parseLockfile(/** @type {string} */ (text)), (error) => error instanceof LockfileError && pattern.test(error.message), String(pattern));
    }
  });
});

describe('req-065-npm-v1: review fixes', () => {
  it('skips a file: entry but keeps the packages nested under it', () => {
    const lockfile = parseLockfile(v1({ foo: { version: 'file:foo-1.0.0.tgz', integrity: 'sha512-x', dependencies: { lodash: { version: '4.17.20' } } } }));
    assert.deepEqual(lockfile.packages.map((p) => [p.name, p.version, p.path, p.depth]), [['lodash', '4.17.20', 'node_modules/foo/node_modules/lodash', 2]]);
  });
});
