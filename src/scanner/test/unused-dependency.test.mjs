import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { CHECK_ID, UNUSED_POINTS, UNUSED_REASON, createUnusedDependencyCheck } from '../lib/checks/unused-dependency.mjs';
import { parseLockfile } from '../lib/lockfile.mjs';
import { DEFAULT_WARN_THRESHOLD } from '../lib/score.mjs';

/** Builds one package version. */
const pkg = (name, fields = {}) => ({ name, version: '1.0.0', direct: true, dev: false, depth: 1, ...fields });

/** Builds a context with a read import result. */
const context = (names, rootDependencies = ['left', 'right', '@types/node', 'cli']) => ({
  imports: { status: 'read', files: 3, names: new Set(names) },
  rootDependencies: new Set(rootDependencies),
});

describe('REQ-058 unused dependencies', () => {
  const check = createUnusedDependencyCheck();

  it('has the check id unused-dependency', () => {
    assert.equal(check.id, CHECK_ID);
    assert.equal(CHECK_ID, 'unused-dependency');
  });

  it('AC-1 warns 10 on a direct runtime dependency that no file imports', async () => {
    assert.deepEqual(await check.run(pkg('left'), context(['right'])), [
      { checkId: CHECK_ID, severity: 'warn', points: UNUSED_POINTS, reason: UNUSED_REASON },
    ]);
    assert.equal(UNUSED_POINTS, 10);
    assert.ok(UNUSED_POINTS < DEFAULT_WARN_THRESHOLD);
  });

  it('gives no finding for an imported dependency', async () => {
    assert.deepEqual(await check.run(pkg('left'), context(['left'])), []);
  });

  it('AC-2 skips dev, @types, transitive, and non-runtime entries', async () => {
    const ctx = context([]);
    assert.deepEqual(await check.run(pkg('left', { dev: true }), ctx), []);
    assert.deepEqual(await check.run(pkg('@types/node'), ctx), []);
    assert.deepEqual(await check.run(pkg('left', { direct: false, depth: 2 }), ctx), []);
    assert.deepEqual(await check.run(pkg('peer-only'), ctx), []);
  });

  it('AC-2 gives no finding when the import read was skipped or did not run', async () => {
    const skipped = { imports: { status: 'skipped', reason: 'archive too large' }, rootDependencies: new Set(['left']) };
    assert.deepEqual(await check.run(pkg('left'), skipped), []);
    assert.deepEqual(await check.run(pkg('left'), {}), []);
    assert.deepEqual(await check.run(pkg('left')), []);
  });

  it('keeps the reason free of names and paths', () => {
    assert.match(UNUSED_REASON, /^[A-Za-z ,]+$/);
  });
});

describe('REQ-058 unused dependencies: root runtime names from the lockfile', () => {
  it('lists the root dependencies field only', () => {
    const text = JSON.stringify({
      lockfileVersion: 3,
      packages: {
        '': { dependencies: { a: '1' }, devDependencies: { b: '1' }, optionalDependencies: { c: '1' }, peerDependencies: { d: '1' } },
      },
    });
    assert.deepEqual(parseLockfile(text).rootDependencies, ['a']);
  });

  it('gives an empty list when the root has no dependencies object', () => {
    for (const root of [{}, { dependencies: [] }, { dependencies: null }]) {
      assert.deepEqual(parseLockfile(JSON.stringify({ lockfileVersion: 3, packages: { '': root } })).rootDependencies, []);
    }
  });
});
