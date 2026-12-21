import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ignoreMatcher } from '../tools/mutate/directives.mjs';

const KNOWN = ['ConditionalExpression', 'EqualityOperator', 'StringLiteral', 'Regex'];

/**
 * Finds the comments in a source with no strings in it.
 * @param {string} source
 * @returns {Array<{ start: number, end: number, text: string }>}
 */
function scan(source) {
  const found = [];
  const pattern = /\/\/[^\n]*|\/\*[\s\S]*?\*\//g;
  for (const m of source.matchAll(pattern)) found.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
  return found;
}

/**
 * Builds a matcher from source lines.
 * @param {string[]} lines
 */
function build(lines) {
  const source = lines.join('\n');
  return ignoreMatcher(source, scan(source), KNOWN);
}

test('next-line all disables every mutator on the next line only', () => {
  const m = build(['a;', '// Stryker disable next-line all', 'b;', 'c;']);
  assert.equal(m.ignored(3, 'StringLiteral'), '');
  assert.equal(m.ignored(3, 'Regex'), '');
  assert.equal(m.ignored(2, 'Regex'), undefined);
  assert.equal(m.ignored(4, 'Regex'), undefined);
  assert.equal(m.ignored(1, 'Regex'), undefined);
  assert.deepEqual(m.warnings, []);
});

test('next-line with names disables only those names', () => {
  const m = build(['// Stryker disable next-line Regex, StringLiteral', 'b;']);
  assert.equal(m.ignored(2, 'Regex'), '');
  assert.equal(m.ignored(2, 'StringLiteral'), '');
  assert.equal(m.ignored(2, 'EqualityOperator'), undefined);
});

test('reason is captured and trimmed', () => {
  const m = build(['// Stryker disable next-line Regex: equivalent mutant ', 'b;']);
  assert.equal(m.ignored(2, 'Regex'), 'equivalent mutant');
});

test('reason may contain colons', () => {
  const m = build(['// Stryker disable next-line all: a: b', 'b;']);
  assert.equal(m.ignored(2, 'Regex'), 'a: b');
});

test('block comment form works', () => {
  const m = build(['/* Stryker disable next-line Regex: why */', 'b;']);
  assert.equal(m.ignored(2, 'Regex'), 'why');
  assert.equal(m.ignored(1, 'Regex'), undefined);
});

test('multi-line block comment next-line targets the line after its end', () => {
  const m = build(['x;', '/* Stryker disable next-line all', '   more text', '*/', 'b;']);
  assert.equal(m.ignored(5, 'Regex'), '');
  assert.equal(m.ignored(3, 'Regex'), undefined);
  assert.equal(m.ignored(4, 'Regex'), undefined);
});

test('trailing comment next-line targets the following line', () => {
  const m = build(['a; // Stryker disable next-line Regex', 'b;']);
  assert.equal(m.ignored(2, 'Regex'), '');
  assert.equal(m.ignored(1, 'Regex'), undefined);
});

test('disable applies from its own line until restore', () => {
  const m = build(['a;', '// Stryker disable Regex: r', 'b;', '// Stryker restore Regex', 'c;']);
  assert.equal(m.ignored(1, 'Regex'), undefined);
  assert.equal(m.ignored(2, 'Regex'), 'r');
  assert.equal(m.ignored(3, 'Regex'), 'r');
  assert.equal(m.ignored(4, 'Regex'), undefined);
  assert.equal(m.ignored(5, 'Regex'), undefined);
  assert.equal(m.ignored(3, 'StringLiteral'), undefined);
});

test('disable without restore runs to the end of the file', () => {
  const m = build(['// Stryker disable all', 'a;', 'b;']);
  assert.equal(m.ignored(1, 'Regex'), '');
  assert.equal(m.ignored(3, 'EqualityOperator'), '');
});

test('restore of one name after disable all re-enables only that name', () => {
  const m = build(['// Stryker disable all: off', 'a;', '// Stryker restore Regex', 'b;']);
  assert.equal(m.ignored(2, 'Regex'), 'off');
  assert.equal(m.ignored(4, 'Regex'), undefined);
  assert.equal(m.ignored(4, 'StringLiteral'), 'off');
});

test('restore all ends every disable', () => {
  const m = build(['// Stryker disable Regex', '// Stryker disable StringLiteral', '// Stryker restore all', 'a;']);
  assert.equal(m.ignored(2, 'Regex'), '');
  assert.equal(m.ignored(4, 'Regex'), undefined);
  assert.equal(m.ignored(4, 'StringLiteral'), undefined);
});

test('restore ignores a trailing reason', () => {
  const m = build(['// Stryker disable Regex', '// Stryker restore Regex: done', 'a;']);
  assert.equal(m.ignored(3, 'Regex'), undefined);
});

test('a later disable overrides the earlier reason', () => {
  const m = build(['// Stryker disable all: first', 'a;', '// Stryker disable Regex: second', 'b;']);
  assert.equal(m.ignored(2, 'Regex'), 'first');
  assert.equal(m.ignored(4, 'Regex'), 'second');
  assert.equal(m.ignored(4, 'StringLiteral'), 'first');
});

test('next-line reason overrides a range reason on its line', () => {
  const m = build(['// Stryker disable all: range', '// Stryker disable next-line Regex: line', 'a;']);
  assert.equal(m.ignored(3, 'Regex'), 'line');
  assert.equal(m.ignored(3, 'StringLiteral'), 'range');
});

test('restore next-line does not disable anything', () => {
  const m = build(['// Stryker restore next-line Regex', 'a;']);
  assert.equal(m.ignored(2, 'Regex'), undefined);
});

test('comments that are not directives are ignored', () => {
  const m = build([
    '// stryker disable all',
    '// Stryker disables all',
    '// Stryker Disable all',
    '// Stryker  disable all',
    '// note: Stryker disable all',
    '// Stryker disable',
    '/* plain */',
    'a;',
  ]);
  for (let line = 1; line <= 8; line++) assert.equal(m.ignored(line, 'Regex'), undefined, `line ${line}`);
  assert.deepEqual(m.warnings, []);
});

test('unknown names produce warnings with the comment line', () => {
  const m = build(['a;', '// Stryker disable next-line Regex, Bogus, Other', 'b;']);
  assert.deepEqual(m.warnings, ['line 2: unknown mutator Bogus', 'line 2: unknown mutator Other']);
  assert.equal(m.ignored(3, 'Regex'), '');
});

test('whitespace variants are accepted', () => {
  const m = build([
    '//Stryker disable next-line Regex',
    'a;',
    '//   Stryker disable next-line   Regex ,StringLiteral  :  why  ',
    'b;',
    '/*Stryker disable next-line all*/',
    'c;',
  ]);
  assert.equal(m.ignored(2, 'Regex'), '');
  assert.equal(m.ignored(4, 'Regex'), 'why');
  assert.equal(m.ignored(4, 'StringLiteral'), 'why');
  assert.equal(m.ignored(6, 'EqualityOperator'), '');
  assert.deepEqual(m.warnings, []);
});

test('a name list with empty entries ignores them', () => {
  const m = build(['// Stryker disable next-line Regex,,', 'a;']);
  assert.deepEqual(m.warnings, []);
  assert.equal(m.ignored(2, 'Regex'), '');
});

test('a newline at offset zero counts towards the line', () => {
  const m = build(['', '// Stryker disable Regex', 'a;']);
  assert.equal(m.ignored(1, 'Regex'), undefined);
  assert.equal(m.ignored(2, 'Regex'), '');
});
