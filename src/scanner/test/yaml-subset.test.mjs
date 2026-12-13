// Covers the YAML subset reader (REQ-068).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { LockfileError } from '../lib/lockfile.mjs';
import { MAX_FLOW_DEPTH, readYaml } from '../lib/yaml-subset.mjs';

/** Copies a value into plain objects, as the reader's maps have no prototype. */
const plain = (/** @type {unknown} */ value) => JSON.parse(JSON.stringify(value));

/**
 * Asserts that the text fails to read with the exact message.
 * @param {string} text
 * @param {string} message
 */
function refuses(text, message) {
  assert.throws(() => readYaml(text), (error) => error instanceof LockfileError && error.message === message);
}

describe('REQ-068 YAML subset reader', () => {
  it('AC-1 reads block maps, block lists, flow nodes, and quoted keys as strings', () => {
    const text = [
      '# a comment',
      "lockfileVersion: '9.0'",
      '',
      'importers:',
      '',
      '  .:',
      '    dependencies:',
      '      left-pad:',
      '        specifier: ^1.3.0',
      '        version: 1.3.0',
      '',
      'packages:',
      '',
      "  '@scope/pkg@1.0.0':",
      "    resolution: {integrity: sha512-AB+/==, tarball: https://example.test/a.tgz}",
      "    engines: {node: '>=18'}",
      '    cpu: [arm64, x64]',
      '    nested: {a: [1, {b: c}], d: []}',
      '    empty: {}',
      '    hasBin: true',
      '    transitivePeerDependencies:',
      '      - supports-color',
      "      - '@types/node'",
      '  "dq@1.0.0":',
      '    note: "a \\"quoted\\" value\\\\ \\u00e9"',
      "    single: 'it''s'",
      '    trailing: plain value # a comment',
      '    blank:',
      '    after: x',
    ].join('\n');
    assert.deepEqual(plain(readYaml(text)), [
      {
        lockfileVersion: '9.0',
        importers: { '.': { dependencies: { 'left-pad': { specifier: '^1.3.0', version: '1.3.0' } } } },
        packages: {
          '@scope/pkg@1.0.0': {
            resolution: { integrity: 'sha512-AB+/==', tarball: 'https://example.test/a.tgz' },
            engines: { node: '>=18' },
            cpu: ['arm64', 'x64'],
            nested: { a: ['1', { b: 'c' }], d: [] },
            empty: {},
            hasBin: 'true',
            transitivePeerDependencies: ['supports-color', '@types/node'],
          },
          'dq@1.0.0': { note: 'a "quoted" value\\ é', single: "it's", trailing: 'plain value', blank: '', after: 'x' },
        },
      },
    ]);
  });

  it('AC-1 reads a block list of maps and a list at the key indent', () => {
    const text = ['items:', '- name: a', '  version: 1', '- b', 'other:', '  - name: c', '    deps:', '      - d'].join('\n');
    assert.deepEqual(plain(readYaml(text)), [
      { items: [{ name: 'a', version: '1' }, 'b'], other: [{ name: 'c', deps: ['d'] }] },
    ]);
  });

  it('AC-1 keeps a __proto__ key as a plain key on a map with no prototype', () => {
    const [doc] = /** @type {any[]} */ (readYaml('__proto__:\n  polluted: yes\nconstructor: x\n'));
    assert.equal(Object.getPrototypeOf(doc), null);
    assert.deepEqual(Object.keys(doc), ['__proto__', 'constructor']);
    assert.equal(doc.__proto__.polluted, 'yes');
    assert.equal(/** @type {any} */ ({}).polluted, undefined);
  });

  it('AC-1 strips a byte order mark and reads CRLF line ends', () => {
    assert.deepEqual(plain(readYaml('\uFEFFa: 1\r\nb:\r\n  c: 2\r\n')), [{ a: '1', b: { c: '2' } }]);
  });

  it('AC-2 returns one value per document, in order, and skips an empty document', () => {
    const text = '---\nlockfileVersion: \'9.0\'\nimporters: {}\n\n---\nlockfileVersion: \'9.0\'\npackages: {}\n';
    assert.deepEqual(plain(readYaml(text)), [
      { lockfileVersion: '9.0', importers: {} },
      { lockfileVersion: '9.0', packages: {} },
    ]);
    assert.deepEqual(readYaml(''), []);
    assert.deepEqual(readYaml('# only a comment\n---\n'), []);
  });

  it('AC-2 reads a later document written as one flow node over many lines, as pnpm 11 writes it', () => {
    const text = 'lockfileVersion: \'9.0\'\n---\n{\n\t"lockfileVersion": "13.0",\n\t"__proto__": {"x": [1]},\n}\n';
    const docs = /** @type {any[]} */ (readYaml(text));
    assert.deepEqual(plain(docs), [{ lockfileVersion: '9.0' }, { lockfileVersion: '13.0', ['__proto__']: { x: ['1'] } }].map(plain));
    assert.equal(Object.getPrototypeOf(docs[1]), null);
    assert.equal(docs[1].__proto__.x[0], '1');
    refuses('---\n{\n"a": \n', 'YAML line 2: flow node over more than one line is not supported');
  });

  it('AC-3 refuses each form outside the subset and names the line', () => {
    refuses('a: 1\nb: 2\nc: &x 3\n', 'YAML line 3: anchor is not supported');
    refuses('a: *x\n', 'YAML line 1: alias is not supported');
    refuses('a: !!str 1\n', 'YAML line 1: tag is not supported');
    refuses('a: |\n  text\n', 'YAML line 1: block scalar is not supported');
    refuses('a: >-\n  text\n', 'YAML line 1: block scalar is not supported');
    refuses('? a\n: b\n', 'YAML line 1: complex key is not supported');
    refuses('a:\n\tb: 1\n', 'YAML line 2: tab indent is not supported');
    refuses('a: {b: 1,\n  c: 2}\n', 'YAML line 1: flow node over more than one line is not supported');
    refuses('%YAML 1.2\n---\na: 1\n', 'YAML line 1: directive is not supported');
    refuses('a: [*x]\n', 'YAML line 1: alias is not supported');
    refuses('&x a: 1\n', 'YAML line 1: anchor is not supported');
  });

  it('AC-3 refuses a duplicate key, deep flow nesting, and a line that fits no rule', () => {
    refuses('a: 1\nb: 2\na: 3\n', 'YAML line 3: duplicate key');
    refuses('a: {b: 1, b: 2}\n', 'YAML line 1: duplicate key');
    const deep = `a: ${'['.repeat(MAX_FLOW_DEPTH + 1)}${']'.repeat(MAX_FLOW_DEPTH + 1)}\n`;
    refuses(deep, `YAML line 1: flow nesting deeper than ${MAX_FLOW_DEPTH}`);
    assert.doesNotThrow(() => readYaml(`a: ${'['.repeat(MAX_FLOW_DEPTH)}${']'.repeat(MAX_FLOW_DEPTH)}\n`));
    refuses('a: 1\n    b: 2\n', 'YAML line 2: unexpected indent');
    refuses('a: 1\n- b\n', 'YAML line 2: a list item in a map');
    refuses('- a\nb: 1\n', 'YAML line 2: a map key in a list');
    refuses('just text\n', 'YAML line 1: a line with no key');
    refuses("a: 'open\n", 'YAML line 1: unclosed quote');
    refuses('a: "x" y\n', 'YAML line 1: text after a quoted value');
    refuses('a: "\\q"\n', 'YAML line 1: unknown escape');
    refuses('a: b: c\n', 'YAML line 1: a plain value holds ": "');
    refuses('a: {b: 1}}\n', 'YAML line 1: text after a flow node');
    refuses('a: - b\n', 'YAML line 1: a list item after a key');
  });

  it('NFR-076 never returns a partial value when a late line fails', () => {
    const text = `${Array.from({ length: 50 }, (_, i) => `k${i}: v`).join('\n')}\nlate: &anchor x\n`;
    refuses(text, 'YAML line 51: anchor is not supported');
  });

  it('reads 100,000 nested lines with no stack growth', () => {
    const lines = ['root:'];
    for (let i = 0; i < 100; i += 1) lines.push(`${'  '.repeat(i + 1)}k${i}:`);
    lines.push(`${'  '.repeat(101)}leaf: 1`);
    for (let i = 0; i < 100_000; i += 1) lines.push(`k${i}: v`);
    const [doc] = /** @type {any[]} */ (readYaml(lines.join('\n')));
    assert.equal(doc.k99999, 'v');
  });
});
