import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PUNCTUATORS, pairBrackets, tokenise } from '../tools/mutate/tokenise.mjs';

test('literal tokens keep their text and kind', () => {
  const src = "const a = 'x'; const r = /b+/g; const t = `c`; const u = `d${e}f`;";
  const lits = tokenise(src).filter((t) => t.kind === 'literal');
  assert.deepEqual(lits.map((t) => [t.lit, t.text, t.whole ?? false]), [
    ['string', "'x'", false],
    ['regex', '/b+/g', false],
    ['template', '`c`', true],
    ['template', '`d${', false],
    ['template', 'f`', false],
  ]);
  for (const t of lits) assert.equal(src.slice(t.start, t.end), t.text);
});

test('pairBrackets matches nested brackets both ways', () => {
  const tokens = tokenise('f(a[1], { b: [c] });');
  const pairs = pairBrackets(tokens);
  const at = (/** @type {number} */ k) => tokens[/** @type {number} */ (pairs.get(k))].text;
  tokens.forEach((t, k) => {
    if ('([{'.includes(t.text)) assert.equal(at(k), { '(': ')', '[': ']', '{': '}' }[t.text]);
    if (')]}'.includes(t.text)) assert.equal(pairs.get(/** @type {number} */ (pairs.get(k))), k);
  });
  assert.equal(pairs.size, 8);
});

test('pairBrackets skips a mismatched or unclosed bracket', () => {
  const tokens = tokenise('a(b]; c[');
  const pairs = pairBrackets(tokens);
  assert.equal(pairs.size, 0);
});

/** @param {string} src */
const kt = (src) => tokenise(src).map((t) => [t.kind, t.text]);
/** @param {string} src */
const texts = (src) => tokenise(src).map((t) => t.text);
/** @param {string} src */
const slashKind = (src) => tokenise(src).find((t) => t.text.startsWith('/'))?.kind;

test('tokens carry exact start and end offsets', () => {
  assert.deepEqual(tokenise('  ab = 12;').map((t) => [t.start, t.end, t.text, t.kind]), [
    [2, 4, 'ab', 'ident'], [5, 6, '=', 'punct'], [7, 9, '12', 'num'], [9, 10, ';', 'punct'],
  ]);
  assert.deepEqual(tokenise(''), []);
  assert.deepEqual(tokenise(' \t\n'), []);
});

test('identifiers accept $, _ and digits after the first char', () => {
  assert.deepEqual(kt('$a _b c1 $'), [['ident', '$a'], ['ident', '_b'], ['ident', 'c1'], ['ident', '$']]);
  assert.deepEqual(kt('a.b'), [['ident', 'a'], ['punct', '.'], ['ident', 'b']]);
});

test('a slash at the start of source is a regex', () => {
  assert.deepEqual(kt('/a/'), [['literal', '/a/']]);
});

test('a slash after each regex keyword starts a regex', () => {
  for (const w of ['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new']) {
    assert.deepEqual(kt(`${w} /x/g`), [['ident', w], ['literal', '/x/g']], w);
  }
});

test('a slash after other identifiers and numbers divides', () => {
  for (const w of ['a', 'returns', 'x1', 'this']) {
    assert.deepEqual(kt(`${w} /x/g`), [['ident', w], ['punct', '/'], ['ident', 'x'], ['punct', '/'], ['ident', 'g']], w);
  }
  assert.deepEqual(kt('4/2'), [['num', '4'], ['punct', '/'], ['num', '2']]);
  assert.equal(slashKind("'s' /x/"), 'punct');
  assert.deepEqual(kt("'s'/2"), [['literal', "'s'"], ['punct', '/'], ['num', '2']]);
});

test('a slash after closing punctuators and ++/-- divides', () => {
  for (const p of [')', ']', '}', '++', '--']) {
    assert.equal(tokenise(`a${p} /b/ c`).find((t) => t.text === '/')?.kind, 'punct', p);
  }
});

test('a slash after other punctuators starts a regex', () => {
  for (const p of ['(', '[', '{', ',', '=', ';', '!', '&&', '?', ':', '+', '=>']) {
    const t = tokenise(`a${p} /b/i`).at(-1);
    assert.deepEqual([t?.kind, t?.lit, t?.text], ['literal', 'regex', '/b/i'], p);
  }
});

test('regex escapes, classes and flags', () => {
  assert.deepEqual(texts('x = /a\\/b/;'), ['x', '=', '/a\\/b/', ';']);
  assert.deepEqual(texts('x = /[/]+/g;'), ['x', '=', '/[/]+/g', ';']);
  assert.deepEqual(texts('x = /[\\]/]/;'), ['x', '=', '/[\\]/]/', ';']);
  assert.deepEqual(texts('x = /[a]/b/;'), ['x', '=', '/[a]/b', '/', ';']);
  assert.deepEqual(texts('x = /a/dgimsuyZ;'), ['x', '=', '/a/dgimsuyZ', ';']);
  assert.deepEqual(texts('x = /a/1'), ['x', '=', '/a/', '1']);
  assert.deepEqual(texts('x = /a/ g'), ['x', '=', '/a/', 'g']);
});

