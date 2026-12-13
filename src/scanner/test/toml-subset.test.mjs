// Covers the TOML subset reader (REQ-073).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { LockfileError } from '../lib/lockfile.mjs';
import { readToml } from '../lib/toml-subset.mjs';

/** Copies a value into plain objects, as the reader's maps have no prototype. */
const plain = (/** @type {unknown} */ value) => JSON.parse(JSON.stringify(value));

/**
 * Asserts that the text fails to read with the exact message.
 * @param {string} text
 * @param {string} message
 */
function refuses(text, message) {
  assert.throws(() => readToml(text), (error) => error instanceof LockfileError && error.message === message);
}

describe('readToml', () => {
  it('reads keys, tables, arrays of tables, and sub-tables of the last element', () => {
    const text = [
      '# comment',
      'version = 1',
      'requires-python = ">=3.8" # trailing',
      '',
      '[options]',
      "exclude = 'C:\\path'",
      '',
      '[[package]]',
      'name = "a"',
      'flag = true',
      'source = { registry = "https://pypi.org/simple" }',
      'wheels = [',
      '    { url = "u1", hash = "sha256:aa" },',
      '    { url = "u2", hash = "sha256:bb" }, # note',
      ']',
      '',
      '[package.dependencies]',
      'idna = ">=2.8"',
      '"quoted.key" = { version = "1", markers = "x" }',
      '',
      '[[package]]',
      'name = "b"',
      'dotted.key = "v"',
      '',
      '[metadata.files]',
      'a = []',
    ].join('\n');
    assert.deepEqual(plain(readToml(text)), {
      version: '1',
      'requires-python': '>=3.8',
      options: { exclude: 'C:\\path' },
      package: [
        {
          name: 'a',
          flag: 'true',
          source: { registry: 'https://pypi.org/simple' },
          wheels: [{ url: 'u1', hash: 'sha256:aa' }, { url: 'u2', hash: 'sha256:bb' }],
          dependencies: { idna: '>=2.8', 'quoted.key': { version: '1', markers: 'x' } },
        },
        { name: 'b', dotted: { key: 'v' } },
      ],
      metadata: { files: { a: [] } },
    });
  });

  it('reads basic string escapes', () => {
    assert.deepEqual(plain(readToml('a = "q\\"t\\\\\\n\\u00e9"')), { a: 'q"t\\\n\u00e9' });
  });

  it('gives maps with no prototype', () => {
    const doc = readToml('["__proto__"]\nx = "1"');
    assert.equal(Object.getPrototypeOf(doc), null);
    assert.equal(Object.getPrototypeOf(/** @type {any} */ (doc)['__proto__']), null);
    assert.equal(/** @type {any} */ ({}).x, undefined);
  });

  it('refuses forms outside the subset with the line number', () => {
    refuses('a = """\nx\n"""', 'TOML line 1: multi-line strings are not supported');
    refuses("a = '''x'''", 'TOML line 1: multi-line strings are not supported');
    refuses('a = 1979-05-27', 'TOML line 1: value is not supported');
    refuses('a = "1"\na = "2"', 'TOML line 2: duplicate key a');
    refuses('[t]\n[t]', 'TOML line 2: table t is defined twice');
    refuses('a = "1"\n[a]', 'TOML line 2: table a is defined twice');
    refuses('a = [1,\n', 'TOML line 1: unclosed array');
    refuses('a = "x', 'TOML line 1: unclosed string');
    refuses('a = "x" b', 'TOML line 1: unexpected text after value');
    refuses('= "x"', 'TOML line 1: key expected');
    refuses('a = "\\q"', 'TOML line 1: escape is not supported');
    refuses('a = { b = "1", b = "2" }', 'TOML line 1: duplicate key b');
  });
});
