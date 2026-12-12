// REGRESSION-CANDIDATE: covers npm lockfile v2 and v3 parsing into package versions, tagged for human review
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  LockfileError,
  MAX_LOCKFILE_CHARS,
  parseLockfile,
} from '../lib/lockfile.mjs';

const fixtureDir = new URL('./fixtures/lockfile/', import.meta.url);

/**
 * Reads one lockfile fixture as text.
 * @param {string} name
 * @returns {string}
 */
function readFixture(name) {
  return readFileSync(fileURLToPath(new URL(name, fixtureDir)), 'utf8');
}

/**
 * Finds the package version record at one lockfile path.
 * @param {Array<{ path: string }>} packages
 * @param {string} path
 */
function byPath(packages, path) {
  const record = packages.find((entry) => entry.path === path);
  assert.ok(record, `no package version at ${path}`);
  return record;
}

describe('req-002-lockfile-inventory: AC-1 version 3 lockfile', () => {
  const lockfile = parseLockfile(readFixture('v3.json'));

  it('reports the lockfile version', () => {
    assert.equal(lockfile.lockfileVersion, 3);
  });

  it('keeps every package version in lockfile key order', () => {
    assert.deepEqual(
      lockfile.packages.map((entry) => entry.path),
      [
        'node_modules/@acme/widgets',
        'node_modules/a',
        'node_modules/a/node_modules/b',
        'node_modules/test-runner',
      ],
    );
  });

  it('marks a scoped package that the root lists as direct', () => {
    assert.deepEqual(byPath(lockfile.packages, 'node_modules/@acme/widgets'), {
      name: '@acme/widgets',
      version: '2.1.3',
      path: 'node_modules/@acme/widgets',
      integrity: 'sha512-QWNtZVdpZGdldHMyMTM=',
      resolved: 'https://registry.npmjs.org/@acme/widgets/-/widgets-2.1.3.tgz',
      direct: true,
      dev: false,
      depth: 1,
    });
  });

  it('marks a dev package as direct and dev', () => {
    const record = byPath(lockfile.packages, 'node_modules/test-runner');
    assert.equal(record.name, 'test-runner');
    assert.equal(record.version, '4.2.0');
    assert.equal(record.direct, true);
    assert.equal(record.dev, true);
    assert.equal(record.depth, 1);
  });

  it('marks a nested transitive package with depth 2 and null integrity', () => {
    assert.deepEqual(byPath(lockfile.packages, 'node_modules/a/node_modules/b'), {
      name: 'b',
      version: '2.0.1',
      path: 'node_modules/a/node_modules/b',
      integrity: null,
      resolved: 'https://registry.npmjs.org/b/-/b-2.0.1.tgz',
      direct: false,
      dev: false,
      depth: 2,
    });
  });
});

describe('req-002-lockfile-inventory: AC-2 empty package map', () => {
  it('returns no package versions when only the root entry exists', () => {
    const lockfile = parseLockfile(readFixture('v3-root-only.json'));
    assert.equal(lockfile.lockfileVersion, 3);
    assert.deepEqual(lockfile.packages, []);
  });
});

describe('req-002-lockfile-inventory: AC-3 unsupported lockfile', () => {
  it('raises LockfileError that names lockfile version 1', () => {
    assert.throws(
      () => parseLockfile(readFixture('v1.json')),
      (error) =>
        error instanceof LockfileError &&
        /lockfile version 1 is not supported/.test(error.message),
    );
  });

  it('raises LockfileError when lockfileVersion is missing', () => {
    assert.throws(
      () => parseLockfile(JSON.stringify({ packages: {} })),
      LockfileError,
    );
  });
});

describe('req-002-lockfile-inventory: version 2 lockfile', () => {
  const lockfile = parseLockfile(readFixture('v2-with-link.json'));

  it('reports the lockfile version', () => {
    assert.equal(lockfile.lockfileVersion, 2);
  });

  it('skips link entries and entries without a version', () => {
    assert.deepEqual(
      lockfile.packages.map((entry) => entry.path),
      ['node_modules/left-pad', 'node_modules/react'],
    );
  });

  it('marks a peer dependency of the root as direct', () => {
    const record = byPath(lockfile.packages, 'node_modules/react');
    assert.equal(record.direct, true);
    assert.equal(record.dev, false);
  });

  it('takes the name from the entry when the entry holds one', () => {
    const text = JSON.stringify({
      lockfileVersion: 2,
      packages: {
        '': {},
        'node_modules/alias': { name: 'real-name', version: '1.0.0' },
      },
    });
    assert.equal(parseLockfile(text).packages[0].name, 'real-name');
  });
});

describe('req-002-lockfile-inventory: invalid input', () => {
  it('raises LockfileError on invalid JSON', () => {
    assert.throws(() => parseLockfile('{ "lockfileVersion": 3,'), LockfileError);
  });

  it('raises LockfileError when the packages object is missing', () => {
    assert.throws(
      () => parseLockfile(JSON.stringify({ lockfileVersion: 3 })),
      LockfileError,
    );
  });

  it('raises LockfileError on input longer than the limit', () => {
    assert.equal(MAX_LOCKFILE_CHARS, 50_000_000);
    const oversize = ' '.repeat(MAX_LOCKFILE_CHARS + 1);
    assert.throws(() => parseLockfile(oversize), LockfileError);
  });

  it('defines LockfileError as an Error subclass', () => {
    assert.ok(new LockfileError('reason') instanceof Error);
  });
});

describe('req-002-lockfile-inventory: workspace, null, and alias entries', () => {
  const lockfile = (packages) => JSON.stringify({ lockfileVersion: 3, packages });

  it('skips a workspace entry whose path has no node_modules segment', () => {
    const { packages } = parseLockfile(lockfile({
      '': { workspaces: ['packages/*'] },
      'packages/local-lib': { name: 'local-lib', version: '1.0.0' },
      'node_modules/left-pad': { version: '1.3.0', integrity: 'sha512-x' },
    }));
    assert.deepEqual(packages.map((entry) => entry.path), ['node_modules/left-pad']);
  });

  it('raises LockfileError on an entry that is not an object', () => {
    assert.throws(
      () => parseLockfile(lockfile({ '': {}, 'node_modules/a': null })),
      (error) => error instanceof LockfileError && /node_modules\/a/.test(error.message),
    );
  });

  it('marks an aliased package that the root lists as direct', () => {
    const { packages } = parseLockfile(lockfile({
      '': { dependencies: { alias: 'npm:real-name@^1.0.0' } },
      'node_modules/alias': { name: 'real-name', version: '1.0.0', integrity: 'sha512-y' },
    }));
    assert.equal(packages[0].name, 'real-name');
    assert.equal(packages[0].direct, true);
  });
});

describe('req-002-lockfile-inventory: non-object input', () => {
  it('raises LockfileError when the JSON is not an object', () => {
    assert.throws(() => parseLockfile('null'), LockfileError);
  });

  it('raises LockfileError when the root entry is null', () => {
    assert.throws(
      () => parseLockfile(JSON.stringify({ lockfileVersion: 3, packages: { '': null } })),
      LockfileError,
    );
  });
});