test('a newline ends an unterminated regex', () => {
  assert.deepEqual(tokenise('x = /ab\n1').map((t) => [t.text, t.start, t.end]), [
    ['x', 0, 1], ['=', 2, 3], ['/ab', 4, 7], ['1', 8, 9],
  ]);
  assert.deepEqual(kt('x = /ab\ny'), [['ident', 'x'], ['punct', '='], ['literal', '/ab'], ['ident', 'y']]);
  assert.deepEqual(texts('x = /[a\n]/'), ['x', '=', '/[a', ']', '/']);
  assert.deepEqual(tokenise('x = /a\\').map((t) => t.end), [1, 3, 7]);
  assert.deepEqual(texts('x = /ab'), ['x', '=', '/ab']);
});

test('strings handle both quotes, escapes and the other quote', () => {
  assert.deepEqual(kt(`'a"b' "c'd"`), [['literal', `'a"b'`], ['literal', `"c'd"`]]);
  assert.deepEqual(texts(`'a\\'b' x`), [`'a\\'b'`, 'x']);
  assert.deepEqual(texts(`"a\\"b" x`), [`"a\\"b"`, 'x']);
  assert.deepEqual(texts(`'a\\\\' x`), [`'a\\\\'`, 'x']);
  assert.equal(tokenise("'s'")[0].lit, 'string');
});

test('a newline ends an unterminated string', () => {
  assert.deepEqual(tokenise("'ab\ncd").map((t) => [t.kind, t.text, t.start, t.end]), [
    ['literal', "'ab", 0, 3], ['ident', 'cd', 4, 6],
  ]);
  assert.deepEqual(tokenise("'ab").map((t) => [t.text, t.end]), [["'ab", 3]]);
  assert.deepEqual(tokenise("'a\\").map((t) => [t.text, t.end]), [["'a\\", 3]]);
});

test('templates: whole, escaped, expressions and nesting', () => {
  assert.deepEqual(tokenise('`a\\`b` x').map((t) => [t.text, t.whole ?? false]), [['`a\\`b`', true], ['x', false]]);
  assert.deepEqual(texts('`a\\${b}`'), ['`a\\${b}`']);
  assert.deepEqual(texts('`a$b{c}`'), ['`a$b{c}`']);
  assert.deepEqual(texts('`${ {a:1} }x`'), ['`${', '{', 'a', ':', '1', '}', 'x`']);
  assert.deepEqual(tokenise('`a${`b${c}d`}e`').map((t) => [t.text, t.lit ?? t.kind, t.whole ?? false]), [
    ['`a${', 'template', false], ['`b${', 'template', false], ['c', 'ident', false],
    ['d`', 'template', false], ['e`', 'template', false],
  ]);
  assert.deepEqual(texts('{ `${a}` }'), ['{', '`${', 'a', '`', '}']);
  assert.deepEqual(tokenise('`${a}${b}`').map((t) => [t.text, t.start, t.end]), [
    ['`${', 0, 3], ['a', 3, 4], ['${', 5, 7], ['b', 7, 8], ['`', 9, 10],
  ]);
  assert.deepEqual(tokenise('`ab').map((t) => [t.text, t.end, t.whole ?? false]), [['`ab', 3, true]]);
});

test('comments of both kinds are skipped, unterminated included', () => {
  assert.deepEqual(texts('a // b /c/\nd'), ['a', 'd']);
  assert.deepEqual(texts('a /* b \n c */ d'), ['a', 'd']);
  assert.deepEqual(texts('a /* b'), ['a']);
  assert.deepEqual(texts('a // b'), ['a']);
  assert.deepEqual(texts('a /**/ /x/'), ['a', '/', 'x', '/']);
  assert.deepEqual(texts('/* x */ /y/'), ['/y/']);
  assert.deepEqual(texts('a/*/b*/c'), ['a', 'c']);
  assert.deepEqual(tokenise('/**/x').map((t) => t.start), [4]);
});

test('every multi-character punctuator is one token', () => {
  for (const op of PUNCTUATORS) assert.deepEqual(kt(`a ${op} b`), [['ident', 'a'], ['punct', op], ['ident', 'b']], op);
  assert.deepEqual(texts('a>>>=b'), ['a', '>>>=', 'b']);
  assert.deepEqual(texts('a!==b'), ['a', '!==', 'b']);
  assert.deepEqual(texts('a**=b'), ['a', '**=', 'b']);
  assert.deepEqual(texts('...a'), ['...', 'a']);
  assert.deepEqual(texts('a>>>b'), ['a', '>>>', 'b']);
  assert.deepEqual(texts('a@#b'), ['a', '@', '#', 'b']);
});

