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
      license: 'MIT',
      resolved: 'https://registry.npmjs.org/@acme/widgets/-/widgets-2.1.3.tgz',
      direct: true,
      dev: false,
      inBundle: false,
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
      license: null,
      resolved: 'https://registry.npmjs.org/b/-/b-2.0.1.tgz',
      direct: false,
      dev: false,
      inBundle: false,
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
  it('raises LockfileError that names lockfile version 4', () => {
    assert.throws(
      () => parseLockfile(JSON.stringify({ lockfileVersion: 4, packages: {} })),
      (error) =>
        error instanceof LockfileError &&
        /lockfile version 4 is not supported/.test(error.message),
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

  it('skips link entries', () => {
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

/**
 * Builds lockfile text from a packages map, with a root that lists `a`.
 * @param {Record<string, unknown>} entries
 * @param {Record<string, unknown>} [extra]
 * @returns {string}
 */
function withRoot(entries, extra = {}) {
  return JSON.stringify({
    lockfileVersion: 3,
    packages: { '': { dependencies: { a: '^1.0.0' } }, ...entries },
    ...extra,
  });
}

/**
 * Asserts that parsing raises LockfileError with a message that matches the pattern.
 * @param {string} text
 * @param {RegExp} pattern
 */
function assertRefused(text, pattern) {
  assert.throws(
    () => parseLockfile(text),
    (error) => {
      assert.ok(error instanceof LockfileError, `not a LockfileError: ${error}`);
      assert.match(error.message, pattern);
      return true;
    },
  );
}

describe('req-011-lockfile-shapes: round 1 fixes', () => {
  it('raises LockfileError when a version is a number, an object, or true', () => {
    for (const version of [1, { evil: 1 }, true]) {
      assertRefused(
        withRoot({ 'node_modules/a': { version } }),
        /node_modules\/a .*version.* not a string/,
      );
    }
  });

  it('raises LockfileError when a name is present and not a string', () => {
    for (const name of [5, null, ['x']]) {
      assertRefused(
        withRoot({ 'node_modules/a': { name, version: '1.0.0' } }),
        /node_modules\/a .*name.* not a string/,
      );
    }
  });

  it('takes the name from the path when the entry has none', () => {
    const { packages } = parseLockfile(withRoot({ 'node_modules/a': { version: '1.0.0' } }));
    assert.equal(packages[0].name, 'a');
  });

  it('merges duplicates of one name and version (AC-3)', () => {
    const { packages } = parseLockfile(withRoot({
      'node_modules/a': { version: '1.0.0', dev: true },
      'node_modules/b': { version: '2.0.0' },
      'node_modules/b/node_modules/a': { version: '1.0.0' },
    }));
    assert.deepEqual(
      packages.map(({ name, version, depth, direct, dev }) => ({ name, version, depth, direct, dev })),
      [
        { name: 'a', version: '1.0.0', depth: 1, direct: true, dev: false },
        { name: 'b', version: '2.0.0', depth: 1, direct: false, dev: false },
      ],
    );
  });

  it('merges to the lowest depth, direct from any copy, in first-seen order', () => {
    const { packages } = parseLockfile(withRoot({
      'node_modules/c': { version: '1.0.0' },
      'node_modules/c/node_modules/d': { version: '3.0.0', dev: true },
      'node_modules/d': { version: '3.0.0', dev: true },
      'node_modules/c/node_modules/a': { version: '1.0.0', dev: true },
      'node_modules/a': { version: '1.0.0', dev: true },
    }));
    assert.deepEqual(
      packages.map(({ name, path, depth, direct, dev }) => ({ name, path, depth, direct, dev })),
      [
        { name: 'c', path: 'node_modules/c', depth: 1, direct: false, dev: false },
        { name: 'd', path: 'node_modules/d', depth: 1, direct: false, dev: true },
        { name: 'a', path: 'node_modules/a', depth: 1, direct: true, dev: true },
      ],
    );
  });

  it('keeps two versions of one name as two entries', () => {
    const { packages } = parseLockfile(withRoot({
      'node_modules/a': { version: '1.0.0' },
      'node_modules/b/node_modules/a': { version: '2.0.0' },
    }));
    assert.deepEqual(packages.map((entry) => entry.version), ['1.0.0', '2.0.0']);
  });

  it('strips a leading UTF-8 BOM before it parses (AC-1)', () => {
    const { packages } = parseLockfile(`﻿${withRoot({ 'node_modules/a': { version: '1.0.0' } })}`);
    assert.equal(packages[0].name, 'a');
  });

  it('never marks a workspace copy as direct (AC-2)', () => {
    const { packages } = parseLockfile(withRoot({
      'packages/foo': { name: 'foo', version: '1.0.0' },
      'packages/foo/node_modules/a': { version: '1.0.0' },
      'node_modules/foo': { link: true, resolved: 'packages/foo' },
    }));
    assert.equal(packages.length, 1);
    assert.equal(packages[0].path, 'packages/foo/node_modules/a');
    assert.equal(packages[0].direct, false);
    assert.equal(packages[0].depth, 1);
  });

  it('skips keys that do not hold a node_modules segment and a valid name (AC-2)', () => {
    const { packages } = parseLockfile(withRoot({
      'packages/my_node_modules/a': { version: '1.0.0' },
      'node_modules/a/': { version: '1.0.0' },
      'node_modules/../../etc': { version: '1.0.0' },
      'node_modules/': { version: '1.0.0' },
      'node_modules\\a': { version: '1.0.0' },
      'node_modules/.': { version: '1.0.0' },
      'node_modules/@scope': { version: '1.0.0' },
      'node_modules/@scope/': { version: '1.0.0' },
      'node_modules/a b': { version: '1.0.0' },
      'node_modules/a/node_modules/..': { version: '1.0.0' },
      'node_modules//a': { version: '1.0.0' },
    }));
    assert.deepEqual(packages, []);
  });

  it('keeps real names: scoped, dotted, and uppercase', () => {
    const { packages } = parseLockfile(withRoot({
      'node_modules/@acme/widgets': { version: '2.1.3' },
      'node_modules/lodash.merge': { version: '4.6.2' },
      'node_modules/Base64': { version: '1.1.0' },
      'node_modules/@acme/widgets/node_modules/@types/node': { version: '22.0.0' },
    }));
    assert.deepEqual(
      packages.map(({ name, depth }) => `${name}:${depth}`),
      ['@acme/widgets:1', 'lodash.merge:1', 'Base64:1', '@types/node:2'],
    );
  });

  it('refuses a lockfileVersion of 2.5, 99, and Infinity (AC-1)', () => {
    assertRefused(JSON.stringify({ lockfileVersion: 2.5, packages: {} }), /lockfile version is not an integer/);
    assertRefused(JSON.stringify({ lockfileVersion: 99, packages: {} }), /lockfile version 99 is not supported/);
    assertRefused('{"lockfileVersion":1e400,"packages":{}}', /lockfile version is not an integer/);
  });

  it('refuses a string lockfileVersion and names its type', () => {
    assert.throws(
      () => parseLockfile(JSON.stringify({ lockfileVersion: '3', packages: {} })),
      (error) =>
        error instanceof LockfileError &&
        /lockfile version is a string/.test(error.message) &&
        !/version 3/.test(error.message),
    );
  });

  it('refuses a top-level array as not a JSON object (AC-1)', () => {
    assertRefused(JSON.stringify([{ lockfileVersion: 3, packages: {} }]), /not a JSON object/);
  });

  it('refuses a packages array (AC-1)', () => {
    assertRefused(
      JSON.stringify({ lockfileVersion: 3, packages: [{ version: '1.0.0' }] }),
      /packages is not an object/,
    );
  });
});

describe('req-011-lockfile-shapes: regression edges', () => {
  it('keeps a nested package at depth 2', () => {
    const { packages } = parseLockfile(withRoot({
      'node_modules/a': { version: '1.0.0' },
      'node_modules/a/node_modules/b': { version: '2.0.0' },
    }));
    assert.deepEqual(packages.map(({ name, depth, direct }) => [name, depth, direct]), [
      ['a', 1, true],
      ['b', 2, false],
    ]);
  });

  it('skips link entries and keeps an alias under its real name', () => {
    const { packages } = parseLockfile(withRoot({
      'node_modules/linked': { link: true, resolved: 'packages/linked' },
      'node_modules/a': { name: 'real', version: '1.0.0' },
    }));
    assert.deepEqual(packages.map(({ name, direct }) => [name, direct]), [['real', true]]);
  });

  it('reads __proto__ and constructor keys safely', () => {
    const text = '{"lockfileVersion":3,"packages":{"":{"dependencies":{"__proto__":"1"}},' +
      '"node_modules/__proto__":{"version":"1.0.0"},"node_modules/constructor":{"version":"1.0.0"},' +
      '"node_modules/toString":{"version":"1.0.0"}}}';
    const { packages } = parseLockfile(text);
    assert.deepEqual(packages.map(({ name, direct }) => [name, direct]), [
      ['__proto__', true],
      ['constructor', false],
      ['toString', false],
    ]);
    assert.equal(Object.prototype.version, undefined);
  });

  it('parses CRLF line endings', () => {
    const text = JSON.stringify(JSON.parse(withRoot({ 'node_modules/a': { version: '1.0.0' } })), null, 2)
      .replace(/\n/g, '\r\n');
    assert.equal(parseLockfile(text).packages[0].name, 'a');
  });

  it('accepts text of exactly the limit and refuses one character more', () => {
    const base = JSON.stringify({ lockfileVersion: 3, packages: {} });
    const atMax = `${base.slice(0, -1)}${' '.repeat(MAX_LOCKFILE_CHARS - base.length)}}`;
    assert.equal(atMax.length, MAX_LOCKFILE_CHARS);
    assert.deepEqual(parseLockfile(atMax).packages, []);
    assert.throws(() => parseLockfile(`${atMax} `), LockfileError);
  });

  it('reads packages from a version 2 lockfile that also holds dependencies', () => {
    const { packages } = parseLockfile(JSON.stringify({
      lockfileVersion: 2,
      packages: { '': {}, 'node_modules/a': { version: '1.0.0' } },
      dependencies: { a: { version: '9.0.0' } },
    }));
    assert.deepEqual(packages.map((entry) => entry.version), ['1.0.0']);
  });

  it('ignores a root dependency field that is not an object', () => {
    const { packages } = parseLockfile(JSON.stringify({
      lockfileVersion: 3,
      packages: { '': { dependencies: 'abc' }, 'node_modules/0': { version: '1.0.0' } },
    }));
    assert.equal(packages[0].direct, false);
  });

  it('marks dev, optional, and peer dependencies of the root as direct', () => {
    const { packages } = parseLockfile(JSON.stringify({
      lockfileVersion: 3,
      packages: {
        '': {
          devDependencies: { a: '1' },
          optionalDependencies: { b: '1' },
          peerDependencies: { c: '1' },
        },
        'node_modules/a': { version: '1.0.0', dev: true },
        'node_modules/b': { version: '1.0.0', optional: true },
        'node_modules/c': { version: '1.0.0', peer: true },
      },
    }));
    assert.deepEqual(packages.map(({ name, direct }) => [name, direct]), [
      ['a', true],
      ['b', true],
      ['c', true],
    ]);
  });
});

// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f-\u009f]/;

describe('req-012-safe-lockfile-reads: AC-3 safe reasons', () => {
  it('keeps a 1,000-character lockfileVersion reason short and free of control characters', () => {
    const lockfileVersion = `\u001b[2J${'x'.repeat(996)}`;
    assert.equal(lockfileVersion.length, 1000);
    assert.throws(
      () => parseLockfile(JSON.stringify({ lockfileVersion, packages: {} })),
      (error) => {
        assert.ok(error instanceof LockfileError);
        assert.ok(error.message.length < 200, `reason has ${error.message.length} characters`);
        assert.doesNotMatch(error.message, CONTROL);
        return true;
      },
    );
  });

  it('caps a quoted key at 80 characters and replaces control characters with ?', () => {
    const key = `node_modules/\u001b[31mevil\n${'k'.repeat(1000)}`;
    assert.throws(
      () => parseLockfile(JSON.stringify({ lockfileVersion: 3, packages: { [key]: 5 } })),
      (error) => {
        assert.ok(error instanceof LockfileError);
        assert.doesNotMatch(error.message, CONTROL);
        assert.match(error.message, /node_modules\/\?\[31mevil\?k/);
        assert.ok(!error.message.includes('k'.repeat(81)), 'quoted key is over 80 characters');
        assert.ok(error.message.length < 200, `reason has ${error.message.length} characters`);
        return true;
      },
    );
  });

  it('replaces C1 control characters in a key with ?', () => {
    const key = 'node_modules/a\u0085\u009b';
    assert.throws(
      () => parseLockfile(JSON.stringify({ lockfileVersion: 3, packages: { [key]: 5 } })),
      (error) => error instanceof LockfileError && !CONTROL.test(error.message) &&
        error.message.includes('node_modules/a??'),
    );
  });

  it('never quotes an object lockfileVersion', () => {
    assert.throws(
      () => parseLockfile(JSON.stringify({ lockfileVersion: { a: 'ghp_secret' }, packages: {} })),
      (error) => error instanceof LockfileError && !error.message.includes('ghp_secret') &&
        /lockfile version is an object/.test(error.message),
    );
  });
});

describe('req-012-safe-lockfile-reads: improve cycle 1 fixes', () => {
  const reasonFor = (key) => {
    try {
      parseLockfile(JSON.stringify({ lockfileVersion: 3, packages: { [key]: 5 } }));
    } catch (error) {
      return error.message;
    }
    throw new Error('no error');
  };

  it('never splits a surrogate pair at the 80-character cap', () => {
    const message = reasonFor(`node_modules/${'x'.repeat(66)}\u{1F600}tail`);
    assert.ok(message.isWellFormed(), 'reason holds a lone surrogate');
  });

  it('replaces bidi and line separator characters with ?', () => {
    const odd = [0x202e, 0x2028, 0x2029, 0x200b].map((code) => String.fromCharCode(code));
    const message = reasonFor(`node_modules/a${odd[0]}b${odd[1]}c${odd[2]}d${odd[3]}e`);
    for (const char of odd) assert.ok(!message.includes(char), `reason holds U+${char.charCodeAt(0).toString(16)}`);
    assert.match(message, /a\?b\?c\?d\?e/);
  });
});

describe('req-017-score-rules: improve cycle 1 fixes', () => {
  const parse = (packages) => parseLockfile(JSON.stringify({ lockfileVersion: 3, packages: { '': {}, ...packages } })).packages;

  it('keeps inBundle on a bundled entry so the integrity rule can read it', () => {
    const [pkg] = parse({ 'node_modules/a/node_modules/b': { version: '1.0.0', inBundle: true } });
    assert.equal(pkg.inBundle, true);
  });

  it('sets inBundle false when the entry is not bundled', () => {
    const [pkg] = parse({ 'node_modules/a': { version: '1.0.0' } });
    assert.equal(pkg.inBundle, false);
  });

  it('merges inBundle as true only when every copy is bundled', () => {
    const [pkg] = parse({
      'node_modules/a/node_modules/b': { version: '1.0.0', inBundle: true },
      'node_modules/b': { version: '1.0.0' },
    });
    assert.equal(pkg.inBundle, false);
  });
});

describe('req-017-score-rules: improve cycle 1 merge fixes', () => {
  it('keeps a hash from any copy when the lowest-depth copy has none', () => {
    const { packages } = parseLockfile(
      JSON.stringify({
        lockfileVersion: 3,
        packages: {
          '': {},
          'node_modules/a': { version: '1.0.0' },
          'node_modules/a/node_modules/b': { version: '1.0.0', inBundle: true },
          'node_modules/c': { version: '1.0.0' },
          'node_modules/c/node_modules/x': { version: '1.0.0' },
          'node_modules/c/node_modules/x/node_modules/b': { version: '1.0.0', integrity: 'sha512-BB==' },
        },
      }),
    );
    const b = packages.find((p) => p.name === 'b');
    assert.equal(b.integrity, 'sha512-BB==');
  });
});

describe('req-022-package-identity: round 5 fixes', () => {
  it('AC-1 refuses an entry with no version and names its path', () => {
    assertRefused(
      withRoot({ 'node_modules/e': { resolved: 'https://registry.npmjs.org/e/-/e-1.0.0.tgz', integrity: 'sha512-AA==' } }),
      /node_modules\/e.*no version/,
    );
  });

  it('AC-1 refuses an entry with an empty version', () => {
    assertRefused(withRoot({ 'node_modules/e': { version: '' } }), /node_modules\/e.*no version/);
  });

  for (const name of ['', '../../etc', 'a b', 'Evil<b>', 'a@1']) {
    it(`AC-2 refuses the name ${JSON.stringify(name)}`, () => {
      assertRefused(withRoot({ 'node_modules/a': { name, version: '1.0.0' } }), /node_modules\/a.*name/);
    });
  }

  for (const version of ['1@2', 'not a version', '1.0.0\n', 'x'.repeat(257), '../1']) {
    it(`AC-2 refuses the version ${JSON.stringify(version.slice(0, 20))}`, () => {
      assertRefused(withRoot({ 'node_modules/a': { version } }), /node_modules\/a.*version/);
    });
  }

  it('AC-3 refuses a pair of entries that would share one OSV key', () => {
    assertRefused(
      withRoot({
        'node_modules/a': { name: 'a', version: '1@2' },
        'node_modules/b': { name: 'a@1', version: '2' },
      }),
      /version|name/,
    );
  });
});

describe('req-022-package-identity: regression', () => {
  it('keeps scoped names, aliases, prerelease, and build versions', () => {
    const { packages } = parseLockfile(
      withRoot({
        'node_modules/@s/p': { version: '1.0.0-rc.1+build.5' },
        'node_modules/al': { name: 'real_name.js', version: '2.0.0' },
        'node_modules/l': { resolved: '../l', link: true },
      }),
    );
    assert.deepEqual(
      packages.map((p) => [p.name, p.version]),
      [
        ['@s/p', '1.0.0-rc.1+build.5'],
        ['real_name.js', '2.0.0'],
      ],
    );
  });
});

describe('req-024-hidden-characters: improve cycle 1 fixes', () => {
  it('shows hidden characters in a quoted entry path as ?', () => {
    const key = `node_modules/a${String.fromCodePoint(0x061c)}${String.fromCodePoint(0xe0041)}${String.fromCodePoint(0x00ad)}`;
    assert.throws(
      () => parseLockfile(withRoot({ [key]: 'not an object' })),
      (error) => {
        assert.ok(error.message.includes('node_modules/a???'), JSON.stringify(error.message));
        return true;
      },
    );
  });
});

describe('REQ-026 lockfile copies of one version', () => {
  /** @param {object} nested */
  const lockfileWith = (nested) =>
    JSON.stringify({
      lockfileVersion: 3,
      packages: {
        '': { name: 'app', dependencies: { lodash: '*', x: '*' } },
        'node_modules/lodash': {
          version: '4.17.21',
          resolved: 'https://registry.npmjs.org/lodash/-/lodash-4.17.21.tgz',
          integrity: 'sha512-AAAA',
        },
        'node_modules/x': { version: '1.0.0', resolved: 'https://registry.npmjs.org/x/-/x-1.0.0.tgz', integrity: 'sha512-BBBB' },
        'node_modules/x/node_modules/lodash': { version: '4.17.21', ...nested },
      },
    });

  it('marks a version whose copies carry different hashes or URLs', () => {
    const forged = parseLockfile(
      lockfileWith({ resolved: 'https://registry.npmjs.org/evil/-/evil-6.6.6.tgz', integrity: 'sha512-CCCC' }),
    );
    const lodash = forged.packages.find((pkg) => pkg.name === 'lodash');
    assert.equal(lodash?.copiesDiffer, true);
  });

  it('leaves the mark off when the copies agree or one copy omits a field', () => {
    const same = parseLockfile(
      lockfileWith({ resolved: 'https://registry.npmjs.org/lodash/-/lodash-4.17.21.tgz', integrity: 'sha512-AAAA' }),
    );
    const partial = parseLockfile(lockfileWith({}));
    for (const { packages } of [same, partial]) {
      assert.equal(packages.find((pkg) => pkg.name === 'lodash')?.copiesDiffer, undefined);
    }
  });
});

describe('REQ-054 licence data: lockfile licence', () => {
  const parse = (entries) =>
    parseLockfile(JSON.stringify({ lockfileVersion: 3, packages: { '': { name: 'app', version: '1.0.0' }, ...entries } })).packages;

  it('keeps a printable licence string of 256 characters at most', () => {
    const packages = parse({
      'node_modules/a': { version: '1.0.0', license: '(MIT OR Apache-2.0)' },
      'node_modules/b': { version: '1.0.0', license: 'x'.repeat(257) },
      'node_modules/c': { version: '1.0.0', license: 'MIT\n' },
      'node_modules/d': { version: '1.0.0', license: { type: 'ISC' } },
      'node_modules/e': { version: '1.0.0' },
    });
    assert.deepEqual(packages.map((pkg) => pkg.license), ['(MIT OR Apache-2.0)', null, null, 'ISC', null]);
  });
});

describe('req-062-workspace-direct: workspace folder dependencies', () => {
  const text = JSON.stringify({
    lockfileVersion: 3,
    packages: {
      '': { name: 'mono', workspaces: ['packages/*'], dependencies: { left: '1.0.0' } },
      'packages/api': { name: 'api', version: '1.0.0', dependencies: { express: '^4.0.0', pinned: '1.0.0' }, devDependencies: { tap: '1.0.0' } },
      'node_modules/api': { resolved: 'packages/api', link: true },
      'node_modules/left': { version: '1.0.0' },
      'node_modules/express': { version: '4.21.2' },
      'node_modules/tap': { version: '1.0.0', dev: true },
      'node_modules/pinned': { version: '2.0.0' },
      'packages/api/node_modules/pinned': { version: '1.0.0' },
      'node_modules/express/node_modules/debug': { version: '2.6.9' },
      'node_modules/other': { version: '1.0.0' },
    },
  });
  const { packages, rootDependencies } = parseLockfile(text);
  const direct = (name, version) => packages.find((p) => p.name === name && p.version === version)?.direct;

  it('AC-1 marks a hoisted workspace dependency as direct', () => {
    assert.equal(direct('express', '4.21.2'), true);
    assert.equal(direct('tap', '1.0.0'), true);
  });

  it('AC-2 marks a copy under the workspace node_modules as direct', () => {
    assert.equal(direct('pinned', '1.0.0'), true);
  });

  it('keeps nested and undeclared packages indirect', () => {
    assert.equal(direct('debug', '2.6.9'), false);
    assert.equal(direct('other', '1.0.0'), false);
  });

  it('adds workspace runtime names to rootDependencies once each', () => {
    assert.deepEqual(rootDependencies, ['left', 'express', 'pinned']);
  });

  it('AC-3 leaves a lockfile with no workspace entries unchanged', () => {
    const plain = parseLockfile(JSON.stringify({
      lockfileVersion: 3,
      packages: { '': { dependencies: { left: '1.0.0' } }, 'node_modules/left': { version: '1.0.0' }, 'node_modules/x': { version: '1.0.0' } },
    }));
    assert.deepEqual(plain.packages.map((p) => [p.name, p.direct]), [['left', true], ['x', false]]);
    assert.deepEqual(plain.rootDependencies, ['left']);
  });

  it('ignores a workspace entry that is not an object', () => {
    assert.throws(() => parseLockfile(JSON.stringify({ lockfileVersion: 3, packages: { '': {}, 'packages/api': 'x' } })), LockfileError);
  });
});

describe('req-062-workspace-direct: review fixes', () => {
  it('keeps a hoisted copy indirect when the declaring workspace has its own nested copy', () => {
    const { packages } = parseLockfile(JSON.stringify({
      lockfileVersion: 3,
      packages: {
        '': {},
        'packages/a': { dependencies: { foo: '^2.0.0' } },
        'packages/a/node_modules/foo': { version: '2.0.0' },
        'node_modules/foo': { version: '1.0.0' },
        'node_modules/bar': { version: '1.0.0', dependencies: { foo: '^1.0.0' } },
      },
    }));
    const direct = Object.fromEntries(packages.map((p) => [`${p.name}@${p.version}`, p.direct]));
    assert.deepEqual(direct, { 'foo@2.0.0': true, 'foo@1.0.0': false, 'bar@1.0.0': false });
  });

  it('ignores a folder entry outside the repo, such as a file: target', () => {
    const { packages, rootDependencies } = parseLockfile(JSON.stringify({
      lockfileVersion: 3,
      packages: {
        '': { dependencies: { shared: 'file:../shared' } },
        '../shared': { dependencies: { lodash: '^4.0.0' } },
        'node_modules/shared': { resolved: '../shared', link: true },
        'node_modules/lodash': { version: '4.17.21' },
      },
    }));
    assert.equal(packages.find((p) => p.name === 'lodash')?.direct, false);
    assert.deepEqual(rootDependencies, ['shared']);
  });
});
