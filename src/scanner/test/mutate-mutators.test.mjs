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

// ---- Edge cases: keywords, token-list boundaries, and edit shape ----

/** Every edit of a source, as produced by `edits`. @param {string} src */
function all(src) {
  const tokens = tokenise(src);
  return edits({ tokens, pairs: pairBrackets(tokens) });
}

test('endsOperand treats every expression keyword and declaration as an expression start', () => {
  const words = ['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'yield', 'await',
    'else', 'do', 'instanceof', 'default', 'extends', 'const', 'let', 'var'];
  for (const w of words) assert.equal(endsOperand(tokenise(w)[0]), false, w);
  assert.equal(endsOperand(tokenise('value')[0]), true);
});

test('endsOperand ends an operand at each closing bracket only', () => {
  assert.equal(endsOperand(tokenise(')')[0]), true);
  assert.equal(endsOperand(tokenise(']')[0]), true);
  assert.equal(endsOperand(tokenise('}')[0]), true);
  assert.equal(endsOperand(tokenise(',')[0]), false);
});

test('ArithmeticOperator leaves a unary plus alone', () => {
  assert.deepEqual(of('x = +y; z = -w;', 'ArithmeticOperator'), []);
});

test('BooleanLiteral ignores other punctuators before an identifier', () => {
  assert.deepEqual(of('f(x); [y];', 'BooleanLiteral'), []);
});

test('every family returns edit objects, never stray values', () => {
  const src = 'if (x) { a = !b; } else if (y) {} for (i = 0; i < n; i++) {} while (z) {} switch (q) { case 1: r; } '
    + 'g = () => { s; }; h = () => ({ t }); s.map(f); s.filter(f); o?.p; [u]; v = [];';
  for (const e of all(src)) {
    assert.equal(typeof e, 'object');
    assert.equal(typeof e.start, 'number');
    assert.equal(typeof e.mutator, 'string');
  }
});

test('edits sorts a for condition after the earlier init literal', () => {
  const got = all('for (i = 0; i < n; i++) {}').map((e) => [e.mutator, e.start]);
  assert.deepEqual(got.map(([, s]) => s), [...got.map(([, s]) => s)].sort((a, b) => a - b));
  assert.deepEqual(got[0], ['NumberLiteral', 9]);
});

test('StringLiteral handles strings at the start and end of the token list', () => {
  assert.deepEqual(of("'k': 1", 'StringLiteral'), [["'k'", "''"]]);
  assert.deepEqual(of("x = 'a'", 'StringLiteral'), [["'a'", "''"]]);
  assert.deepEqual(of("('a')", 'StringLiteral'), [["'a'", "''"]]);
});

test('StringLiteral mutates call arguments that are not dynamic imports', () => {
  assert.deepEqual(of("f('a'); import('m');", 'StringLiteral'), [["'a'", "''"]]);
});

test('StringLiteral only skips an exact use strict directive', () => {
  assert.deepEqual(of("x = 'use strict!'; y = \"use strict' x\"; z = \"x 'use strict'\";", 'StringLiteral'),
    [["'use strict!'", "''"], ["\"use strict' x\"", '""'], ["\"x 'use strict'\"", '""']]);
});

test('ArrayDeclaration handles brackets at the end of the token list', () => {
  assert.deepEqual(of('x = [1]', 'ArrayDeclaration'), [['[1]', '[]']]);
  assert.deepEqual(of('f([1])', 'ArrayDeclaration'), [['[1]', '[]']]);
});

test('ArrayDeclaration skips an unclosed bracket', () => {
  assert.deepEqual(of('x = [1', 'ArrayDeclaration'), []);
});

test('ArrayDeclaration skips declared patterns in a for-of and function parameters', () => {
  assert.deepEqual(of('for (const [a, b] of c) {} for (let [d] of e) {} function f([g]) { g; }', 'ArrayDeclaration'), []);
});

test('ArrayDeclaration mutates an array argument followed by other tokens', () => {
  assert.deepEqual(of('f([1]) + 2; g([2]) ? 1 : 0;', 'ArrayDeclaration'), [['[1]', '[]'], ['[2]', '[]']]);
});

test('ObjectLiteral empties objects after an index, logical operators', () => {
  assert.deepEqual(of('a = [{ b }]; c = d || { e }; f = g && { h }; i = j ?? { k };', 'ObjectLiteral'),
    [['{ b }', '{}'], ['{ e }', '{}'], ['{ h }', '{}'], ['{ k }', '{}']]);
});

test('ObjectLiteral skips blocks after a condition or at the start', () => {
  assert.deepEqual(of('if (x) { y; }', 'ObjectLiteral'), []);
  assert.deepEqual(of('{ a; }', 'ObjectLiteral'), []);
});

test('BlockStatement empties a body whose parenthesis starts the source', () => {
  assert.deepEqual(of('(x) { y; }', 'BlockStatement'), [['{ y; }', '{}']]);
});

test('ConditionalExpression ignores semicolons nested in a for header', () => {
  assert.deepEqual(of('for (f(() => { a; b; }); i < n; i++) {}', 'ConditionalExpression'), [['i < n', 'false']]);
});

test('MethodExpression covers every swap and removal', () => {
  const src = 's.toLocaleUpperCase(); s.toLocaleLowerCase(); s.trimStart(); s.trimEnd(); Math.max(1); '
    + 'a.reverse(); a.slice(1); s.substring(1); s.substr(1); s.charAt(0);';
  assert.deepEqual(of(src, 'MethodExpression'), [['toLocaleUpperCase', 'toLocaleLowerCase'],
    ['toLocaleLowerCase', 'toLocaleUpperCase'], ['trimStart', 'trimEnd'], ['trimEnd', 'trimStart'], ['max', 'min'],
    ['.reverse()', ''], ['.slice(1)', ''], ['.substring(1)', ''], ['.substr(1)', ''], ['.charAt(0)', '']]);
});

test('MethodExpression tolerates a trailing dot', () => {
  assert.deepEqual(of('a.', 'MethodExpression'), []);
});

test('BooleanLiteral tolerates a trailing negation', () => {
  assert.deepEqual(of('x = !', 'BooleanLiteral'), []);
});

test('StringLiteral mutates a string that only ends with a use strict directive', () => {
  assert.deepEqual(of("x = 'a\"use strict'", 'StringLiteral'), [["'a\"use strict'", "''"]]);
});

test('ObjectLiteral empties an object inside a template substitution only', () => {
  assert.deepEqual(of('t = `a${ { b } }`; u = `c` { d };', 'ObjectLiteral'), [['{ b }', '{}']]);
});

test('families return edit objects on their skip paths', () => {
  const src = 'x = !1; r = /re/; if x; for (const a of b) {} if () {} switch (q) { case 1: { s; } }';
  for (const e of all(src)) assert.equal(typeof e.mutator, 'string');
  assert.ok(all(src).length > 0);
});

test('ArrayDeclaration skips an unclosed bracket in a call', () => {
  assert.deepEqual(of('f([1', 'ArrayDeclaration'), []);
});

test('ObjectLiteral ignores semicolons nested inside an object value after a colon', () => {
  assert.deepEqual(of('o = c ? d : { e: () => { f; } };', 'ObjectLiteral'), [['{ e: () => { f; } }', '{}']]);
});
