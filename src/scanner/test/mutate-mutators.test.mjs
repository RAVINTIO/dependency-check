import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FAMILIES, edits, endsOperand } from '../tools/mutate/mutators.mjs';
import { pairBrackets, tokenise } from '../tools/mutate/tokenise.mjs';

/**
 * Edits of one family as [from, to] pairs.
 * @param {string} src @param {string} mutator
 */
function of(src, mutator) {
  const tokens = tokenise(src);
  return edits({ tokens, pairs: pairBrackets(tokens) })
    .filter((e) => e.mutator === mutator)
    .map((e) => [src.slice(e.start, e.end), e.to]);
}

test('the families carry the Stryker names plus NumberLiteral', () => {
  assert.deepEqual(Object.keys(FAMILIES).sort(), ['ArithmeticOperator', 'ArrayDeclaration', 'AssignmentOperator',
    'BlockStatement', 'BooleanLiteral', 'ConditionalExpression', 'EqualityOperator', 'LogicalOperator',
    'MethodExpression', 'NumberLiteral', 'ObjectLiteral', 'OptionalChaining', 'StringLiteral', 'UnaryOperator',
    'UpdateOperator']);
});

test('endsOperand treats keywords and declarations as expression starts', () => {
  const [ret, x, close, dec, str] = tokenise("return x ) const 'a'");
  assert.equal(endsOperand(ret), false);
  assert.equal(endsOperand(x), true);
  assert.equal(endsOperand(close), true);
  assert.equal(endsOperand(dec), false);
  assert.equal(endsOperand(str), true);
  assert.equal(endsOperand(undefined), false);
  assert.equal(endsOperand(tokenise('(')[0]), false);
});

test('EqualityOperator swaps each comparison', () => {
  assert.deepEqual(of('a === b; a !== b; a == b; a != b; a < b; a <= b; a > b; a >= b;', 'EqualityOperator'), [
    ['===', '!=='], ['!==', '==='], ['==', '!='], ['!=', '=='], ['<', '<='], ['<=', '<'], ['>', '>='], ['>=', '>'],
  ]);
});

test('ArithmeticOperator swaps binary operators only', () => {
  assert.deepEqual(of('a + b - c * d / e % f; x = -y;', 'ArithmeticOperator'),
    [['+', '-'], ['-', '+'], ['*', '/'], ['/', '*'], ['%', '*']]);
});

test('ArithmeticOperator divides after a postfix increment', () => {
  assert.deepEqual(of('x = a++ / 2; y = b-- * 3;', 'ArithmeticOperator'), [['/', '*'], ['*', '/']]);
});

test('LogicalOperator swaps and, or, and nullish', () => {
  assert.deepEqual(of('a && b || c ?? d', 'LogicalOperator'), [['&&', '||'], ['||', '&&'], ['??', '&&']]);
});

test('BooleanLiteral flips literals and drops a negation', () => {
  assert.deepEqual(of('x = true; y = false; if (!z) {} if (!(a)) {} b = !1;', 'BooleanLiteral'),
    [['true', 'false'], ['false', 'true'], ['!', ''], ['!', '']]);
});

test('UnaryOperator flips a sign and drops a bitwise not', () => {
  assert.deepEqual(of('a = -b; c = +d; e = ~f; g = h - i;', 'UnaryOperator'), [['-', '+'], ['+', '-'], ['~', '']]);
});

test('UpdateOperator swaps increment and decrement', () => {
  assert.deepEqual(of('i++; --j;', 'UpdateOperator'), [['++', '--'], ['--', '++']]);
});

test('AssignmentOperator swaps compound assignments', () => {
  const src = 'a += 1; a -= 1; a *= 1; a /= 1; a %= 1; a <<= 1; a >>= 1; a &= 1; a |= 1; a &&= b; a ||= b; a ??= b;';
  assert.deepEqual(of(src, 'AssignmentOperator'), [['+=', '-='], ['-=', '+='], ['*=', '/='], ['/=', '*='],
    ['%=', '*='], ['<<=', '>>='], ['>>=', '<<='], ['&=', '|='], ['|=', '&='], ['&&=', '||='], ['||=', '&&='],
    ['??=', '&&=']]);
});

test('NumberLiteral swaps zero and one', () => {
  assert.deepEqual(of('a = 0; b = 1; c = 2;', 'NumberLiteral'), [['0', '1'], ['1', '0']]);
});