test('the punctuator list has every multi-char operator, longest first', () => {
  assert.equal(PUNCTUATORS.length, 33);
  for (let k = 1; k < PUNCTUATORS.length; k++) assert.ok(PUNCTUATORS[k - 1].length >= PUNCTUATORS[k].length);
});

test('numbers: radix, underscores, fractions, exponents, bigint', () => {
  const nums = ['0xFF', '0Xa_b', '0o17', '0O7', '0b1010', '0B1', '1_000', '1.5', '1.', '.5', '1e10', '1E+3', '2e-4', '1.5e3', '10n', '0'];
  for (const n of nums) assert.deepEqual(kt(n), [['num', n]], n);
  assert.deepEqual(kt('1.5.x'), [['num', '1.5'], ['punct', '.'], ['ident', 'x']]);
  assert.deepEqual(kt('1e'), [['num', '1'], ['ident', 'e']]);
  assert.deepEqual(kt('1..toString'), [['num', '1.'], ['punct', '.'], ['ident', 'toString']]);
});

test('?. is optional chaining unless a digit follows', () => {
  assert.deepEqual(kt('a?.b'), [['ident', 'a'], ['punct', '?.'], ['ident', 'b']]);
  assert.deepEqual(kt('a?.[0]'), [['ident', 'a'], ['punct', '?.'], ['punct', '['], ['num', '0'], ['punct', ']']]);
  assert.deepEqual(kt('a?.5:1'), [['ident', 'a'], ['punct', '?'], ['num', '.5'], ['punct', ':'], ['num', '1']]);
  assert.deepEqual(kt('a?.'), [['ident', 'a'], ['punct', '?.']]);
  assert.deepEqual(kt('a??.5'), [['ident', 'a'], ['punct', '??'], ['num', '.5']]);
});

test('long identifiers and numbers are read whole', () => {
  const id = 'a'.repeat(300);
  assert.equal(tokenise(id)[0].text.length >= 256, true);
  assert.deepEqual(kt('a'.repeat(200)), [['ident', 'a'.repeat(200)]]);
  assert.deepEqual(kt('1'.repeat(60)), [['num', '1'.repeat(60)]]);
});

test('pairBrackets gives exact index pairs', () => {
  const pairs = pairBrackets(tokenise('(a[b]{c})'));
  assert.deepEqual([...pairs].sort((x, y) => x[0] - y[0]), [
    [0, 8], [2, 4], [4, 2], [5, 7], [7, 5], [8, 0],
  ]);
});

test('pairBrackets ignores brackets inside literals', () => {
  const tokens = tokenise("f('(', /[(]/, `${a}`)");
  assert.deepEqual([...pairBrackets(tokens)].sort((x, y) => x[0] - y[0]), [[1, tokens.length - 1], [tokens.length - 1, 1]]);
});

test('pairBrackets on mismatches skips the stray closer and keeps valid pairs', () => {
  assert.deepEqual([...pairBrackets(tokenise(')(a)'))], [[1, 3], [3, 1]]);
  assert.deepEqual([...pairBrackets(tokenise('(]'))], []);
  assert.deepEqual([...pairBrackets(tokenise('([)]'))], [[1, 3], [3, 1]]);
  assert.deepEqual([...pairBrackets(tokenise('[(])'))], [[1, 3], [3, 1]]);
  assert.deepEqual([...pairBrackets(tokenise('{(})'))], [[1, 3], [3, 1]]);
  assert.deepEqual([...pairBrackets(tokenise('((a)'))], [[1, 3], [3, 1]]);
  assert.deepEqual([...pairBrackets(tokenise('[}]'))], [[0, 2], [2, 0]]);
});

test('a regex keyword used as a property name divides', () => {
  assert.deepEqual(kt('a.return / 2'), [['ident', 'a'], ['punct', '.'], ['ident', 'return'], ['punct', '/'], ['num', '2']]);
  assert.deepEqual(kt('a?.in / 2'), [['ident', 'a'], ['punct', '?.'], ['ident', 'in'], ['punct', '/'], ['num', '2']]);
  assert.deepEqual(kt('a, return /2/'), [['ident', 'a'], ['punct', ','], ['ident', 'return'], ['literal', '/2/']]);
  assert.deepEqual(kt('return /2/'), [['ident', 'return'], ['literal', '/2/']]);
});

test('a template inside braces inside a template resumes at the right depth', () => {
  assert.deepEqual(texts('`${ { x: `${a}` } }z`'), ['`${', '{', 'x', ':', '`${', 'a', '`', '}', 'z`']);
});