test('StringLiteral empties strings and fills empty ones', () => {
  assert.deepEqual(of("a = 'x'; b = \"\"; c = `t`; d = ``; e = `p${q}`;", 'StringLiteral'),
    [["'x'", "''"], ['""', '"mutated"'], ['`t`', '``'], ['``', '`mutated`']]);
});

test('StringLiteral skips keys, directives, and dynamic imports', () => {
  assert.deepEqual(of("'use strict'; o = { 'k': 1, \"j\": 2 }; import('m'); c = x ? 'a' : 'b';", 'StringLiteral'),
    [["'a'", "''"], ["'b'", "''"]]);
});

test('ArrayDeclaration empties arrays and fills empty ones', () => {
  assert.deepEqual(of('a = [1, 2]; b = []; return [x];', 'ArrayDeclaration'),
    [['[1, 2]', '[]'], ['[]', '["mutated"]'], ['[x]', '[]']]);
});

test('ArrayDeclaration skips indexes and patterns', () => {
  assert.deepEqual(of('a[0]; f()[1]; const [p] = q; [r, s] = t; g(([u]) => u); h(([v]) => { v; });', 'ArrayDeclaration'), []);
});

test('ObjectLiteral empties objects in expression position', () => {
  assert.deepEqual(of('a = { b: 1 }; f({ c }); x ? { d } : { e }; g = () => ({ h }); return { i };', 'ObjectLiteral'),
    [['{ b: 1 }', '{}'], ['{ c }', '{}'], ['{ d }', '{}'], ['{ e }', '{}'], ['{ h }', '{}'], ['{ i }', '{}']]);
});

test('ObjectLiteral skips empty objects, blocks, and patterns', () => {
  assert.deepEqual(of('a = {}; const { b } = c; ({ d } = e); f(({ g }) => g); h = () => { i; };', 'ObjectLiteral'), []);
});

test('BlockStatement empties bodies with content', () => {
  const src = 'function f(a) { a; } if (x) { y; } else { z; } try { t; } catch (e) { u; } finally { v; } g = () => { w; }; do { d; } while (c);';
  assert.deepEqual(of(src, 'BlockStatement').map(([from]) => from),
    ['{ a; }', '{ y; }', '{ z; }', '{ t; }', '{ u; }', '{ v; }', '{ w; }', '{ d; }']);
  assert.ok(of(src, 'BlockStatement').every(([, to]) => to === '{}'));
});

test('BlockStatement skips empty bodies, switch bodies, and objects', () => {
  assert.deepEqual(of('function f() {} switch (x) { case 1: y; } a = { b };', 'BlockStatement'), []);
});

test('ConditionalExpression forces if conditions both ways and loops false', () => {
  assert.deepEqual(of('if (a && b) {} while (c) {} for (let i = 0; i < n; i++) {} for (;;) {}', 'ConditionalExpression'),
    [['a && b', 'true'], ['a && b', 'false'], ['c', 'false'], ['i < n', 'false']]);
});

test('ConditionalExpression skips a for-of header', () => {
  assert.deepEqual(of('for (const x of y) {}', 'ConditionalExpression'), []);
});

test('MethodExpression swaps paired methods and drops removable calls', () => {
  const src = 's.startsWith(p); s.endsWith(p); s.toUpperCase(); s.toLowerCase(); a.some(f); a.every(f); Math.min(1); a.filter(f).sort(); s?.trim();';
  assert.deepEqual(of(src, 'MethodExpression'), [['startsWith', 'endsWith'], ['endsWith', 'startsWith'],
    ['toUpperCase', 'toLowerCase'], ['toLowerCase', 'toUpperCase'], ['some', 'every'], ['every', 'some'],
    ['min', 'max'], ['.filter(f)', ''], ['.sort()', ''], ['?.trim()', '']]);
});

test('MethodExpression skips properties and other methods', () => {
  assert.deepEqual(of('a.filter; a.map(f); some(x);', 'MethodExpression'), []);
});

test('OptionalChaining drops each optional link', () => {
  assert.deepEqual(of('a?.b; c?.(d); e?.[f]; g ?.5 : 1;', 'OptionalChaining'), [['?.', '.'], ['?.', ''], ['?.', '']]);
});

test('edits come out in source order', () => {
  const tokens = tokenise('a = [1] && !b;');
  const starts = edits({ tokens, pairs: pairBrackets(tokens) }).map((e) => e.start);
  assert.deepEqual(starts, [...starts].sort((x, y) => x - y));
  assert.ok(starts.length >= 4);
});
